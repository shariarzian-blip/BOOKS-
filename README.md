# BOOKS-

Scripts and written works.

## Documentaries

| Title | Category | Length | Files |
|---|---|---|---|
| लौकिक · अलौकिक (two parts, Hindi) | Spiritual / Cosmic / Universe | 9½ min + 10 min | [भाग 1: ऐसी दुनिया क्यों?](documentaries/laukik-alaukik/bhag-1-aisi-duniya-kyon.md) · [भाग 2: बेहद](documentaries/laukik-alaukik/bhag-2-behad.md) · [फ़िल्म की भाषा](documentaries/laukik-alaukik/film-ki-bhasha.md) · [Production bible page](documentaries/laukik-alaukik/index.html) · [Posters](documentaries/laukik-alaukik/posters) |
| परमशांति: भ्रम से सत्य तक (Hindi, version 2) | Meditation · Science · Scripture · Bapuji's yoga | 15 min 35 s | [Script](documentaries/dhyan-ka-sach/v2/script.md) · [Research](documentaries/dhyan-ka-sach/v2/research.md) · [Hindi subtitles](documentaries/dhyan-ka-sach/v2/paramshanti-v2.hi.srt) · [English subtitles](documentaries/dhyan-ka-sach/v2/paramshanti-v2.en.srt) · [Assets](documentaries/dhyan-ka-sach/v2/ASSETS.md) |
| ध्यान का सच (Hindi animation, version 1) | Meditation · Science · Bapuji's yoga | 15 min 49 s | [Script](documentaries/dhyan-ka-sach/script.md) · [Hindi subtitles](documentaries/dhyan-ka-sach/dhyan-ka-sach.hi.srt) · [English subtitles](documentaries/dhyan-ka-sach/dhyan-ka-sach.en.srt) · [Assets](documentaries/dhyan-ka-sach/ASSETS.md) |
| Stardust Remembering (English) | Spiritual / Cosmic / Universe | About 8 min | [Script](documentaries/stardust-remembering/script.md) · [Shot prompts](documentaries/stardust-remembering/shot-prompts.md) |

### Editing लौकिक · अलौकिक

All text lives in `documentaries/laukik-alaukik/content.mjs`. After editing it, run `node build.mjs` in that folder to regenerate `index.html` and the `.md` files. The images in `art/` are previews of the Magnific generations; `node posters.cjs` (needs Playwright) lays the Hindi titles over them and writes `posters/`.

### Editing ध्यान का सच

All narration lives in `documentaries/dhyan-ka-sach/script.mjs`; each scene is drawn in code in `anim/scenes.js` (open `anim/index.html?play` through a local server to preview). See `ASSETS.md` for the build steps.
