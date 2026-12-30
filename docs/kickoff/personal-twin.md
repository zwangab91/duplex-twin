# Track A · Personal twin

Paste the following into a fresh Codex task in this repository.

> Build the first measurable step toward a private digital twin of a consenting adult. Can we make a listener seem attentive before speaking while preserving natural interruptions and identical audio? Read AGENTS.md and docs/twin.md. Work from main in a separate task, preferably on codex/personal-twin. Use experiments/twin, tests/twin* and docs/twin*. Keep the shared runtime unchanged for this milestone.
>
> Run npm run test:twin first. Build a deterministic replay that drives the real Studio turn and caption filters with synthetic PCM, a fake renderer and a monotonic clock. Compare the baseline and the planner in shadow mode. Distinguish decision, request, provider acceptance, first visible change and first audible sample. Only compute observed lead when both presentation times are known. Report synthetic timings as simulations.
>
> Exercise prompt and delayed playback, cancellation before and after dispatch, stale callbacks, turn replacement, disabled controls, voice fallback, dropped measurements and a silent listening gap. Show that the audio bytes and order are identical, that cancelled work cannot change the next turn and that late or unsupported preparation stays silent. Produce a concise local comparison and tests. Keep the trace opt-in and allow only anonymous turn numbers, relative times, event labels and outcomes. Prove that no media, transcripts, keys or provider IDs enter a trace.
>
> Finish with a design for a blinded muted-listening comparison using generic, personalized and time-shuffled movement with fixed appearance. Identify what a real renderer would have to expose. Use synthetic inputs only. Do not enroll anyone, upload media, make paid calls or deploy. Run the new tests, npm test and npm run check:public, record a local commit, then report evidence, gaps and your next recommended experiment.
