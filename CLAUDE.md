# Arcadia Globe — Project Guide

A standalone, iframe-embeddable 3D globe widget built for **Arcadia Capital**
(via Brickell Digital / HYFIX). Plain HTML/CSS/JS served as static files —
no framework, no build step. It is a **separate project/repo** living beside
the `geodnet-globe` widgets inside the HYFIX workspace; the developer pushes it
themselves.

- **Local dev:** serve this folder with any static server, e.g.
  `python3 -m http.server 8323 --directory arcadia-globe` → http://localhost:8323/
  (a launch config named `arcadia-globe` exists in the parent
  `HYFIX/.claude/launch.json`).
- **Embedding:** one `<iframe src="index.html">` on any page (client site may be
  Webflow). Everything is local and self-contained (libs, textures, city photos).
  `embed-test.html` mimics a host page (filler taller than the viewport so the
  scroll-out-of-view pause can be exercised).

Design source of truth: Figma file `ZmEl3br8Q1Vu0A60mOl0tt`
("Arcadia Capital | Internal | 2026"). The build was made from 15 frames — one
tall spec frame `2757-9756` plus 14 "Globe Interaction" frames
`2977-10653 … 2977-11683` (each shows the globe with one city's hover card).

The developer is non-3D-background: explain in plain language, keep every
tunable value in `config.js`, and verify changes visually.

## What it is (and how it relates to the GEODNET globes)

Arcadia is **Globe 1 (`geodnet-globe/index.html`) re-skinned**, plus **Globe 2's
rotation-driven arcs**:

- Base from Globe 1 (globe.gl): drag to rotate, HTML markers with hover cards +
  edge-fade, pause-when-hidden, mobile fit.
- **FIXED globe — NO zoom** (per the client). All wheel/pinch zoom, zoom caps,
  and the click-to-arm hint were removed; the camera sits at `globeAltitude`.
- **Photorealistic earth, clouds BAKED IN.** One texture `assets/earth-globe.jpg`
  = the Blue Marble day map graded to the Figma's brighter blue with the cloud
  layer composited in, so clouds are part of the globe and never drift as a
  separate layer (an earlier separate cloud shell looked "animated" and was cut).
- **Even lighting, no dark side.** The sun (DirectionalLight) is repositioned onto
  the camera every frame, so the visible face is always lit; ambient fills the
  rest. There is no rotating day/night terminator (the "too dark" complaint).
- **No all-over hex grid.** Each point gets a small OUTLINED hex halo (thin ring
  bands, the GEODNET look) that appears ONLY while that point is hovered and
  hides on mouse-leave. It is crisp 3D geometry, not a texture (a canvas texture
  pixelates on this fixed close globe); it is **land-biased** (cells over open
  water mostly dropped via a lookup on the cloud-free `earth-day.jpg`, and the
  cluster can reach one extra ring over land) and per-cell hash jitter varies
  outline thickness/brightness so no two cities' halos match.
- **Staggered intro:** on load each spoke draws itself out of Miami at its own
  stable moment (`introHoldSeconds` + hash × `introSpreadSeconds`, over
  `introLegSeconds`), then the normal rotation behaviour takes over. The intro
  clock starts when the arcs are built (not at script start) and is advanced by
  frame dt. QA: `__arcadia.replayIntro()`, `.setIntro(t)`, `.step(dt)`.
- **Why the travel is smooth — the reveal is in the SHADER, like Globe 2.**
  Each leg's material injects `uHead` / `uVisStart` / `uVisEnd` via
  `onBeforeCompile` (there is no global THREE to build a ShaderMaterial from),
  plus an `aT` attribute = 0..1 along the tube. The fragment shader discards
  anything past the head or outside the visible window, so the head is a
  **continuous float** — measured at ~1/3 of a segment per frame, i.e. it moves
  *between* segment boundaries, 0% frozen frames, constant speed (linear, no
  easing). Each leg needs its own material because the uniforms are per-leg.
  **Do NOT go back to `setDrawRange` for this.** It can only stop on a segment
  boundary; at 30 segments that froze the head on **53% of frames** ("moves,
  breaks, moves, breaks").
- **And do NOT fix that by adding segments — that makes the lines VANISH.**
  The tube is only ~0.6px wide on screen, so it depends on segments being long
  enough to cover pixel centres. Subdividing a short leg into hundreds of pieces
  makes every quad sub-pixel in *both* directions and the rasteriser drops them
  all: measured, tubes rendered at 30 and 60 segments and were **completely
  invisible at 120+**, with perfectly valid geometry (no NaN, correct radius,
  bounding sphere fine, frustum culling off — it simply produced zero fragments).
  Hence `arcSegmentLength` (target ~3 globe units per segment, clamped 16–96
  segments): a GEOMETRY dial for curve quality only. Segment count no longer
  affects animation smoothness at all.
- **Marker pulse:** each dot starts a pulsing ring the moment ITS line lands
  (`pulseStartById[id]` = that leg's `introDelay + introLegSeconds`; the hub
  starts at `introHoldSeconds`, since it is the source of every line). Pure CSS
  (a `.dot::after` ring that scales out and fades) — the JS only adds the
  `pulsing` class at arrival. Each dot gets a negative `--pulse-delay` from its
  id hash so they never throb in unison. **Pausing is one body class**
  (`pulse-paused` → `animation-play-state: paused`), toggled from
  `controls.autoRotate && !stationHovered`: hovering a point and dragging both
  switch autoRotate off, so the pulse freezes MID-BEAT and resumes smoothly
  rather than every dot snapping back to the start together. Respects
  `prefers-reduced-motion`.
- **Arcs = spider-web from the Miami hub** (`DATA.hub`): a spoke joins Miami to
  every other point. Each spoke draws/retracts by rotation like Globe 2 (per-leg
  by endpoint visibility). (Set `hub: null` + a `chain` array in data.js to go
  back to one continuous line instead.)

### Stack
- `libs/globe.gl.min.js` (globe.gl 2.46 UMD — bundles three.js internally;
  there is **no global THREE**, see Gotchas)
- `libs/h3-js.umd.js` (Uber H3 → global `h3`) — used only for the hex halos
- `assets/earth-globe.jpg` (4096×2048 — **the texture actually used**: Blue Marble
  graded to Figma blue + clouds baked in). `assets/earth-day.jpg` (raw Blue Marble)
  and `assets/earth-clouds.png` are the **sources** the baked one was built from
  (kept so it can be re-baked; see the grade recipe in Gotchas).
- `assets/marker.svg` (unused — markers are CSS dots), `assets/cities/*.jpg`
- `config.js` → `window.ARCADIA_CONFIG` (all dials, commented in plain English)
- `data.js` → `window.ARCADIA_DATA` (`points` + `chain`)

## How the visuals work

- **Earth:** `.globeImageUrl(earth-globe.jpg)` (day map graded to Figma blue +
  clouds baked in). Lighting is set to absolute intensities (`ambientIntensity`,
  `sunIntensity`); the sun light's position is copied onto the camera each frame
  (`sunFollowsCamera`) so there is no dark side.
- **Atmosphere is OFF** (`showAtmosphere: false`). It looks like a harmless soft
  halo, but globe.gl paints it as a faint wash across a wide ring — measured at
  **13.2% of the frame** at alpha 1–39. Over a dark page that's invisible; over
  a WHITE host page (Arcadia's site) it reads as a tinted rectangle behind the
  iframe, and the client reported it as "the globe has a background colour".
  With it off, every pixel outside the globe is alpha 0 (verified 0% tint) and
  the edge sits crisply on white. **If a "background" is ever reported again,
  check this before the CSS** — `pageBackground`/body/canvas were all already
  transparent; the halo was the culprit.
- **THE EMBED IS SMALL — design for ~280-330px, not for a full page.** On
  `arcadia-new-staging.webflow.io/about-us` the iframe is
  `width:100%; aspect-ratio:1/1` inside a small holder, so the globe is only:
  **323px** at 1440/1920, **292px** at 1280/991, 294px at 767, **279px** on a
  375px phone. It is never bigger than ~326px. The full Figma hover card is
  318px — i.e. as wide as the whole frame — so it was cut off at the edges and
  no amount of nudging could fix it (the client reported this).
  **The card SCALES CONTINUOUSLY with the frame** — `sizeCards()` sets every
  card dimension as a CSS variable from `min(innerWidth, innerHeight)`, on load
  and on resize, so a smaller globe always means a smaller card at ANY width
  (the client asked for this explicitly; a breakpoint is not enough). Full
  Figma size at `cardFullFrame` (450px) and above, floored at `cardMinScale`.
  **Sized to the team's own reference screenshot** (Oct 2026): they marked up
  the live page with the card they want, and it was measured out of that image
  against the ring around the globe (the ring is 1.371x the iframe, which gives
  a px-to-CSS scale). Reference at the 323px frame: photo 49x36, card ~117,
  font ~11, line-height ~15.6, title on 3 lines. Hence `cardFullFrame: 920`
  (323/0.35). Current build matches: 323px frame -> photo 49x35, font 11.4,
  line 15.7, card 132; 279px -> photo 43x30, card 121. Only "Buenos Aires"
  wraps to a 4th line, which still fits.
  **The navy border is gone** (client, Oct 2026 — their reference card has no
  border; verified in the image, pure white right up to the photo edge). The
  white panel still has to separate from the globe behind it, so that is now a
  soft shadow plus a 10%-navy hairline instead of a hard 1px rule.
  **The photo stretches to the card's full height** (`align-items: stretch` +
  `align-self: stretch` / `min-height` on `.card-img`): with a fixed photo
  height and a 3-line title there was visible white above and below the image.
  Measured leftover white is now 0px on every city.
  Two details that are easy to get wrong:
  - **The text box follows the TYPE scale, not the box scale.** Type shrinks on
    a gentler curve (`t = 0.62 + 0.38s`) so small cards stay readable; scaling
    the title's width by `s` then makes the relatively-larger type wrap onto
    three lines. Both use `t`.
  - **Check any card change at these sizes, not full-screen.** `index.html`
    always fills its window, so opening it directly tells you nothing about the
    embed. `embed-test.html` rebuilds the Arcadia section with buttons for each
    real frame size — that is how to see production without deploying.
  Note most cities sit in the TOP THIRD of the frame at this size (the camera
  sits at lat 15 and the offices are mostly northern), so the card usually
  flips below its dot. That is correct: it needs ~118px of clearance above.
  The flip test must measure the **dot's** rect — `el.getBoundingClientRect()`
  is the whole `.station` box, which already contains the card sitting above
  the dot, so its top is a card-height too high and everything flipped.
- **Markers:** CSS dots (`.dot`) — a crisp circle + subtle halo ring
  (`--marker-halo`, from the Figma), **fixed size** (no zoom to scale to). A rAF
  loop only fades each marker as its spot rotates toward the rim
  (`markerEdgeFade`). **Three colour tiers**, set per-station in `htmlElement`
  from flags in data.js: `hq: true` (Miami) → amber `markerColorHq` at
  `markerSizeHq`, the only warm dot on a cool globe; `key: true` (SF, LA, Dallas,
  New York, Boston) → `markerColorKey`, the same blue as the hex halo; everything
  else → white `markerColor`. The colour is set on the **station element**, not
  the dot, so the pulse ring inherits it.
- **Hover cards (match the Figma "Link" card):** white, **1px solid `#223e5c`
  border**, ~8px radius, soft drop-shadow; a **140×100 city photo** inset 9px on
  the left, 16px gap, then the title **`Arcadia Capital HQ (City)`** in
  **Aktiv Grotesk Medium 16/22** black. Cards clamp to the screen edge (`--shift`)
  and flip below the dot near the top. Hovering pauses auto-rotate.
- **Hex halo (hover-only):** one thin emissive shell whose 2048×1024 canvas is
  (re)drawn on hover with just the hovered point's `gridDisk(cell, hexRings)` at
  `hexRes` (fill `hexFillAlpha` + outline `hexLineAlpha`, colour `hexColor`), and
  its material opacity flips `0 → hexOpacity` (0.7) on enter, back to 0 on leave.
  Wired via `hexShowAt(point)` / `hexHide()` called from the marker hover
  handlers. `hexRes:2 / hexRings:2` reads as a clear cluster at the fixed
  `globeAltitude` (with no zoom, the halo is only ever seen at that one distance).
- **Arcs — spider-web spokes:** the leg list is built in `buildArcChain` — if
  `DATA.hub` is set it's `[hub → every other point]` (spokes), else the `chain`
  order. Each leg is a custom tube (great-circle samples, lifted by `arcLift`,
  `arcThickness` radius). Each frame, per leg, we find the **longest contiguous
  run of rings whose points face the camera** and `setDrawRange` to just that
  run: a spoke draws when both ends are on the near side and **retracts** toward
  the visible end as one end rotates past the rim. Keep `arcLift` low (~0.1) so
  spokes hug the globe and don't float past the silhouette, and `arcFacingHide`
  up (~0.13) so the travelling end retracts onto the face instead of lingering
  "cut off" at the edge. Colour `arcColor` (client set `#74C2D6`).

## Data (`data.js`, placeholder coords)

The **25 offices the team supplied** (global, not just the Americas): Los Angeles,
San Francisco, Dallas, Seattle, Chicago, New York, Boston, Denver, Charlotte,
Toronto, Vancouver, Mexico City, São Paulo, Buenos Aires, Santiago, London,
Frankfurt, Madrid, Barcelona, Paris, Amsterdam, Tel Aviv, Sydney, Melbourne,
Auckland — **plus `miami` (the HQ hub)**, so 26 points total. Coordinates are
standard city lat/lngs (placeholder-precise, correct geographic locations).
`hub: 'miami'` drives the spider-web arcs (see Arcs). Card photos come from
`assets/cities/<slug>.jpg`; the ~12 cities not in the original Figma have no
photo yet, so their cards render text-only until real images are dropped in.
When real data arrives, only this file changes.

## Gotchas (hard-won — read before touching)

1. **No global THREE with globe.gl UMD.** The bundle uses
   `window.THREE ? window.THREE : {…its own minified classes…}`, so `window.THREE`
   is undefined and it uses its internal three. To build the clouds/hex/arc
   objects we **capture constructors off existing scene objects**
   (`camera().position.constructor` = Vector3, `globeMaterial().constructor` =
   MeshPhong, `globeMaterial().map.constructor` = Texture, the globe mesh's
   geometry/attribute constructors) — never `new THREE.*`. Arc tube geometries
   are built by `new (globeMesh.geometry.constructor)()` then overwriting
   `position` + index; arc material is a MeshPhong with `emissive = arcColor`,
   `color = black` (so it reads as a flat unlit line).
2. **Arcs and the hex shell are parented to the globe group** (`globeMesh.parent`),
   not the scene, so they scale with the globe if globe.gl scales it in on load.
3. **The texture grade (how the Figma blue was hit).** `earth-globe.jpg` was
   built from `earth-day.jpg` with PIL: gamma **0.52** (brighten), saturation
   **0.76** (desaturate), brightness **1.13**, then `earth-clouds.png` composited
   at **0.5** alpha. That lands the ocean at ~`#32496b` vs the Figma render's
   measured `#344868`. Re-run that recipe to re-bake if the sources change.
4. **The test browser pane suspends the page** (`document.hidden === true` →
   requestAnimationFrame frozen). Consequences seen while verifying:
   - globe.gl never runs its tick, so the **ThreeGlobe group stays at scale ~0**
     (globe collapsed to a point → black screen), **HTML markers are never
     created**, and its renderer + **post-processing composer keep a stale size**
     (globe renders small in the top-left). This is NOT a bug — a real/visible
     browser ticks normally.
   - DOM **does** composite in screenshots; only the WebGL rAF loop is frozen.
   - `window.innerWidth` can be 0 at load → `fitFactor()` must guard against
     divide-by-zero or the camera goes NaN (fixed; keep the guard).
   To verify visually in the pane, use **`?dev`** (drives rAF via setTimeout +
   spoofs visibility; inert in production). For a forced still: set every
   globe-ancestor `scale` to 1, size the renderer **and**
   `postProcessingComposer().setSize(W,H)`, position `sunLight` on the camera,
   set a valid camera via `getCoords`, run the arc draw-range logic, then either
   let `_animationCycle()` run (live, shows HTML dots) or `renderer.render(...)`
   + **blit the WebGL pixels into a 2D DOM canvas** (WebGL only). `gl.readPixels`
   works for pixel checks.
5. **`?dev`** and dev handle **`window.__arcadia`** (`{globe, controls, arcLegs,
   hexMat, hexShowAt, hexHide, sunLight, pauseState}`) are intentional QA aids.
6. Same-origin iframe pause uses an IntersectionObserver created **in the parent
   window** watching `frameElement` (an iframe can't see host scrolling). Falls
   back to tab-visibility for cross-origin.
7. **Verify overlays at the PRODUCT camera, not a close-up.** The hex halo
   "didn't render" for a whole debugging round: it was rendering all along, but
   at the real fixed camera the res-3 cells' outline rings were ~0.5–0.9 px wide
   and anti-aliasing erased them. Close-up verification cameras magnified the
   rings and hid the bug. Sizing rule at `globeAltitude 1.5`: res-2 cells with
   `hexLineInset ≥ ~0.2` ≈ 2–3 px lines. (The halo material is also emissive
   with `depthTest: false` — exact colour regardless of lighting, immune to the
   real camera's extreme near/far depth precision.)
8. **Cache-bust `config.js`/`data.js`** — browsers happily serve stale cached
   copies (locally AND on Amplify), so config edits silently don't load. The
   script tags carry `?v=N`; bump N whenever those files change.

## Known follow-ups / things the client still owes

- ~~Card photos~~ **DONE** — all 27 offices have a photo
  in `assets/cities/`. The client supplied the 13 that were missing (incl. a
  correct São Paulo, replacing the St Paul's-Cathedral mix-up from the Figma).
  **Adding more: always downscale first** — the supplied originals were 2–10 MB
  each (54 MB total) for a card that displays at 140×100. House style is
  **max 600px wide, JPEG quality 82, ~30–90 KB** (use `ImageOps.exif_transpose`
  so phone photos aren't sideways). Filenames are the ASCII slug from data.js
  (`sao-paulo.jpg`, not `são-paulo.jpg`).
- **Card label.** Every card reads `Arcadia Capital HQ (City)` because that is the
  literal Figma card text; with 25 offices "HQ" on each may want changing (it's a
  one-line edit in `index.html`'s `htmlElement` template).
- **Aktiv Grotesk font isn't bundled** — the card falls back to Helvetica/Arial.
  Drop `AktivGrotesk-Medium.woff2/.ttf` into `assets/fonts/` and the `@font-face`
  picks it up.
- **Spider-web density.** With 25 spokes from Miami the far-side bundle (Europe /
  Asia / Oceania spokes) is dense near the rim. If it reads busy, options: thin
  the spokes (`arcThickness`), only draw spokes to a subset, or group by region.

## Team workflow
- Feedback usually maps to `config.js` dials or `data.js` entries.
- Colors were matched to the Figma by measuring rendered pixels — keep doing that.
