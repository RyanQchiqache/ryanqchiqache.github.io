// Shared pieces for the swarm-automation article scenes.
import { T, mesh, texture } from "./stage.js";

// Reserved status colours. They always appear with an icon and a word.
export const STATUS = {
  pending: { color: "#c3c8d1", icon: "○", word: "waiting" },
  running: { color: "#fbb315", icon: "◐", word: "running" },
  done: { color: "#0aac23", icon: "✓", word: "done" },
  failed: { color: "#dc3c3d", icon: "✕", word: "check failed" },
  held: { color: "#c3c8d1", icon: "⏸", word: "held" },
};

function pill(c, lines, bg, fg) {
  const { width: w, height: h } = c.canvas;
  c.clearRect(0, 0, w, h);
  const r = Math.min(h / 2, 34);
  c.fillStyle = bg;
  c.beginPath();
  c.roundRect(2, 2, w - 4, h - 4, r);
  c.fill();
  c.textAlign = "center";
  c.textBaseline = "middle";
  const rows = [].concat(lines);
  rows.forEach((text, i) => {
    const small = i > 0;
    c.fillStyle = small ? fg + "b0" : fg;
    const size = (h / (rows.length + 0.6)) * (small ? 0.76 : 0.82);
    c.font = `${small ? "" : "bold "}${size}px Arial`;
    const y = (h * (i + 0.8)) / (rows.length + 0.6);
    c.fillText(text, w / 2, y, w - 24);
  });
}

// A billboard label. Call face(camera) every frame and set(...) to repaint.
export function tag(parent, lines, x, y, z, opts = {}) {
  const { w = 1.6, h = 0.4, bg = "#ffffff", fg = "#15171c" } = opts;
  const pw = 512,
    ph = Math.round((pw * h) / w);
  const map = texture(pw, ph, (c) => pill(c, lines, bg, fg));
  const m = mesh(
    parent,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  );
  m.castShadow = m.receiveShadow = false;
  m.renderOrder = 3;
  let key = "";
  m.set = (next, nbg = bg, nfg = fg) => {
    const k = [].concat(next).join("|") + nbg + nfg;
    if (k === key) return;
    key = k;
    pill(map.image.getContext("2d"), next, nbg, nfg);
    map.needsUpdate = true;
  };
  m.set(lines);
  m.face = (camera) => m.quaternion.copy(camera.quaternion);
  return m;
}

// A flat label lying on a surface, painted once.
export function decal(parent, paint, w, h, x, y, z) {
  const map = texture(512, Math.round((512 * h) / w), paint);
  const m = mesh(
    parent,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true }),
    x,
    y,
    z,
  );
  m.castShadow = false;
  m.rotation.x = -Math.PI / 2;
  return m;
}

// A row of buttons in the top-left corner of the figure.
export function actions(ui, defs, wake) {
  // On the homepage the card already has a button bar; the blog figures make their own.
  let bar = ui.querySelector(".actions");
  if (!bar) {
    bar = document.createElement("div");
    bar.className = "swarm-actions";
    ui.append(bar);
  }
  const out = {};
  for (const [id, label, onclick] of defs) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.onclick = () => {
      onclick();
      wake();
    };
    bar.append(b);
    out[id] = b;
  }
  return out;
}

// Turn a pointer position (0..1) into a ray hit on the given objects.
export function picker(camera) {
  const ray = new T.Raycaster();
  return (p, objects) => {
    ray.setFromCamera({ x: p.x * 2 - 1, y: 1 - p.y * 2 }, camera);
    return ray.intersectObjects(objects, true)[0]?.object;
  };
}

export const ease = (dt, instant, rate = 10) =>
  instant ? 1 : 1 - Math.exp(-rate * dt);
