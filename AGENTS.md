# Working on Duplex Twin

Start with README.md and the appropriate prompt in docs/kickoff. Use one branch per task. A cloud checkout can already have a task branch. Never reset another task's work or push to the Studio or Rehearsal projects.

- Personal twin owns experiments/twin, tests/twin* and docs/twin*. Historical tutor owns experiments/tutor, tests/tutor* and docs/tutor*. Both can import shared code read-only. Coordinate changes to src, worker, shared scripts, package.json and cloud settings in a separate integration change.
- Node 22.13+ is sufficient. Run the targeted tests, then npm test. For src changes run npm run build, npm run validate and verify the generated worker. Review staged paths and run npm run check:public before publishing. Keep the live app and account settings unchanged during offline milestones.
- Use synthetic fixtures in Git and in automated tasks. Do not load a user's real keys, recordings, consent documents or identity profiles. Keep private material and provider IDs out of tests, issues, logs, prompts and summaries.
- Development storage is optional. Never widen cloud access to fix a test. Use the assigned development bucket only and never print credentials. No production data is needed for either track.
- Distinguish synthetic results, provider acceptance and observed human behavior. Keep source citations and rights records separate. Do not claim access, endorsement, consent or licensing without documented evidence.
- Report tests, limits and one decision for the next experiment. Publish no live deployment or external communications as part of the offline task.
