/**
 * Swap the sketches for real artwork here. Put a PNG, WebP or SVG in public/art and
 * set its path, e.g. image: '/art/head.png'. While `image` is null, the
 * placeholder in sketches.js is drawn instead. Pieces can be swapped one at a time.
 *
 * `box` is where the picture goes, in world units, and the picture is fitted to
 * it exactly. Draw at the same proportions, 3x or 4x larger so it stays sharp.
 */

// The three head layers share one canvas, 460 x 470 (e.g. 1840 x 1880 px), so they
// line up if you export them from the same file. The head faces right, and the
// skull opening sits 130 down from the top, centred left to right.
const HEAD_CANVAS = { x: -230, y: -130, width: 460, height: 470 }

export const art = {
  // Inside of the skull, behind the tree
  skullInside: { image: null, box: HEAD_CANVAS },

  // Top of the skull, drawn closed. It swings open around `hinge`.
  skullLid: { image: null, box: HEAD_CANVAS, hinge: { x: -119, y: 0 }, openAngle: -150 },

  // Everything below the opening, in front of the tree
  head: { image: null, box: HEAD_CANVAS },

  // Bark that repeats up the trunk: top and bottom edges should join seamlessly.
  // Any height works; the width becomes the width of the trunk.
  trunk: { image: null },

  // Top end of the trunk, leaves included if you want any. (0, 0) is where the trunk stops.
  crown: { image: null, box: { x: -200, y: -170, width: 400, height: 260 } },

  // One branch, drawn for the right-hand side and mirrored for the left.
  // (0, 0) is where it leaves the trunk; the frame hangs below it.
  branch: { image: null, box: { x: 0, y: -110, width: 350, height: 155 } },

  // Clouds the tree grows into in the intro. They need a see-through background,
  // cropped close to the cloud. About 1000 px wide is plenty, as they get pixelated.
  // These are small copies of cloud1.png and cloud2.png, which load 20x faster.
  cloud1: { image: '/art/cloud1-small.webp' },
  cloud2: { image: '/art/cloud2-small.webp' },
}
