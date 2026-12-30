# Private twin experiment

**First milestone.** During a private ten-minute call, can someone familiar with the consenting speaker recognize the way they listen while silent? Check whether the listener can interrupt naturally and distinguish sourced claims from generated explanations. Label the experience as AI throughout. No live test has been run on this branch.

## Reproduce the starting point

Run `npm run test:twin` on Node 22.13 or newer. No credentials, personal recordings, network or browser devices are needed. `npm test` runs the same tests with the rest of the suite.

[The replay](../tests/twin.test.mjs) runs the actual [Session caption filter](../src/transport.js), [FaceDirector](../src/expression.js) and [SpeechTurns audio gate](../src/avatars.js). It uses generated PCM and timestamps. The first submitted audio chunk defines zero. The output adapter records the order of requests.

| Assistant caption arrival | Observed v6 speaking cue |
| --- | --- |
| 900 or 800 ms early | Dropped |
| 799, 400 or 1 ms early | At zero, just after submitting the first audio chunk |
| On time or 240 ms late | In the same tick as the caption |
| Input caption, interrupted pending cue, voice only or default expression | No cue |

These measurements end at the adapter. A command sent after audio submission might still appear before audible playback. Camera-driven listening already has a separate path. Neither result establishes how a viewer perceives a face.

## Test an earlier decision

[LeadWindow](../experiments/twin/lead-window.mjs) is an isolated scheduling experiment. It has no connection to the production renderer. An adapter must positively indicate that silent preparation is supported. A transcript alone cannot supply a reliable playback prediction.

For example, suppose playback is expected at 800 ms, visible motion takes 80 ms after a command, and the intended head start is 120 ms. Suggest a cue at 600 ms. The test allows 25 ms of scheduling delay. These numbers are synthetic. Never delay audio to make a lead look better.

- Give each tentative turn a fresh handle. Cancel it on interruption, disconnect, first actual playout or completion. Discard stale callbacks.
- Revisions replace pending estimates. Missing support, invalid timing and missed deadlines suppress the cue. An adapter must separately stop any commands already sent.
- Compare an estimate with measured playback on the same monotonic clock. Keep decision, provider acceptance, motion onset and speech onset separate. Unknown observations stay unknown.

## Next engineering task

Build an opt-in local timing trace and a fake adapter first. Keep live behavior unchanged. Replay at least one normal turn, one interrupted turn, one missing measurement and one renderer fallback. Record the turn number, relative monotonic times, event type and outcome only. Make it impossible to store captions, raw frames, audio, keys or provider IDs in the trace. Include a test showing identical audio bytes and ordering with tracing on and off. Disable the trace by default. Keep the scheduling experiment disconnected from live rendering until the adapter exposes a reliable action and timing signal.

For the later private call, verify voice eligibility and scope before recording the owner's consent and voice separately. Resolve an approved private profile on the server. Use an original test voice and a synthetic profile for offline work. Personal media, identity mappings and permission records belong outside the repository. Keep the existing hosted app and its cost controls unchanged.

## Evaluate behavior

Hold appearance, voice, prompts and volume fixed. Randomize generic movement, personalized movement and the same personalized movements at shuffled times. Ask familiar raters to judge silent listening segments before showing them the full exchange. Compare preference by rater and check interruption recovery. A recognizable still portrait alone cannot establish a behavioral match.
