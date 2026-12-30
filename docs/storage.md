# Storage and access

These are deployment boundaries. A clone can run all offline tests with zero access to cloud storage. This repository contains no link granting access to private material.

| Area | Authorized purpose | Developer access |
| --- | --- | --- |
| Raw enrollment | Owner-controlled consented images, voice and footage | None |
| Datasets | Approved inputs with provenance and scope | None |
| Models | Trained checkpoints, embeddings and derived identity assets | None |
| Evaluation | Restricted human judgments, comparisons and holdouts | None |
| Runtime | Approved assets needed by the authenticated serving application | None |
| Development | A separate bucket for synthetic, non-identifying fixtures | Read approved fixtures only |
| Secret Manager | Operator-managed service credentials | None |

Only a properly scoped service identity should read a private object. Enforce public access prevention and uniform bucket-level access. Disable legacy default grants. Configure identity federation for the exact development workload, issuer, audience and subject. Keep real credentials out of repository settings, build logs and developer tasks. A public fork must pass its tests with no cloud identity. Restrict cloud networking to the minimum endpoints used by the integration.

The future application will need an authenticated profile lookup with consent scope, version, expiry, permitted uses and revocation state. Check permission before resolving any asset. Keep consent evidence, agreements and named correspondence outside the checkout. Save no conversation by default. Do not use names as storage paths. Short-lived download URLs are bearer credentials.

When permission ends, stop access first. Track raw and derived assets, copies and backups, provider-side voices, separate consent recordings, avatars and linked sessions. Confirm each provider's deletion behavior and record pending retention windows. Removing a Git reference or a browser cookie cannot delete enrollment data.

## Before committing

Stage named files, examine `git diff --cached --stat`, then run `npm run check:public`. This checks the index, including forced additions. It can catch common sensitive paths and credential formats. It cannot recognize every personal detail or embedded asset. Review the actual diff as well. The two checked-in research PDFs are pinned to their original public digests.

## Check the workload identity

An operator can set `TWIN_DEV_BUCKET` and `TWIN_RESTRICTED_BUCKET` to distinct bare bucket names in the private Codex environment. Place a plain UTF-8 marker containing `duplex-twin-synthetic-fixture-v1` in the development bucket at `checks/fixture-v1.txt`. Use a dedicated, read-only development identity. Leave the restricted bucket off its grants.

From that environment run `npm run check:cloud` with the Google Cloud CLI. This optional check reads one synthetic marker and asks whether the identity may list one restricted object. It never requests restricted object content. The expected outcome is a successful marker comparison and an explicit denial of `storage.objects.list`. A missing file, network failure or wrong marker is inconclusive and fails the check. This is a small live storage operation. The standard test suite uses mocks and makes no cloud API calls.

## Operator provisioning

The [storage utility](../infra/storage.py) defaults to a local plan. It expects a dedicated identity project with a keyless service account named `codex-fixtures` and a Google Cloud CLI login for the storage owner. Confirm the target project and inherited permissions before applying. A separate billing-enabled project may host the buckets if your access policy allows it.

~~~sh
python3 infra/storage.py --project "$STORAGE_PROJECT" --identity-project "$IDENTITY_PROJECT" --identity-number "$IDENTITY_NUMBER"
~~~

After reviewing the plan, the operator can add `--apply` to enable Storage and Secret Manager, create six regional buckets and write a synthetic marker. Operations and storage may incur charges. It does not link billing, populate secrets or configure federation. It never rewrites a pre-existing bucket policy. A mismatch requires review. Direct bucket permissions do not cancel permissions inherited from a project or organization. Audit both. Seven-day soft delete preserves recoverability after deletion. Account for that window in any erasure promise.
