// Manual smoke test for the operator's private environment. No raw output or credentials.
import {spawnSync} from 'node:child_process'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

export const marker='duplex-twin-synthetic-fixture-v1'
function run(args){
  return spawnSync('gcloud',[...args,'--quiet'],{encoding:'utf8',timeout:30000,maxBuffer:65536})
}
export function verify({TWIN_DEV_BUCKET:dev,TWIN_RESTRICTED_BUCKET:other},execute=run){
  const valid=s=>typeof s==='string' && /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(s)
  assert(valid(dev)&&valid(other)&&dev!==other,'Set two distinct, bare bucket names in the private environment.')
  const allowed=execute(['storage','cat','gs://'+dev+'/checks/fixture-v1.txt'])
  if (allowed.error?.code==='ENOENT') throw Error('gcloud is unavailable')
  if (allowed.status!==0 || allowed.stdout?.trim()!==marker)
    throw Error('The synthetic marker read failed or was unexpected. Check the cloud identity and endpoint access.')
  // Probe list permission without printing object names or retrieving any restricted data.
  const denied=execute(['storage','objects','list','gs://'+other,'--limit=1','--format=none'])
  if(denied.status===0)throw Error('Unexpected access to the restricted bucket. Review IAM.')
  if(denied.error || !/(?:\b403\b|PERMISSION_DENIED)/i.test(denied.stderr||'') ||
      !/storage\.objects\.list/i.test(denied.stderr||''))
    throw Error('Restricted list probe was inconclusive. Check for a specific IAM denial.')
  return 'Read synthetic marker. Restricted object listing denied.'
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try { console.log(verify(process.env)) }
  catch(e) { console.error(e.message); process.exitCode=1 }
}
