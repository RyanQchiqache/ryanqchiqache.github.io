// Automated tests per release: one series, bars from zero, values on demand.
import { T, box, group, clamp } from "./stage.js";
import { tag, decal, picker, ease } from "./swarm-kit.js";

// [release, tests, design records (ADRs)] as recorded when each release was built.
export const RELEASES = [
  ["0.6", 281, 15],
  ["0.7", 297, 16],
  ["0.8", 330, 17],
  ["0.9", 340, 18],
  ["0.11", 366, 19],
  ["0.12", 386, 20],
  ["0.12.2", 397, 20],
  ["0.13", 427, 20],
  ["0.14", 431, 20],
  ["0.15", 471, 23],
];
const GAP = 0.78,
  WIDTH = 0.56,
  SCALE = 3.3 / 500;
const BLUE = "#2348eb",
  DIM = "#aebcf6";
const xOf = (i) => (i - (RELEASES.length - 1) / 2) * GAP;
// Grid sits flush with the bars' back faces, so a bar's back edge meets its value.
const BACK = -WIDTH / 2 - 0.006;

export default function tests({ scene, camera, canvas, orbit, say, ui }) {
  canvas.style.cursor = "grab";
  const pick = picker(camera);
  const span = RELEASES.length * GAP + 0.6;
  box(scene, "#ffffff", 0, -0.22, 0, span, 0.44, 1.6);

  // Recessive grid every 100 tests, behind the bars.
  for (let v = 100; v <= 500; v += 100) {
    const g = box(scene, "#d9dce3", 0, v * SCALE, BACK, span, 0.012, 0.012);
    g.castShadow = false;
    tag(scene, String(v), -span / 2 - 0.34, v * SCALE, BACK, {
      w: 0.62,
      h: 0.3,
      bg: "#00000000",
      fg: "#5b6070",
    }).name = "axis";
  }
  const axis = scene.children.filter((o) => o.name === "axis");

  const bars = RELEASES.map(([name, n], i) => {
    const pivot = group(scene, xOf(i), 0, 0);
    const b = box(pivot, BLUE, 0, 0.5, 0, WIDTH, 1, WIDTH);
    b.material = b.material.clone();
    // Release name, upright on the front of the base.
    const name3d = decal(
      scene,
      (c) => {
        c.fillStyle = "#4b505b";
        c.font = "bold 120px Arial";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(name, 256, 112, 500);
      },
      0.74,
      0.32,
      xOf(i),
      -0.22,
      0.803,
    );
    // The ground's shadow plane would hide the lower half otherwise.
    Object.assign(name3d.material, { depthTest: false });
    name3d.renderOrder = 2;
    name3d.rotation.x = 0;
    return { pivot, b, n };
  });
  // Direct labels on the first and last bar only.
  const ends = [0, RELEASES.length - 1].map((i) =>
    tag(scene, String(RELEASES[i][1]), xOf(i), RELEASES[i][1] * SCALE + 0.32, 0, {
      w: 0.7,
      h: 0.28,
      bg: "#00000000",
    }),
  );

  const tip = document.createElement("div");
  tip.className = "tip";
  tip.hidden = true;
  ui.append(tip);

  let grow = 0,
    yaw = 0.3,
    base = yaw,
    hover = -1,
    pinned = -1,
    focus = RELEASES.length - 1,
    tour = -1; // the bar the demo is pointing at

  const barOf = (obj) => bars.findIndex(({ b }) => b === obj);
  function show(i) {
    const active = pinned >= 0 ? pinned : i;
    tip.hidden = active < 0;
    if (active < 0) return;
    const [name, n, adr] = RELEASES[active];
    const prev = active ? n - RELEASES[active - 1][1] : 0;
    tip.innerHTML = `<b>v${name}</b> · ${n} tests${prev ? ` <span>(+${prev})</span>` : ""}<br>${adr} design records`;
    const top = new T.Vector3(xOf(active), n * SCALE * grow, 0).project(camera);
    tip.style.left = ((top.x + 1) / 2) * 100 + "%";
    tip.style.top = ((1 - top.y) / 2) * 100 + "%";
  }
  function choose(i) {
    pinned = pinned === i ? -1 : i;
    if (pinned >= 0) {
      const [name, n] = RELEASES[pinned];
      say(`Release ${name}: ${n} tests`);
    }
  }

  return {
    // Walk the tooltip through the releases, then rest on the whole chart.
    demo(dt, t) {
      const step = Math.floor(t / 1.5) % (RELEASES.length + 2);
      tour = step < RELEASES.length ? step : -1;
    },
    down: () => (base = yaw),
    move(p, start) {
      if (start) yaw = clamp(base + (p.x - start.x) * 3, -0.9, 0.9);
      else hover = barOf(pick(p, bars.map(({ b }) => b)));
      tour = -1;
    },
    leave: () => (hover = -1),
    tap(p) {
      tour = -1;
      choose(barOf(pick(p, bars.map(({ b }) => b))));
    },
    key(k) {
      tour = -1;
      if (k === "ArrowLeft" || k === "ArrowRight") {
        focus = clamp(focus + (k === "ArrowLeft" ? -1 : 1), 0, RELEASES.length - 1);
        pinned = -1;
        choose(focus);
      } else if (k === "a" || k === "d") yaw = clamp(yaw + (k === "a" ? -0.2 : 0.2), -0.9, 0.9);
      else return false;
      return true;
    },
    reset() {
      yaw = 0.3;
      hover = pinned = -1;
      say("Tests per release");
    },
    tick(dt, instant) {
      grow += (1 - grow) * ease(dt, instant, 3.2);
      if (1 - grow < 0.002) grow = 1;
      orbit(yaw, 0.16, 1.55);
      const pointing = hover >= 0 ? hover : tour;
      const active = pinned >= 0 ? pinned : pointing;
      bars.forEach(({ b, n }, i) => {
        const h = Math.max(0.001, n * SCALE * grow);
        b.scale.y = h;
        b.position.y = h / 2;
        b.material.color.set(active < 0 || active === i ? BLUE : DIM);
      });
      ends.forEach((e, j) => {
        const i = j ? RELEASES.length - 1 : 0;
        e.position.y = RELEASES[i][1] * SCALE * grow + 0.3;
        e.visible = active < 0 || active === i;
        e.face(camera);
      });
      axis.forEach((a) => a.face(camera));
      show(pointing);
      return grow < 1;
    },
  };
}
