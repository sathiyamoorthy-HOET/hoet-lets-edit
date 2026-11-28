---
description: Turn a project transcript or local Whisper run into native Premiere captions.
user-invocable: false
---

Work after the two approvals. Use the Premiere sequence's timed SRT where available, or follow the local Whisper procedure in [premiere.md](premiere.md). Use `captions --project PATH --run ID --input TIMED_FILE --out NEW.srt` and an integer `--offset-ms` if the transcript starts away from sequence zero. Review timing, script and line breaks against the voice-over in Premiere. Import the SRT as a native caption track. Apply the returned approved style and save it to the project. Keep the captions low and centred in the safe zone, or just above the split-screen seam. Use the imported SRT in the safe-zone check.
