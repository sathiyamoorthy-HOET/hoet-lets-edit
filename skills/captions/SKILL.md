---
description: Turn Premiere's own transcript (exported SRT), or a local Whisper run as fallback, into native Premiere captions.
user-invocable: false
---

Work after the two approvals. Get the timed transcript from Premiere's own transcription first: the editor exports the sequence captions as SRT into the run folder (two clicks, see [premiere.md](premiere.md) step 1). Fall back to local Whisper (step 2) only when Premiere can't transcribe the language or the platform isn't Premiere. Use `captions --project PATH --run ID --input TIMED_FILE --out NEW.srt` and an integer `--offset-ms` if the transcript starts away from sequence zero. Review timing, script and line breaks against the voice-over in Premiere. Import the SRT as a native caption track. Apply the returned approved style and save it to the project. Keep the captions low and centred in the safe zone, or just above the split-screen seam. Use the imported SRT in the safe-zone check.
