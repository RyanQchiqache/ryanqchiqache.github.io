const c = document.querySelector("canvas"),
  ctx = c.getContext("2d"),
  pts = [];
let entrance;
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
function draw(now) {
  const previewing = entrance?.tick(now);
  let d = Math.min(devicePixelRatio, 2),
    w = c.clientWidth * d,
    H = c.clientHeight * d;
  c.width = w;
  c.height = H;
  let co = Math.cos(angle + (entrance?.offset || 0)),
    si = Math.sin(angle + (entrance?.offset || 0));
  ctx.fillStyle = "#153fee";
  for (let [x, y, z, a] of pts) {
    let u = x * co - y * si,
      v = x * si + y * co;
    let s = w * (z > 0.02 ? 0.0029 : 0.002);
    ctx.globalAlpha = a;
    ctx.fillRect(
      w * (0.5 + 0.39 * u),
      H * (0.63 + 0.245 * v - 0.452 * z),
      s,
      s,
    );
  }
  if (previewing) frame = requestAnimationFrame(draw);
}
function redraw() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(draw);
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
c.onlostpointercapture = () => (drag = null);
c.onkeydown = (e) => {
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    angle += e.key === "ArrowRight" ? 0.12 : -0.12;
    e.preventDefault();
    redraw();
  }
};
addEventListener("resize", redraw);
draw(performance.now());
import("./entrance-motion.js").then(({ entranceMotion }) => {
  entrance = entranceMotion(c, redraw);
});
