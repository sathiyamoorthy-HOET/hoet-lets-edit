#!/usr/bin/env python3
"""
Deterministic frame capture for a kinetic-typography engine HTML.

The engine must expose `window.render(t)` (t in seconds) and set
`window.__ready = true` once fonts are loaded. Each frame is produced by
seeking render(t) then screenshotting the #stage element, so output is exact
and repeatable — capture in chunks to stay within execution-time limits.

Usage:
    python capture.py <engine.html> <out_dir> <start> <end> [fps] [width] [height]

Example (720p preview, in chunks):
    python capture.py video.html frames 0   400  24 1280 720
    python capture.py video.html frames 400 800  24 1280 720
    ...
Then encode with encode.sh.
"""
import asyncio, sys, os
from playwright.async_api import async_playwright

def main():
    html   = os.path.abspath(sys.argv[1])
    outdir = sys.argv[2]
    start  = int(sys.argv[3]); end = int(sys.argv[4])
    fps    = int(sys.argv[5]) if len(sys.argv) > 5 else 24
    W      = int(sys.argv[6]) if len(sys.argv) > 6 else 1280
    H      = int(sys.argv[7]) if len(sys.argv) > 7 else 720
    os.makedirs(outdir, exist_ok=True)

    async def run():
        async with async_playwright() as p:
            b = await p.chromium.launch(args=["--force-color-profile=srgb"])
            pg = await b.new_page(viewport={"width": W + 20, "height": H + 20},
                                  device_scale_factor=1)
            await pg.goto("file://" + html)
            # scale the fixed 1920x1080 stage to the target size; cqw units rescale
            await pg.add_style_tag(content=f"#stage{{width:{W}px!important;height:{H}px!important}}")
            for _ in range(60):
                if await pg.evaluate("window.__ready===true"): break
                await pg.wait_for_timeout(100)
            await pg.wait_for_timeout(300)
            stage = await pg.query_selector("#stage")
            for f in range(start, end):
                await pg.evaluate("window.render(%f)" % (f / fps))
                await stage.screenshot(path=f"{outdir}/{f:05d}.png")
            print(f"captured frames {start}..{end-1} -> {outdir}")
            await b.close()

    asyncio.run(run())

if __name__ == "__main__":
    main()
