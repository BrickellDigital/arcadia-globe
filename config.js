// ============================================================
// ARCADIA GLOBE — DEMO SETTINGS
// Edit a value, save this file, then refresh the browser page.
// Every visual "dial" lives here so the team can tweak live.
// ============================================================
window.ARCADIA_CONFIG = {

  // ---------- PAGE BACKGROUND ----------
  //   'transparent' = let the host page show through the iframe (best for embedding)
  //   '#ffffff'     = solid white (matches the Figma frames)
  pageBackground: 'transparent',

  // ---------- EARTH ----------
  // Photorealistic day map with the clouds BAKED IN, so the clouds are part of
  // the globe and rotate with it (never a separate drifting layer). Graded to
  // match the Figma render's brighter blue.
  earthTexture: 'assets/earth-globe.jpg',

  // ---------- LIGHTING ----------
  // Even lighting with NO dark "night" side: the sun light follows the camera
  // so the face you are looking at is always lit; ambient fills the rest.
  ambientIntensity: 3.0,   // overall even light
  sunIntensity: 0.75,      // gentle front light for a little spherical depth (0 = perfectly flat)
  sunFollowsCamera: true,  // keep the lit side facing the viewer (no rotating dark side)

  // ---------- ATMOSPHERE ----------
  // OFF by default. The atmosphere is a soft blue halo painted in a wide ring
  // around the globe; on a white host page it reads as a tinted rectangle
  // behind the widget ("the globe has a background colour"), because it covers
  // ~13% of the frame with a faint wash. Set true to bring the glow back.
  showAtmosphere: false,
  atmosphereColor: '#9fc4ff',   // soft halo around the globe (when enabled)
  atmosphereThickness: 0.15,

  // ---------- MARKERS (the dots) ----------
  // Three tiers, so the network reads at a glance:
  //   HQ  (Miami, `hq: true` in data.js)      — warm amber, the only warm dot
  //   key (`key: true` in data.js)            — brand cyan
  //   the rest                                — white, as in the Figma
  markerColor: '#ffffff',        // default dot
  markerColorKey: '#52B9E0',     // the key offices (same blue as the hex halo)
  markerColorHq: '#FFC24D',      // the Miami HQ — unique on a cool-toned globe
  markerHalo: 'rgba(255,255,255,0.18)',  // subtle halo ring (Figma white ~16-18%)
  markerSize: 13,          // dot diameter in px (fixed — the globe no longer zooms)
  markerSizeHq: 17,        // HQ dot is a little larger as well as a different colour
  markerEdgeFade: 0.22,    // how early dots fade as they near the rim
                           // (bigger = fade sooner)

  // ---------- HOVER CARD SIZE ----------
  // The card scales with the globe: shrink the frame and it shrinks too, at
  // any width. It matters because the globe is embedded small on the Arcadia
  // site (~280-330px), where a full-size card is as wide as the whole frame.
  // The card is built to Figma node 5412:789 (140x54, 58x47 photo, 11px type).
  // Those sizes are drawn for the ~323px frame the globe gets on the Arcadia
  // site, so at a 323px frame the card is EXACTLY the Figma design; smaller or
  // larger frames scale it proportionally.
  cardRefFrame: 323,       // frame width (px) at which the card = Figma 1:1
  cardMinScale: 0.85,      // never shrink past this, so it stays readable
  cardMaxScale: 1.8,       // nor grow past this when viewed full-screen

  // ---------- MARKER PULSE ----------
  // Each dot starts pulsing the moment ITS line finishes travelling out from
  // Miami (the hub starts as soon as the first line leaves). The pulse pauses
  // whenever the globe isn't spinning — i.e. while hovering a point or dragging
  // — and resumes, mid-beat, when it spins again.
  pulseSeconds: 2.4,       // how long one pulse ring takes (bigger = slower)
  pulseSpread: 2.8,        // how far the ring expands, x the dot size
  pulseOpacity: 0.55,      // ring brightness at the start of each beat
  pulseThickness: 2,       // ring thickness in px

  // ---------- HEX HALO ----------
  // The little hexagon cluster appears ONLY on the point you hover (while its
  // card is open) and hides again on mouse-leave. Drawn as crisp 3D geometry
  // (thin OUTLINED rings, like the GEODNET globe) so it never pixelates, and
  // biased onto land — hexes over open water are mostly dropped.
  // SIZED FOR THE REAL (fixed) CAMERA: at globeAltitude 1.5 a res-3 hex is only
  // ~7 screen px and its outline goes sub-pixel = invisible. Res 2 + a thicker
  // ring keeps the outlines clearly visible at the product zoom.
  hexColor: '#52B9E0',       // Figma blue
  hexRes: 3,                 // H3 resolution of the halo cells (higher = smaller hexes)
  hexRings: 1,               // rings of hexes around the point (1=7 cells, 2=19)
  hexLineInset: 0.13,        // outline thickness, as the fraction of the hex the
                             // ring band covers (bigger = thicker outline)
  hexOpacity: 0.75,          // overall halo strength when shown (never fully solid)
  // The cluster favours LAND and is deliberately uneven (no two cities alike):
  hexSeaChance: 0.3,         // chance a neighbouring hex over open water is kept
  hexDropChance: 0.15,       // chance an inner land hex is skipped (organic look)
  hexReachChance: 0.5,       // chance the cluster reaches one EXTRA ring over land

  // ---------- INTRO (on load) ----------
  // The spokes don't all appear at once: each line draws itself out of Miami
  // at its own moment shortly after load ("connect dynamically at different
  // times"). Once the intro is over, rotation behaviour is unchanged.
  introHoldSeconds: 0.4,     // quiet beat before the first line starts
  introSpreadSeconds: 2.2,   // window over which the lines pick their start moments
  introLegSeconds: 1.1,      // how long one line takes to draw out to its city
                             // (constant speed — no easing, so it never stutters
                             //  in the slow-in/slow-out zones)

  // ---------- MOVEMENT (rotate only — the globe does NOT zoom) ----------
  autoRotateSpeed: -0.7,        // idle spin speed (0.2 slow -> 2 fast).
                                // NEGATIVE (current): the view travels EAST —
                                //   Americas -> Atlantic -> Western Europe -> Asia;
                                //   land slides in from the right, out to the left
                                //   (opposite to the real Earth's spin).
                                // POSITIVE: the real Earth's direction — Europe
                                //   slides off right, the Americas come in from the left.
  resumeSpinAfterSeconds: 0.5,  // wait after the user lets go, then spin again
  rotateSpeed: 0.5,             // drag rotation sensitivity
  globeAltitude: 1.5,           // fixed camera distance (globe radius = 1; smaller = larger globe)

  // ---------- ARCS (spider-web: every point connects to the Miami hub) ----------
  // The line is a LINEAR GRADIENT along its length (Figma stroke):
  arcColorStart: '#74C2D6',  // colour at the Miami hub end
  arcColorEnd:   '#FFFFFF',  // colour at each destination city end
  arcOpacity: 0.95,          // line opacity
  arcThickness: 0.2,         // line thickness in globe-units (bigger = thicker)
  // Target length of one tube segment, in globe units (globe radius = 100).
  // This is a GEOMETRY dial, not an animation one — the travel is smoothed in
  // the shader, so more segments buy nothing. Keep it comfortably above a
  // screen pixel: the tube is very thin, so sub-pixel segments miss every pixel
  // centre and the GPU drops them (the line then disappears entirely).
  arcSegmentLength: 3,
  arcLift: 0.1,              // how high the line arcs above the surface
                             // (lower = hugs the globe, so lines don't float past the rim)
  arcFacingHide: 0.35,       // a point counts as "hidden" below this front-facing amount
                             // (bigger = lines retract onto the visible face sooner, so the
                             //  travelling end never lingers "cut off" at the edge)
};
