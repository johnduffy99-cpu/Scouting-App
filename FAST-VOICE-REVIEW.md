# Two-tap voice notes — phone-test candidate

14 December 2026. Build 2026.12.14.1. User reports capture/playback works but attaching text to the timeline is too awkward. Requested flow: tap, speak, tap, Save to timeline; tidy after the game.

The microphone now records inline in player/team/match quick notes and observation notes, including goalkeeper observation notes. The second tap saves completed audio to IndexedDB and attaches its ID to the current draft. Save to timeline accepts audio without typed text or a transcript. It persists the linked event first, with its selected attribution and first-recording match time, then starts transcription. Saving never awaits a paid request. Quick notes have no separate timeline-comment field or recorder modal.

Pending entries explicitly show saved audio. Play / tidy voice note opens playback and final wording editing. Failed or interrupted transcription leaves audio linked locally and can be retried there. Pending jobs resume when reopening the app or returning online. This is foreground browser processing, not a promise to continue uploading when iOS closes the app. A late reply targets only the original event and never writes to a new note editor. Post-game final wording is preserved if transcription finishes later.

Structured export includes voice IDs, transcript and pending status; report text includes completed/scout-edited wording and flags unfinished audio. Device audio itself is not embedded in JSON/report or the match backup. Browser data clearing removes audio. Completed recordings from abandoned drafts stay in Saved voice recordings. Audio interrupted before finalization is not guaranteed to persist.

141 Node tests pass. Chromium and WebKit tests use native MediaRecorder with synthetic tone input and mocked transcription to verify two taps, no recorder modal, immediate audio-only save before delayed transcription returns, player/time retention, late-result isolation, failed-request/reload playback recovery, post-game edit preservation, retry and both text exports. Existing archive acceptance also passes. No new real audio upload or paid request is used by these tests. Physical-phone acceptance of this new tapping flow is still required. Live remains v1.8.4 build 2026.11.16.2 until separately released.

Uses the existing private device activation and gated endpoint. No API keys or device codes are included. Existing half-time/full-time text-note recording keeps its separate archive workflow; this change targets timestamped timeline observations.
