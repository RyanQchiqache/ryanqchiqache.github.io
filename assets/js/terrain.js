import { autoplay } from "./autoplay.js";
const c = document.querySelector("canvas"),
  ctx = c.getContext("2d"),
  pts = [];
let angle = -0.41,
  seed = 132,
  drag = null,
  frame;
function random() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
}
const peaks = [
  [-0.06, -0.12, 1.08, 0.72],
  [0.34, -0.21, 0.85, 0.58],
  [-0.47, -0.28, 0.68, 0.46],
  [-0.48, 0.21, 0.53, 0.42],
  [0.55, 0.14, 0.53, 0.38],
  [0.1, 0.34, 0.47, 0.36],
];
function height(x, y) {
  let h = 0;
  for (const [a, b, z, w] of peaks) {
    const u = x - a,
      v = y - b,
      t = Math.atan2(v, u),
      r = Math.hypot(u, v);
    h = Math.max(
      h,
      z *
        (1 -
          (r / w) *
            (1 +
              0.14 * Math.sin(5 * t + r * 6) +
              0.08 * Math.sin(9 * t - r * 8))),
    );
  }
  let noise = 0;
  for (let f = 11; f < 170; f *= 2.07)
    noise +=
      (Math.sin(f * x + Math.cos(y * f * 0.71)) * Math.cos(f * y) +
        0.5 * Math.sin(f * (x + y))) /
      f;
  return Math.max(0, h + noise * Math.min(1, h * 4));
}
for (let j = -88; j <= 88; j++)
  for (let i = -101; i <= 101; i++) {
    let x = i / 101,
      y = j / 101,
      h = height(x, y);
    let fade = Math.min(1, (1 - Math.abs(x)) * 8, (0.875 - Math.abs(y)) * 8);
    if (random() > fade * (h > 0.02 ? 1 : 0.53)) continue;
    let slope = (height(x + 0.008, y) - h) / 0.008;
    let alpha = Math.min(0.99, Math.max(0.22, 0.68 - 0.23 * slope + h * 0.2));
    pts.push([x, y, h, h < 0.015 ? 0.19 : alpha]);
  }
// Points grouped by opacity, so each frame changes the canvas state ~20 times
// instead of once per point.
const layers = new Map();
for (const [x, y, z, a] of pts) {
  const key = Math.round(a * 20) / 20;
  if (!layers.has(key)) layers.set(key, []);
  layers.get(key).push(x, y, z);
}
const SPIN = 0.14; // radians per second while nobody is using the figure
let speed = SPIN,
  last = 0,
  visible = true,
  width = 0,
  height_ = 0;
const motion = autoplay(c, wake);
function draw(now) {
  frame = 0;
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  // Ease the turn to a stop on hover and back up after, instead of jumping.
  const target = motion.playing && drag === null ? SPIN : 0;
  speed += (target - speed) * (1 - Math.exp(-3.5 * dt));
  if (Math.abs(target - speed) < 0.0005) speed = target;
  angle += speed * dt;
  const d = Math.min(devicePixelRatio, 2),
    w = Math.round(c.clientWidth * d),
    H = Math.round(c.clientHeight * d);
  if (w !== width || H !== height_) {
    c.width = width = w;
    c.height = height_ = H;
  } else ctx.clearRect(0, 0, w, H);
  const co = Math.cos(angle),
    si = Math.sin(angle);
  ctx.fillStyle = "#153fee";
  for (const [a, list] of layers) {
    ctx.globalAlpha = a;
    for (let i = 0; i < list.length; i += 3) {
      const x = list[i],
        y = list[i + 1],
        z = list[i + 2];
      const u = x * co - y * si,
        v = x * si + y * co;
      const s = w * (z > 0.02 ? 0.0029 : 0.002);
      ctx.fillRect(w * (0.5 + 0.39 * u), H * (0.63 + 0.245 * v - 0.452 * z), s, s);
    }
  }
  if (speed > 0 || target > 0) wake();
}
function wake() {
  if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
}
function redraw() {
  cancelAnimationFrame(frame);
  frame = 0;
  wake();
}
c.onpointerdown = (e) => {
  drag = e.clientX;
  c.setPointerCapture(e.pointerId);
};
c.onpointermove = (e) => {
  if (drag !== null) {
    angle += (e.clientX - drag) * 0.008;
    drag = e.clientX;
    redraw();
  }
};
c.onlostpointercapture = () => {
  drag = null;
  wake();
};
c.onkeydown = (e) => {
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    angle += e.key === "ArrowRight" ? 0.12 : -0.12;
    e.preventDefault();
    redraw();
  }
};
// Only draw while the mountain is on screen and the tab is open.
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  last = performance.now();
  wake();
}).observe(c);
document.addEventListener("visibilitychange", () => {
  last = performance.now();
  wake();
});
addEventListener("resize", redraw);
if (motion.reduced) speed = 0;
wake();
