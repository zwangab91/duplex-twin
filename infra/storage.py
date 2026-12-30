"""Provision dedicated Google Cloud buckets with an owner-only starting policy.

Print the plan by default. --apply requires a billing-enabled target project.
Never links billing, creates keys, touches a provider account or grants project roles.
"""
import argparse
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

AREAS = ('dev', 'raw', 'datasets', 'models', 'evaluation', 'runtime')
MARKER = b'duplex-twin-synthetic-fixture-v1\n'


def stop_unless(ok, message):
    if not ok:
        raise SystemExit(message)


def plan(project, identity_project, number, location):
    for value in (project, identity_project):
        stop_unless(re.fullmatch(r'[a-z][a-z0-9-]{4,28}[a-z0-9]', value), 'Expected a project ID')
    stop_unless(re.fullmatch(r'[0-9]{6,20}', number), 'Expected the identity project number')
    stop_unless(re.fullmatch(r'[a-z]+-[a-z]+[0-9]+', location), 'Expected a region')
    return {area: f'duplex-twin-{number}-{area}' for area in AREAS}


def bindings(area, owner, reader):
    policy = [{'role':'roles/storage.admin', 'members':['user:' + owner]}]
    if area == 'dev':
        policy.append({'role':'roles/storage.objectViewer', 'members':['serviceAccount:' + reader]})
    return policy


def verify(info, policy, expected, target_number, location):
    cfg = info['iamConfiguration']
    stop_unless(str(info['projectNumber']) == str(target_number), 'Bucket project mismatch')
    stop_unless(info['location'].lower() == location, 'Bucket location mismatch')
    stop_unless(cfg['publicAccessPrevention'] == 'enforced', 'Public access prevention missing')
    stop_unless(cfg['uniformBucketLevelAccess']['enabled'] is True, 'Object ACLs are enabled')
    stop_unless(int(info['softDeletePolicy']['retentionDurationSeconds']) == 604800, 'Check retention')
    normalized = lambda rows: sorted(rows, key=lambda row: row['role'])
    stop_unless(normalized(policy.get('bindings', [])) == normalized(expected), 'Unexpected direct bucket grants')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project', required=True, help='Storage project ID')
    parser.add_argument('--identity-project', required=True, help='Project containing codex-fixtures')
    parser.add_argument('--identity-number', required=True)
    parser.add_argument('--location', default='us-east1')
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    names = plan(args.project, args.identity_project, args.identity_number, args.location)
    reader = f'codex-fixtures@{args.identity_project}.iam.gserviceaccount.com'
    print('Target', args.project, args.location, 'Areas', ', '.join(names), flush=True)
    if not args.apply:
        print('Plan only. Private buckets, seven-day soft delete, one synthetic fixture, read-only dev access.')
        return

    def cli(*parts, data=None, project=None):
        cmd = ['gcloud', '--quiet', '--project=' + (project or args.project), *parts]
        return subprocess.run(cmd, input=data, stdout=subprocess.PIPE, check=True).stdout.decode().strip()

    def query(*parts, **options):
        return json.loads(cli(*parts, '--format=json', **options))

    owner = cli('config', 'get-value', 'account')
    stop_unless(re.fullmatch(r'[^\s:@]+@[^\s:@]+', owner) and not owner.endswith('gserviceaccount.com'), 'Use an owner login')
    stop_unless(query('billing','projects','describe',args.project)['billingEnabled'], 'Billing is disabled')
    target = query('projects','describe',args.project)['projectNumber']
    idnum = query('projects','describe',args.identity_project,project=args.identity_project)['projectNumber']
    stop_unless(str(idnum) == args.identity_number, 'Identity project number mismatch')
    account = query('iam','service-accounts','describe',reader,project=args.identity_project)
    stop_unless(account['email']==reader and not account.get('disabled'), 'Reader unavailable')
    cli('services','enable','storage.googleapis.com','secretmanager.googleapis.com')
    existing = {x['name'] for x in query('storage','buckets','list','--filter=name:duplex-twin-')}
    with TemporaryDirectory() as folder:
        for area, name in names.items():
            url = 'gs://' + name
            expected = bindings(area, owner, reader)
            if name not in existing:
                cli('storage','buckets','create',url,'--location='+args.location,
                    '--uniform-bucket-level-access','--public-access-prevention',
                    '--soft-delete-duration=7d','--labels=application=duplex-twin,area='+area)
                # Restrict default project-group grants only on the bucket just created.
                original = query('storage','buckets','get-iam-policy',url)
                stop_unless(original.get('etag'), 'Cannot check concurrent policy changes')
                path = Path(folder)/'bucket-policy.json'
                path.write_text(json.dumps({'bindings':expected, 'version':1}))
                cli('storage','buckets','set-iam-policy',url,str(path),'--etag='+original['etag'])
            info = query('storage','buckets','describe',url,'--raw')
            stop_unless(info.get('labels',{}).get('application')=='duplex-twin' and
                        info['labels'].get('area') == area, 'Existing bucket is not managed by this setup')
            verify(info,query('storage','buckets','get-iam-policy',url),expected,target,args.location)
            print('Verified', area, flush=True)
        fixture = 'gs://' + names['dev'] + '/checks/fixture-v1.txt'
        cli('storage','cp','-',fixture,'--no-clobber',data=MARKER)
        stop_unless(cli('storage','cat',fixture)==MARKER.decode().strip(), 'Unexpected fixture')
        print('Verified synthetic marker. Test the reader separately in the private environment.')


if __name__ == '__main__':
    main()
