// Quiet landscapes for the top of the page: sky above for the headline, land below. Each is drawn once
// and covers the screen: hills fading into haze, the furthest nearly the colour of the sky.

export type Pattern = {
  id: string;
  name: string;
  /** Size of one repeat of `image`, in pixels. */
  w: number;
  h: number;
  ground: string;
  /** The back of the sheet, seen on the roll while it comes down. */
  back: string;
  /** Seconds for one repeat to pass, when it moves. */
  live?: number;
  image: string;
  /** Its colours from top to bottom, for when it is too small to draw. */
  colours?: string;
  /** A picture that covers the screen, under `image`. */
  scene?: string;
  /** Colour of the words that read well on top of it. */
  words?: "dark" | "light";
  /** A visitor's own file, which is shown instead. */
  src?: string;
  video?: boolean;
  size?: string;
};

const W = 1600;
const H = 1000;

/** Always the same numbers for the same seed, so a hill never changes shape. */
export function dice(seed: number) {
  let s = seed * 7919 + 17;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}

/** A skyline: waves of shrinking size added up. `rough` keeps the small ones strong. */
function skyline(seed: number, y: number, height: number, rough: number, step = 8) {
  const next = dice(seed);
  const waves = Array.from({ length: 8 }, (_, i) => {
    const count = 14 * 1.95 ** i;
    return { size: rough ** i, width: W / count, knots: Array.from({ length: Math.ceil(count) + 3 }, next) };
  });
  const total = waves.reduce((sum, w) => sum + w.size, 0);
  const points: [number, number][] = [];
  for (let x = 0; x <= W; x += step) {
    const lift = waves.reduce((sum, { size, width, knots }) => {
      const i = Math.floor(x / width);
      const t = x / width - i;
      const k = t * t * (3 - 2 * t);
      return sum + size * (knots[i] * (1 - k) + knots[i + 1] * k);
    }, 0);
    points.push([x, y - (lift / total - 0.5) * 2 * height]);
  }
  return points;
}

const line = (points: [number, number][]) => points.map(([x, y]) => `${x.toFixed(0)} ${y.toFixed(1)}`).join("L");

/** Firs standing along a skyline. */
function firs(points: [number, number][], seed: number, size: number) {
  const next = dice(seed + 50);
  let path = "";
  for (let x = -10; x < W + 10; x += size * (0.16 + next() * 0.3)) {
    const [, ground] = points[Math.min(points.length - 1, Math.max(0, Math.round(x / 8)))];
    const tall = size * (0.45 + next() * 0.65);
    const wide = tall * 0.17;
    path += `M${x.toFixed(1)} ${(ground - tall).toFixed(1)}`;
    for (let i = 1; i <= 4; i++) {
      const y = ground - tall + (tall * i) / 4;
      path += `L${(x + (wide * i) / 4).toFixed(1)} ${y.toFixed(1)}L${(x + (wide * i) / 9).toFixed(1)} ${(y - tall * 0.02).toFixed(1)}`;
    }
    path += `V${(ground + 12).toFixed(0)}H${(x - wide * 0.4).toFixed(1)}`;
    for (let i = 4; i >= 1; i--) {
      const y = ground - tall + (tall * i) / 4;
      path += `L${(x - (wide * i) / 9).toFixed(1)} ${(y - tall * 0.02).toFixed(1)}L${(x - (wide * i) / 4).toFixed(1)} ${y.toFixed(1)}`;
    }
    path += "Z";
  }
  return path;
}

const mix = (a: string, b: string, k: number) =>
  "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");

type View = {
  /** Dark skies need light words on them. */
  dark?: boolean;
  sky: string[];
  /** The hills' colours, furthest and nearest, and the haze between them. */
  far: string;
  near: string;
  haze: string;
  hills: number;
  top: number;
  bottom: number;
  height: number;
  rough: number;
  seed: number;
  sun?: { x: number; y: number; size: number; color: string };
  firs?: number;
  stars?: number;
  /** Still water from here down, with everything above mirrored in it. */
  water?: number;
  /** The nearest hill is one flat colour, to run into whatever is below. */
  flat?: boolean;
  /** Anything else in the sky, behind the hills. */
  extra?: string;
};

function draw(v: View) {
  const floor = v.water ?? H;
  let defs = `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1">${v.sky.map((c, i) => `<stop offset="${i / (v.sky.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  let art = `<rect width="${W}" height="${floor}" fill="url(#s)"/>`;
  if (v.stars) {
    const next = dice(v.seed + 9);
    art += Array.from({ length: v.stars }, () => `<circle cx="${(next() * W).toFixed(0)}" cy="${(next() ** 1.4 * floor * 0.7).toFixed(0)}" r="${(0.5 + next() ** 3 * 1.3).toFixed(1)}" fill="#fff" opacity="${(0.3 + next() * 0.6).toFixed(2)}"/>`).join("");
  }
  if (v.sun) {
    const { x, y, size, color } = v.sun;
    defs += `<radialGradient id="g"><stop stop-color="${color}" stop-opacity=".85"/><stop offset=".35" stop-color="${color}" stop-opacity=".32"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
    art += `<circle cx="${x}" cy="${y}" r="${size * 9}" fill="url(#g)"/><circle cx="${x}" cy="${y}" r="${size}" fill="${mix(color, "#ffffff", 0.55)}"/>`;
  }
  art += v.extra ?? "";
  for (let i = 0; i < v.hills; i++) {
    const k = v.hills === 1 ? 1 : i / (v.hills - 1);
    const y = v.top + (v.bottom - v.top) * k ** 1.15;
    const points = skyline(v.seed + i * 3, y, v.height * (1 - 0.35 * k), v.rough);
    const color = mix(v.far, v.near, k ** 1.1);
    defs += `<linearGradient id="h${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${y - v.height * 0.5}" x2="0" y2="${y + 190}"><stop stop-color="${color}"/><stop offset="1" stop-color="${mix(color, v.haze, 0.72 * (1 - k * (v.flat ? 1 : 0.75)))}"/></linearGradient>`;
    const trees = v.firs && k > 0.35 ? firs(points, v.seed + i, v.firs * (0.35 + k * 0.9)) : "";
    art += `<path d="M0 ${H}L${line(points)}L${W} ${H}Z${trees}" fill="url(#h${i})"/>`;
  }
  if (v.water) {
    defs += `<clipPath id="u"><rect width="${W}" height="${v.water}"/></clipPath><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${v.haze}" stop-opacity=".5"/><stop offset=".12" stop-color="${v.near}" stop-opacity=".12"/><stop offset="1" stop-color="${v.near}" stop-opacity=".75"/></linearGradient>`;
    art = `<g id="l" clip-path="url(#u)">${art}</g><use href="#l" transform="translate(0 ${v.water * 2}) scale(1 -1)"/><rect y="${v.water}" width="${W}" height="${H - v.water}" fill="url(#w)"/>`;
  }
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${art}</svg>`)}`;
}

/** Thin cloud that slides past in the live ones. It repeats, so it never ends. */
const MIST = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><defs><radialGradient id="m"><stop stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>${[
    [420, 560, 380, 46], [980, 640, 460, 60], [700, 760, 520, 58], [1180, 480, 330, 34], [520, 890, 470, 60],
  ].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#m)"/>`).join("")}</svg>`,
)}")`;

const scene = (id: string, name: string, view: View, live?: number): Pattern => ({
  id, name, live, w: W, h: H, ground: view.sky[0], words: view.dark ? "light" : "dark", back: "#fbfaf8", image: live ? MIST : "none", colours: `linear-gradient(${[...view.sky, view.far, view.near].join(",")})`, scene: draw(view),
});

export const SCENES: Pattern[] = [
  scene("valley", "Valley", { sky: ["#8f9fc9", "#c3c1dc", "#efd3cf", "#f8e3d2"], far: "#b3b2d2", near: "#2b2a4c", haze: "#e9d3d8", hills: 7, top: 430, bottom: 900, height: 190, rough: 0.52, seed: 4, sun: { x: 1130, y: 330, size: 24, color: "#ffe6c4" } }, 90),
  scene("firs", "Firs", { sky: ["#9fb6bd", "#c9d6d6", "#e6eae4"], far: "#a9bfc0", near: "#142d2c", haze: "#dbe4e0", hills: 6, top: 380, bottom: 890, height: 170, rough: 0.5, seed: 21, firs: 120 }, 100),
  scene("lake", "Lake", { dark: true, sky: ["#28406b", "#6c7ba6", "#d69f98", "#f6cd9f"], far: "#8b86a8", near: "#1c2644", haze: "#e6b6a0", hills: 4, top: 420, bottom: 610, height: 150, rough: 0.54, seed: 33, water: 640, firs: 36 }),
  scene("dunes", "Dunes", { sky: ["#8fb3c6", "#cfd8d2", "#f3dfc2"], far: "#e2bf98", near: "#8a4a30", haze: "#f2d3ab", hills: 5, top: 560, bottom: 930, height: 130, rough: 0.16, seed: 12, sun: { x: 420, y: 300, size: 28, color: "#fff0cf" } }),
  scene("night", "Night", { dark: true, sky: ["#0c1330", "#1d2a55", "#46558a", "#8a86ab"], far: "#4d5a88", near: "#0a0f24", haze: "#6d75a0", hills: 5, top: 560, bottom: 910, height: 170, rough: 0.52, seed: 45, stars: 240, firs: 80 }),
  scene("sunset", "Sunset", { dark: true, sky: ["#5b4a7d", "#b5688a", "#ee9a7c", "#fbd19b"], far: "#c07a8c", near: "#2a1636", haze: "#f0a884", hills: 6, top: 520, bottom: 920, height: 160, rough: 0.5, seed: 62, sun: { x: 860, y: 430, size: 38, color: "#ffdca3" } }),
  scene("alps", "Alps", { sky: ["#6fa0cf", "#a8c8e2", "#dfeaf0"], far: "#b9cfe0", near: "#24405a", haze: "#dce8ef", hills: 5, top: 400, bottom: 900, height: 260, rough: 0.58, seed: 78 }, 110),
  scene("fjord", "Fjord", { sky: ["#7f95a3", "#b7c5c9", "#e3e4dc"], far: "#9fb1b8", near: "#22363f", haze: "#d3dbd9", hills: 4, top: 380, bottom: 560, height: 210, rough: 0.5, seed: 91, water: 660 }),
  scene("meadow", "Meadow", { sky: ["#a9c4d8", "#dbe6e3", "#f4ecd2"], far: "#b4c7a8", near: "#2f4a2c", haze: "#e9ead0", hills: 6, top: 470, bottom: 910, height: 130, rough: 0.28, seed: 105, sun: { x: 1180, y: 380, size: 26, color: "#fff3cf" }, firs: 46 }),
  scene("aurora", "Aurora", { dark: true, sky: ["#071a2b", "#0d3b4a", "#2b7a6f", "#7fc0a0"], far: "#2c5f66", near: "#061019", haze: "#5fa590", hills: 5, top: 540, bottom: 910, height: 170, rough: 0.5, seed: 118, stars: 200, firs: 90 }, 120),
  scene("canyon", "Canyon", { sky: ["#f0b489", "#f7d3a8", "#fbe8c9"], far: "#dd9468", near: "#5c2320", haze: "#f5c79a", hills: 6, top: 460, bottom: 920, height: 170, rough: 0.42, seed: 131 }),
  scene("winter", "Winter", { sky: ["#c3cfdd", "#e2e8ee", "#f6f3f1"], far: "#cfd9e3", near: "#5a708a", haze: "#f3f5f7", hills: 6, top: 430, bottom: 900, height: 180, rough: 0.5, seed: 144, firs: 90 }, 95),
  scene("heather", "Heather", { sky: ["#a99fcb", "#cdb6d6", "#efd0d9"], far: "#b79ac0", near: "#3c2450", haze: "#e5c4d6", hills: 6, top: 470, bottom: 910, height: 140, rough: 0.3, seed: 157 }, 100),
  scene("moonrise", "Moonrise", { dark: true, sky: ["#232a4f", "#4a4f7f", "#9a86a6", "#d9b2b0"], far: "#6f6b92", near: "#161b38", haze: "#b79bab", hills: 4, top: 460, bottom: 610, height: 150, rough: 0.5, seed: 169, sun: { x: 1080, y: 440, size: 30, color: "#fff1e0" }, water: 660, stars: 120 }),
  scene("glacier", "Glacier", { sky: ["#86b9c8", "#b9dbe0", "#e8f2ef"], far: "#a9d0d6", near: "#17414f", haze: "#d9ebea", hills: 4, top: 420, bottom: 590, height: 230, rough: 0.56, seed: 183, water: 680 }),
  scene("shore", "Shore", { sky: ["#e8b7a5", "#f3d3bb", "#f9e7d2"], far: "#d8a99c", near: "#6a4a5c", haze: "#f7dcc8", hills: 4, top: 500, bottom: 620, height: 100, rough: 0.36, seed: 196, water: 650, sun: { x: 470, y: 430, size: 30, color: "#fff2d8" } }),
];

export const byId = (id: string) => SCENES.find((s) => s.id === id)!;

/** The end of the page: starts white like the page, ends in the colour of the footer. */
export const DUSK = scene("dusk", "Dusk", { sky: ["#ffffff", "#f3eef8", "#e6d8ea", "#f2d3cf", "#f7dcc4"], far: "#c9b4d2", near: "#1c1230", haze: "#ecd2d6", hills: 7, top: 600, bottom: 940, height: 130, rough: 0.5, seed: 211, sun: { x: 1190, y: 520, size: 24, color: "#ffe9cc" }, flat: true }, 90);

/** One lake through one day: the land never changes, only the light. `sun` is how far down the sky it is, in percent. */
const at = (time: string, sky: string[], far: string, near: string, haze: string, sun?: number, stars?: number) => ({
  time, sun, picture: draw({ sky, far, near, haze, stars, hills: 4, top: 480, bottom: 650, height: 170, rough: 0.54, seed: 33, water: 690, firs: 44 }),
});
export const HOURS = [
  at("00:00", ["#070b1f", "#131c44", "#2c3768"], "#2f3a66", "#060a1a", "#3d4a7c", undefined, 190),
  at("04:00", ["#141c42", "#303a70", "#6a5f93", "#a98aa6"], "#55568a", "#0d1330", "#8a7ba0", undefined, 90),
  at("07:00", ["#34477f", "#8a7bab", "#eda08f", "#fbd3a0"], "#9b86ad", "#232548", "#efb39c", 40),
  at("10:00", ["#3f78b3", "#8dbada", "#dcebf0"], "#9dbdd4", "#1f4258", "#d6e6ec", 27),
  at("13:00", ["#3a93c9", "#8fcbe4", "#e6f4f0"], "#a6cfd6", "#1d5058", "#dcefe9", 19),
  at("17:00", ["#7d9fb5", "#efd0a0", "#fbe0a8"], "#d9ab86", "#5b3433", "#f6d3a0", 27),
  at("20:00", ["#4a2f6b", "#c0567f", "#f58a62", "#ffc27a"], "#a85a80", "#2a1238", "#f0906c", 40),
];

/** A pause sign for a moon. The water mirrors it. */
export const REST = draw({
  sky: ["#0a1030", "#1b2756", "#434f86", "#8580a8"], far: "#4b5588", near: "#080d22", haze: "#6a70a0", hills: 4, top: 560, bottom: 660, height: 120, rough: 0.52, seed: 45, stars: 260, firs: 60, water: 700,
  extra: `<radialGradient id="p"><stop stop-color="#ffdfa6" stop-opacity=".6"/><stop offset=".4" stop-color="#ffcf9a" stop-opacity=".2"/><stop offset="1" stop-color="#ffcf9a" stop-opacity="0"/></radialGradient><ellipse cx="800" cy="430" rx="460" ry="400" fill="url(#p)"/><rect x="700" y="290" width="68" height="272" rx="34" fill="#fff0d2"/><rect x="832" y="290" width="68" height="272" rx="34" fill="#fff0d2"/>`,
});

/** The sun in every frame of its way up. */
export const TRAIL = draw({
  sky: ["#f3b78c", "#f9d5aa", "#fdebcf"], far: "#e0976b", near: "#5c2320", haze: "#f7cb9f", hills: 6, top: 620, bottom: 900, height: 130, rough: 0.42, seed: 131,
  extra: Array.from({ length: 22 }, (_, i) => {
    const k = i / 21;
    return `<circle cx="${(300 + 1000 * k).toFixed(0)}" cy="${(690 - 370 * Math.sin((k * Math.PI) / 2)).toFixed(0)}" r="70" fill="${mix("#d9532f", "#fff6df", k)}" opacity="${(0.16 + 0.84 * k ** 3).toFixed(2)}"/>`;
  }).join(""),
});
