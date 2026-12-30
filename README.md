# Duplex Twin

**Can a friend recognize the way you listen, even with the sound off?** This research project explores how much the timing of pauses, expressions and interruptions contributes to a convincing digital human. A second experiment asks whether a learner can tell a historical source from an AI tutor's new explanation.

The starting point is [Duplex Studio v6](https://github.com/zwangab91/duplex-studio/tree/f99f771013a14bb72c717ca49c19eef33fcbaefc). This repository includes its browser test bench, the research tools, an offline timing experiment and two independent work plans. Enrollment, identity-specific facial behavior and licensed historical presenters are future work.

## Start in five minutes

Use Node.js 22.13 or newer and Git. The offline suite needs no account, installation of dependencies, camera, microphone or API key.

~~~sh
git clone https://github.com/zwangab91/duplex-twin.git
cd duplex-twin
npm run test:twin
npm test
npm run check:public
~~~

The [timing experiment](docs/twin.md) passes real caption and PCM processing code a synthetic conversation. When a caption arrives 400 ms early, the existing controller sends its expression just after submitting the first audio block. The [experimental planner](experiments/twin/lead-window.mjs) can suggest a cue earlier when it has a reliable playback estimate. An adapter request alone cannot establish when a viewer sees motion.

For the original browser controls run `npm start` on a trusted local computer. The interface still identifies itself as Studio v6. Live sessions use external providers and can incur charges. The [Studio reference](STUDIO.md) documents these routes and the [operator guide](docs/field-guide.md) explains permissions and measurement. Twin has its own Mac Keychain namespace.

## Two parallel projects

| Track | First deliverable | Start here |
| --- | --- | --- |
| Personal twin | Compare intended motion, visible motion and audible speech, including cancellation | [Engineering prompt](docs/kickoff/personal-twin.md) |
| Historical tutor | Ground an original educator in inspectable sources, and test rights and attribution boundaries | [Education prompt](docs/kickoff/historical-tutor.md) |

Use separate tasks based on the same main commit. Their first milestones can run entirely offline. The [project instructions](AGENTS.md) define the interface between them. Neither track requires a real identity to run its tests.

## Private data

Use invented fixtures for development. [Storage and access](docs/storage.md) describes trust boundaries, private artifacts and revocation. Public files include implementation, synthetic examples and the original de-identified research. Never submit enrollment media, face or voice identifiers, signing URLs, private notes or provider credentials in code, issues, logs, pull requests or agent prompts.

## Reusable skills

Each directory under [`.agents/skills`](.agents/skills) contains a task-specific `SKILL.md`, invocation metadata and an implementation or experiment reference. Open this checkout as the project in Codex. Invoke a skill by name or read its entry point directly. The skills travel with this repository. For example, ask `Use $duplex-evaluation to design a four-call test of camera input and visible output.`

| Skill | Example request |
| --- | --- |
| [`$duplex-architecture`](.agents/skills/duplex-architecture/SKILL.md) | Trace a correction from mic to last stale video frame and propose where to instrument it. |
| [`$duplex-voice`](.agents/skills/duplex-voice/SKILL.md) | Explain why the agent refuses a topic or why a WebRTC handshake stalls. |
| [`$duplex-avatars`](.agents/skills/duplex-avatars/SKILL.md) | Add a renderer or diagnose a portrait, missing audio or duplicate playback. |
| [`$duplex-expressions`](.agents/skills/duplex-expressions/SKILL.md) | Determine why the mouth moves while the rest of the face stays flat. |
| [`$duplex-vision`](.agents/skills/duplex-vision/SKILL.md) | Test concurrent camera, screen and listening reactions, including cancellation. |
| [`$duplex-operations`](.agents/skills/duplex-operations/SKILL.md) | Fix repeated key prompts or reproduce the standalone Mac launcher. |
| [`$duplex-evaluation`](.agents/skills/duplex-evaluation/SKILL.md) | Compare scorecards, check a proposed 10× claim and design a fair trial. |
| [`$duplex-product`](.agents/skills/duplex-product/SKILL.md) | Pressure-test a paid pilot, competitive advantage and unit economics. |

## Project status

The Studio links in the [research guide](research/README.md) point to the public baseline. A Twin deployment, external endorsement and performance gains are not implied. This project does not grant rights to anyone's identity, voice, likeness or source material. No additional open-source license is granted here.
