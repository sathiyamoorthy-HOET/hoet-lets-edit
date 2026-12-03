---
description: Automatically clean, level and mix voice, music and SFX inside Premiere Pro (Lumetri-style non-destructive audio effects), reading the source audio with FFmpeg.
user-invocable: false
---

Runs inside the hands-off build after B-roll, music and SFX are placed: no questions. **All audio work happens inside Premiere Pro**, as effects, clip gain, keyframes and Essential Sound on the timeline clips through the local `premiere-pro` bridge (`apply_audio_effect`, `set_effect_property`, `set_clip_volume`, `add_audio_keyframes`, `setup_ducking`), so the editor can see and change every setting. FFmpeg reads the source files to decide the settings. Premiere comes first; FFmpeg processes audio only as the fallback below. No export of the edit. Record every value in `.hoet/runs/ID/mix.json`.

## Tracks

| Track | Content | Channel | Pan |
| --- | --- | --- | --- |
| A1 | Voice (dialogue) | mono | centre (0) |
| A2 | Second speaker / podcast guest | mono | centre (0) |
| A3 | Music bed | stereo | centre, full width |
| A4 | SFX | mono or stereo | centre (0) |

If the camera recorded the voice in stereo with one dead or different side, use only the good channel, duplicated to both sides (Fill Left/Right), so the voice never sits in one ear.

## 1. Read the voice and its noise

1. Loudness: `ffmpeg -i VOICE -af ebur128=peak=true -f null -` → integrated LUFS, true peak.
2. Find the gaps between words: `ffmpeg -i VOICE -af silencedetect=n=-40dB:d=0.4 -f null -`. Take the 3 longest gaps (room tone only). If there are none, use the first 0.3 s before speech.
3. Measure each gap (`-ss START -t DUR`) with these filters, then average:

| Noise | Filter on the gap | Present when |
| --- | --- | --- |
| Overall noise floor | `astats` → RMS level | above −60 dBFS |
| Mains hum (India = 50 Hz) | `bandpass=f=50:t=h:w=6,astats` and `bandpass=f=100:t=h:w=6,astats` | 50 Hz or 100 Hz band within 10 dB of the overall floor |
| Hiss (mic/preamp) | `highpass=f=5000,astats` | high band within 8 dB of the overall floor |
| Fan / AC / traffic rumble | `lowpass=f=250,astats` | low band within 6 dB of the overall floor and no 50 Hz peak |
| Clicks / pops | `astats` → peak vs RMS on the gap | gap peak more than 25 dB above gap RMS |
| Room echo | on speech: decay after a word end (`silencedetect` gaps that start soft, not sharp) and the speaker in a large/bare room on the frames | audible tail longer than ~0.3 s |

4. Tone, on 10 s of speech (not gaps), each band relative to the whole voice (`astats` RMS):
   - Muddy: `bandpass=f=300:t=h:w=200` within 6 dB of the whole → cut 200–400 Hz by 2–3 dB (step 2.4).
   - Harsh: `bandpass=f=3500:t=h:w=2000` within 8 dB of the whole → no presence boost; cut 3–4 kHz by 1–2 dB instead.
   - Dull: that 3.5 kHz band more than 18 dB below the whole → presence boost +1 to +2 dB at 3–5 kHz.
   - Sibilant: `bandpass=f=7000:t=h:w=3000` peaks within 6 dB of the voice peaks → de-ess (step 2.3).

Save the readings and the verdict per noise type to `mix.json`. Fix only what was measured: if a reading is fine, skip that step (over-processing sounds worse than leaving it).

## 2. Clean the voice (A1/A2, in this order)

1. **High-pass** at 80 Hz (at most 100 Hz, only when strong rumble was found). Higher cut-offs make the voice thin and trebly (office test, 3 Dec 2026).
2. **De-noise only what was found, lightest setting that works:**
   - Hum → *DeHummer* at 50 Hz (India mains), only when hum was measured; set Num Harmonics to 4 (its default 8 harmonics at −60 dB cuts up to 400 Hz and strips the voice's body). The bridge can't bypass or remove an effect, so add only effects the readings call for; use 60 Hz only if the 60 Hz band reads higher than 50 Hz.
   - Hiss or broadband fan/AC noise → *DeNoise* at 20–40% (noise floor −60 to −45 dBFS); 40–50% if worse. Never above 50% (it sounds underwater).
   - Clicks → *DeClicker* (Automatic Click Remover) at low sensitivity.
   - Room echo → *DeReverb* at 20–40%.
   - Noise floor already below −60 dBFS and no hum → skip de-noising.
   Start at the lower end of each range (these effects can't be re-measured without exporting); the editor can raise them in Effect Controls.
   **Fallback outside Premiere** (only when an effect or its settings can't be applied through the bridge): build the same chain with FFmpeg on the source clip's audio, e.g. `ffmpeg -i SOURCE -vn -af "highpass=f=80,bandreject=f=50:t=h:w=4,bandreject=f=100:t=h:w=4,afftdn=nr=12:nf=MEASURED_FLOOR,deesser,acompressor=ratio=3:attack=10:release=100" -c:a pcm_s24le "PROJECT/Audio/Cleaned/<clip> clean.wav"` (only the filters for what was measured). Write a new file (never overwrite the source), measure it (noise floor down 6–15 dB, voice LUFS within 1 LU), import it, place it on A1 in sync with the same cuts, mute the original clip's audio, and list it in the handoff. Same for music/SFX processing: new file in `Audio/Cleaned`, placed in Premiere.
3. **De-ess** (*DeEsser*) if sibilance peaks at 5–8 kHz stand out.
4. **EQ:** cut 250–350 Hz by 1–2 dB when the voice measured muddy; add +1 to +2 dB at 3–5 kHz only when it measured dull. Small moves only; never both a high-pass above 80 Hz and a low-mid cut on the same voice.
5. **Compression** (*Dynamics* or *Single-band Compressor*): ratio 3:1, threshold so 3–6 dB of gain reduction on loud words, attack ~10 ms, release ~100 ms.
6. **Make-up gain, then level:** processing lowers the level, so always finish the voice chain with make-up gain (Single-band Compressor Gain) so the voice reaches about −16 LUFS short-term; the Hard Limiter after it (Maximum Amplitude −1 dB, Limit True Peak on) catches the peaks. A quiet voice was the first complaint in the office test.
   **Level:** clip gain so the voice reads about −16 LUFS short-term, peaks between −5 and −2 dB. Ride any line that is more than 3 dB quieter or louder than the rest with clip gain, not keyframes.
7. **Several speakers or mics** (podcast, interview, testimonial with an interviewer): measure each speaker's LUFS on their own lines and clip-gain them to within 1 LU of each other, so nobody jumps louder or quieter.
8. **Different rooms or takes** cut together: match them by de-noising/de-reverbing the worse one first, then a gentle EQ toward the better one's tone.
9. **No dead silence:** where a retake cut or gap leaves pure digital silence under the voice track, fill it in Premiere with a piece of the same source clip's room tone (a gap found in step 1, placed from the source; no new file) at its natural level, with 2-frame crossfades, so the background never drops out.

## 3. Music (A3)

- **Mix profile by video type** (master stays −14 LUFS for all; these set the balance):

| Type | Voice | Music under voice | SFX |
| --- | --- | --- | --- |
| Ad, Teaser | punchy: firmer compression (4:1) | −18 to −20 dB, energetic | frequent, on every graphic hit |
| Short/Reel | present, natural | −18 to −22 dB | frequent but light |
| Long-form, Testimonial | natural, light compression (2.5:1) | −22 to −26 dB, steady | rare, transitions only |
| Podcast | warm, broadcast compression; every speaker matched (below) | intro/outro and chapter stings only | transitions only |

- **Make room for the voice:** EQ the music with a −2 to −4 dB wide cut at 2–4 kHz while the voice plays, and narrow its stereo width to about 70% under speech (Premiere *Stereo Expander* or *Channel Mixer*), back to full width in music-only moments.
- Start at −20 to −24 dB under the voice (or per the table); around −12 dB where there is no voice (hook-only beats, end card).
- **Duck under the voice:** `setup_ducking` (Essential Sound, Ducking target = Dialogue, sensitivity 6, reduce by −12 to −15 dB, fades 800 ms). If ducking can't be set through the bridge, add volume keyframes: dip 0.3 s before each speech run, rise 0.5 s after it ends (gaps under 1 s stay ducked).
- 1–2 s fade in at the start, 2–3 s fade out ending exactly on the last frame. Cut music on a beat or phrase end, never mid-note.

## 4. SFX (A4)

- One SFX per visual event (super pop, graphic hit, transition, CTA), never stacked on the same frame, and none on words the speaker stresses.
- Level: peaks 6–10 dB below the voice peaks (about −12 to −18 dB); whooshes quieter than pops.
- **No panning by default** (social ads play mostly on phone speakers): every SFX stays centre. Only when the editor's brief or message asks for panning, pan to match the screen (left entry −40 → 0, right entry +40 → 0, within ±50).
- Start the SFX 1–2 frames before the visual hit so they feel in sync; trim tails so they don't run over the next line.

## 5. Master

- Target: **−14 LUFS integrated, true peak ≤ −1 dBTP** for every social/YouTube delivery (Meta, YouTube, Shorts, Reels).
- Put a *Hard Limiter* on the mix bus at −1.0 dB as a safety net, not a loudness tool.
- Short fades (2–4 frames) on every audio cut to avoid clicks.

## 6. Check (no export)

- Predict the mix from the source readings plus every gain and effect applied: voice ≈ −16 LUFS short-term, music under voice ≥ 12 dB below it, SFX peaks 6–10 dB below voice peaks. Fix any clip that falls outside before saving.
- The final −14 LUFS / −1 dBTP is set at export: in the handoff, tell the editor to tick **Export → Effects → Loudness Normalization** (ITU BS.1770-3, Target −14 LUFS, True Peak −1 dBTP). The Hard Limiter on the mix bus keeps peaks safe until then.
- Note in the handoff any effect that couldn't be applied, with its intended values.

## Premiere value conversions

The bridge sets audio effect parameters as 0–1 values (`set_effect_property` with `effectName`, `propertyName`, `value`). Convert real units first; a raw Hz or dB value is clamped to 1 (the maximum). Measured in Premiere 27.0 on 3 Dec 2026:

| Effect → parameter | Real → 0–1 | Check |
| --- | --- | --- |
| Highpass → Cutoff | x = √((Hz − 10) / 23760)  (80 Hz → 0.0543) | verified |
| Parametric Equalizer → any Frequency | x = (Hz − 20) / 23980  (300 Hz → 0.01168) | verified |
| Parametric Equalizer → Q, Bandwidth | x = Q / 10000, x = Hz / 10000 | verified |
| DeHummer → Harmonic Base Frequency | x = Hz / 24975  (50 Hz → 0.002002, the default) | verified |
| DeNoise → Amount | x = % / 100 | verified |
| Volume → Level | x = 10^((dB − 15) / 20)  (0 dB → 0.1778) | verified |
| Parametric Equalizer → Band Gain | x = 0.5 + dB / 60 | assumed (±30 dB) |
| Single-band Compressor → Threshold | x = 1 + dB / 60  (−20 dB → 0.667) | assumed |
| Single-band Compressor → Ratio | x = (ratio − 1) / 29  (3:1 → 0.069) | assumed |
| Single-band Compressor → Gain (make-up) | x = 0.5 + dB / 60  (+6 dB → 0.6) | assumed |
| Hard Limiter → Maximum Amplitude | x = 1 + dB / 100  (−1 dB → 0.99) | assumed |
| Hard Limiter → Limit True Peak | 1 = on | verified |

Defaults that are already right: Compressor Attack 10 ms / Release 100 ms, Parametric EQ bands at 0 dB. The bridge can't bypass or remove an effect, so add only what the readings call for. After setting "assumed" values, read them back in Effect Controls on the first run on a new machine and correct this table if they differ.

Office test 3 Dec 2026 (two iPhone talking-head clips, low fan rumble, −20.6 and −18.8 LUFS): Highpass 80 Hz, DeNoise 20–25%, −1 to −1.5 dB at 300 Hz, Compressor −20 dB 3:1 with +4 to +6 dB make-up, Hard Limiter −1 dB true peak — editor approved the sound.
