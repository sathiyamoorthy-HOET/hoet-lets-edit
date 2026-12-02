---
name: "isom-motion"
description: ISOM Motion — how to build Remotion motion-graphic overlays for talking-head footage (SaaS-style cards, word-synced reveals, the fanned-card component, letter-by-letter kinetic type, zoom-cut transitions), converged from a full 12-card build. Use whenever adding graphic cards, b-roll graphics, or kinetic text on top of real speaker/AI-avatar footage in Remotion, even if the user just says "add graphics to this talking head", "SaaS-style overlay", "make it look like a product-launch edit", or hands over a transcript plus footage. Read before writing a single line of the composition; every mistake listed here cost a full debug cycle the first time.
---

# SaaS overlay motion graphics (Remotion)

The converged process from building a 39s / 12-card overlay for a talking-head video, ported to Remotion + GSAP (`useGsapTimeline` pattern). If `brand-motion/SKILL.md` (what it looks like) and `smooth-motion/SKILL.md` (how it moves) exist in the project, read them first — this skill is the build process that sits on top of both.

Delivery rule for every talking-head overlay: **sample frames first, then the final MP4 only after sign-off.** Never render the full clip before stills are approved.

## 0. Project conventions

- Composition: `fps` matches the source footage (usually 25 or 30); width/height match the footage (16:9 → 1920×1080, 9:16 → 1080×1920). Never resample the speaker's fps.
- All timing in **frames**, converted once from seconds: `const f = (s) => Math.round(s * fps)`.
- Assets live in `public/` and load via `staticFile()`. Images via `<Img>` (never a bare `<img>`), video via `<OffthreadVideo>`, fonts via `@remotion/google-fonts` or `loadFont()` + `delayRender`. These are what make Remotion wait for assets before capturing a frame.
- No `Math.random()`, `Date.now()`, or `setTimeout` anywhere. Use `random(seed)` from `remotion` when you need jitter.
- GSAP runs through the `useGsapTimeline` hook (section 9): a **paused** timeline built once, seeked to `frame / fps` every frame. Never let GSAP play on its own clock.

## 1. Ground before designing anything

Don't invent generic "AI mood board" motifs — orbs as decoration, particle rings, glassmorphism everywhere. Every component must trace back to either:

- the brand's documented component list (numbered sequence, citation card, silhouette figure, pull-quote + breakdown, etc.), or
- a real reference frame the user gave you (contact sheet in `references/*.jpg`, a pasted screenshot, an attached video).

If the user says a build "doesn't match the channel," that means **open the real reference material and look at it** — don't redesign from memory of what you already built. Guessing twice in a row is the failure mode this step prevents.

Do research on the tool/topic being discussed before building — the graphics should reflect what the product actually is and looks like.

## 2. Word-level sync, not generic stagger

Read `work/transcript.json` — a flat word array, fields `text` / `start` / `end` (seconds), no `segments` wrapper. Time every reveal (card pop-in, text reveal, cross/strike slam) to the exact word being spoken at that instant, not an even stagger. This is what makes an overlay read as "listening to the voiceover" instead of "playing alongside it."

```ts
// work/beats.ts — derive once, straight from the transcript
import words from './transcript.json';
export const at = (text: string, nth = 0) =>
  words.filter(w => w.text.toLowerCase().replace(/[^\w]/g,'') === text.toLowerCase())[nth].start;
// card 3 pops on the word "never"
<Sequence from={f(at('never'))} ...>
```

Re-derive times per beat straight from the transcript; don't eyeball durations. If the transcript is corrected, times update themselves.

## 3. Build native React/DOM, never a flattened image

AI image generation (OpenArt / GPT Image / Higgsfield) is fine for **locking a visual direction** — generate one reference frame, get sign-off, then throw the image away. The shipped composition is always real JSX/CSS/SVG text, logos, and icons, because only real DOM elements can be independently word-synced, letter-split, and z-ordered. A card baked into one PNG can only ever fade in as one block.

## 4. Respect the speaker

Non-negotiable on talking-head work:

- Graphics never overlap or sit on the speaker's body. Keep cards in the free space beside them; if something must pass behind, use a clean roto layer, not a translucent card over the face.
- No colour tint, LUT, or grade on the speaker footage. Themes/colour styles apply to b-roll and cards only — the speaker layer stays untouched.
- When reformatting to 9:16 or 1:1, keep the speaker centred.
- Whenever only the speaker is on screen (no card/b-roll), show subtitles of what they're saying (same word timings from `transcript.json`).
- Where the speaker/avatar's movement looks unnatural, cover that range with **full-screen** b-roll rather than a side card.
- Icons represent concepts (an "agent" node, a "tool" node) — never use the speaker's face as an icon.

## 5. The fanned-card component

The single most reused pattern — a "hand of cards" for reject-lists, step-sequences, negation-lists, anything with 2–4 short items:

```tsx
const FAN = [-8, 0, 8];                       // tilt per card, set once
<div style={{ display:'flex' }}>
  {items.map((it, i) => (
    <div key={i} className="card" style={{
      margin: '0 -18px',                       // overlap
      zIndex: i + 1,                           // ascending = front-to-back order the user wants
      transform: `rotate(${FAN[i]}deg)`,
      background: 'linear-gradient(180deg, rgba(24,9,10,.97), rgba(8,4,5,.99))',
    }}>…</div>
  ))}
</div>
```

**Cards must be opaque**, not `.glass` / translucent. A translucent card lets the one behind it bleed through at the overlap edge — reads as a ghost outline, the single most common visual complaint on this build. Near-opaque solid gradient only, never the shared `.glass` class, for anything that overlaps a sibling.

For "no X / not X" beats: a big scale-punched red X slammed directly over the logo/icon (`back.out` scale-in, landing exactly as the word finishes) reads far better than an animated thin strike-through line — tried both, the strike line was rejected twice before landing on the X.

## 6. Real logos and real interfaces, never invented ones

Always the real logo and the real app UI. Sources, in order:

1. HOET's bundled logos: `${CLAUDE_PLUGIN_ROOT}/assets/logos/<app>.png` (see [logos](../logos/SKILL.md)) → copy to `public/logos/`.
2. The brand's press kit / brand page (SVG or PNG) → `public/logos/<app>.svg`.
3. Simple Icons (`npm i simple-icons`) for monochrome marks when the brand's own SVG isn't available.
4. On macOS, the installed app's icon:
   ```bash
   /usr/libexec/PlistBuddy -c "Print :CFBundleIconFile" "/Applications/<App>.app/Contents/Info.plist"
   sips -s format png "/Applications/<App>.app/Contents/Resources/<name>.icns" --out public/logos/<app>.png
   ```
5. For UI shots, a real screenshot of the product (user-provided or captured), cropped — not a drawn mock.

For a concept with no real logo (e.g. "keyframing"), design a custom icon at the same rounded-square "app icon" visual weight — and take the user's literal icon description ("a tilted rounded square," "a timeline with a playhead") rather than inventing your own metaphor for it.

## 7. Letter-by-letter kinetic typography

Word-level stagger reads as flat once you've seen letter-level. Split in JSX (deterministic, fixed DOM — seek-safe), then animate each letter through the GSAP timeline:

```tsx
const Word = ({ text, t }: { text: string; t: number }) => (
  <span className="word">
    {text.split('').map((ch, i) => (
      <span key={i} className="letter" data-t={t + i * 0.032}>{ch === ' ' ? '\u00A0' : ch}</span>
    ))}
  </span>
);

// inside the timeline builder:
ref.current.querySelectorAll('.letter').forEach(el => {
  tl.fromTo(el,
    { y: 26, rotationX: -75, opacity: 0, filter: 'blur(7px)', transformPerspective: 400 },
    { y: 0, rotationX: 0, opacity: 1, filter: 'blur(0px)', duration: 0.32, ease: 'power3.out' },
    Number(el.dataset.t));
});
```

Barrel-roll, ~32ms apart, not a flat rise. `transformPerspective` must be set **per letter** — don't rely on an ancestor's `perspective`, the roll won't render correctly if you do.

## 8. Zoom-cut transitions + persistent ambient drift

A `zoomCutFlash(t)` fired at every hard cut: a diagonal light-streak sweeps across the stage (~0.22s) while the stage does a synchronized scale-punch (`scale: 1 → 1.09 → 1`, ~0.33s total). This is what makes cuts feel like a SaaS product-launch edit instead of a slideshow.

```ts
const zoomCutFlash = (tl: gsap.core.Timeline, t: number) => {
  tl.fromTo('.streak', { xPercent: -120, opacity: 0 }, { xPercent: 120, opacity: 1, duration: 0.22, ease: 'power2.inOut' }, t);
  tl.to('.stage', { scale: 1.09, duration: 0.12, ease: 'power3.out' }, t)
    .to('.stage', { scale: 1, duration: 0.21, ease: 'power3.inOut' }, t + 0.12);
};
```

Underneath everything, keep three things permanently drifting so no single frame is ever static: a subtle stage `rotationY` / `z` sine sway, a slow monotonic rotation on decorative background rings, and per-card idle float during holds. Do these with `useCurrentFrame()` + `Math.sin`, not GSAP repeats — it's cheaper and trivially deterministic:

```tsx
const frame = useCurrentFrame();
const sway = Math.sin(frame / fps * 0.6) * 1.5;   // degrees
const ring = (frame / fps) * 4;                   // deg/s, monotonic
```

If you do use GSAP for a loop, **never `repeat: -1`** — an infinite child makes the timeline's duration infinite and seeking unreliable. Use a large finite repeat (15–20 is plenty for a 30–40s piece).

## 9. The `useGsapTimeline` hook

```tsx
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

export const useGsapTimeline = (build: (tl: gsap.core.Timeline, root: HTMLElement) => void) => {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline>();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      tlRef.current = gsap.timeline({ paused: true });
      build(tlRef.current, root.current!);
    }, root);
    return () => ctx.revert();
  }, []);                                   // build ONCE

  useLayoutEffect(() => {
    tlRef.current?.seek(frame / fps, false); // seek every frame; suppressEvents=false keeps callbacks consistent
  }, [frame, fps]);

  return root;
};
```

Rules: the timeline is `paused`, built once, seeked every frame. All `tl.set(..., 0)` base states go inside `build` so frame 0 is correct on the very first capture. Scope selectors to `root` (`gsap.context`) so two components don't fight over `.card`.

## 10. Use the user's real assets, not CSS approximations

When the user hands you animated backgrounds, stock footage, or reference images, use the actual files — re-encoded for clean seeking:

```bash
ffmpeg -y -i src.mp4 -vf "scale=1920:1080" -an -g 30 -keyint_min 30 -pix_fmt yuv420p public/bg/out.mp4
```

```tsx
<Sequence from={f(12.4)} durationInFrames={f(3.1)}>
  <OffthreadVideo src={staticFile('bg/out.mp4')} startFrom={f(12.4)} muted />
</Sequence>
```

If a beat says "I can take real footage like this clip," cut the embedded clip from the **exact timestamp range being narrated** (cross-reference `transcript.json`), not an arbitrary b-roll moment — an unrelated clip reads as "out of sync" even though technically nothing is desynced. Given stock footage, use short real clips where they fit the script (interview / typing shots) with the text graphics blended over them.

Ambient background video: full/near-full opacity, no `mix-blend-mode: screen` (compounds with on-screen brightness and can blow out text depending on which frame of the loop is showing) and no dark scrim over it (the user will reject a scrim as "you're darkening my backgrounds"). Rely on **opaque per-card backgrounds** for text contrast instead of dimming the whole background.

## 11. Gotchas that each cost a full debug cycle

| Symptom | Cause | Fix |
| --- | --- | --- |
| Embedded video shows the wrong moment, or freezes | `startFrom` is in **source** frames, `Sequence from` is in **composition** frames; mixing them, or nesting two `<Sequence>`s with offsets and forgetting `useCurrentFrame()` is relative inside each | One `<Sequence from>` controls when it appears; `startFrom` controls which part of the file plays. Don't wrap `<OffthreadVideo>` in a second timed `<Sequence>`. |
| First frame of a card is wrong (text visible before it should be, wrong scale) | Base state set with CSS `opacity:0` on one element but GSAP `fromTo` targets another, or base `tl.set` missing so frame 0 is captured before any tween starts | Every animated element gets its base state from `tl.set(..., 0)` inside `build`; CSS defaults are the *visible* state. |
| An icon/element never appears, even though its parent clearly fades in | `opacity:0` on both the parent *and* the child, but only the parent gets animated back to 1 | Give the timed base state to exactly one level (usually the parent); children default to visible unless staggered individually. |
| Gradient text renders corrupted / doubled | `background-clip:text; color:transparent` on a wrapper with no direct text node — glyphs live in child spans | Declare the gradient-clip on the leaf span holding the glyphs (`.letter` / `.word`), never on an ancestor. |
| SVG rim/outline renders as a solid blob | `stroke-width` in screen pixels inside a small `viewBox` (`stroke-width:5` in `0 0 24 24`) | Scale stroke-width to viewBox units — `0.15–0.25` for a thin rim on a 24-unit icon. |
| Two cards' text overlaps for a frame during a cut | Deliberate match-cut overlap, but the outgoing card's text was never hidden | Fade the *outgoing* card's text to 0 in the last ~0.15s before the incoming text lands. |
| Letters/cards flicker between frames or differ on re-render | Timeline rebuilt on every render (`build` in deps, or timeline created in the render body) | Build once in `useLayoutEffect(…, [])`; only `seek` per frame. |
| Fonts render as fallback in some frames | Font loaded via plain CSS `@font-face` without `delayRender` | `@remotion/google-fonts` or `loadFont()`; for custom fonts, `continueRender` after `document.fonts.load`. |
| Logos/images blank in random frames | `<img>` instead of `<Img>` | `<Img src={staticFile(...)}>` so the renderer waits for load. |
| Render extremely slow / GPU errors on 3D transforms & blur | Default headless GL | `npx remotion render … --gl=angle` (or `--gl=swangle` on Linux CI); set `--concurrency` to cores/2 for blur-heavy comps. |

## 12. Verify before claiming done

After every non-trivial edit:

1. `npx tsc --noEmit` and `npx remotion compositions src/index.ts` — must be clean.
2. `npx remotion still src/index.ts <CompId> out/f_<frame>.png --frame <frame>` for the exact frames you just touched (card entry, letter mid-roll, cut flash peak), then **actually open and read the PNG**. Type-checking passing is necessary but not sufficient — invisible icons, corrupted gradient text, and oversized SVG strokes were each error-free and still visually broken.
3. Send those stills to the user as the sample frames. Wait for the go-ahead.
4. Only then render the full clip — it's the expensive step, spend it last.

**`npx remotion preview` (Studio) is the only valid interactive check.** Opening the bundled HTML or a component storybook does not run the frame-seeked GSAP timeline — every card appears at once in its raw default state. That looks like chaos but is not a bug; don't debug it as one.

## 13. Delivery formats

- Clean composite: `npx remotion render src/index.ts <CompId> out/final.mp4 --codec h264 --crf 18`.
- Captions-only on pure black (for talking-head ads): a second composition with the same timings, black `AbsoluteFill`, captions only → `out/captions_black.mp4`.
- Transparent overlays for the editor's own timeline (graphics and/or captions, no speaker footage):
  ```bash
  npx remotion render src/index.ts <OverlayComp> out/overlay.webm --codec vp9 --pixel-format yuva420p --image-format png
  npx remotion render src/index.ts <OverlayComp> out/overlay.mov  --codec prores --prores-profile 4444 --pixel-format yuva444p10le
  npx remotion render src/index.ts <OverlayComp> out/overlay/    --sequence --image-format png   # PNG sequence
  ```
  Overlay comps must have a transparent root (no background `AbsoluteFill` fill) and no watermark or stray elements.
- For ad edits delivered to a client team that adds its own corner logo and end card: leave those out.
