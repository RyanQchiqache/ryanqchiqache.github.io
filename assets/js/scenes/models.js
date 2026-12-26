import { T, mesh, group, box } from "./stage.js";
const sphere = new T.SphereGeometry(1, 24, 16);
export function oval(g, c, x, y, z, w, h, d) {
  const o = mesh(g, sphere, c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function tube(g, c, x, y, z, r, h, axis = "y", top = r) {
  const t = mesh(g, new T.CylinderGeometry(top, r, h, 24), c, x, y, z);
  if (axis === "x") t.rotation.z = -Math.PI / 2;
  if (axis === "z") t.rotation.x = Math.PI / 2;
  return t;
}
// Cross sections run along the local forward axis (+Z).
export function shell(g, c, sections, n = 32, exponent = 1) {
  const points = [],
    indices = [];
  const pow = (v) => Math.sign(v) * Math.pow(Math.abs(v), exponent);
  sections.forEach(([z, y, w, h], j) => {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n;
      points.push(w * pow(Math.cos(a)), y + h * pow(Math.sin(a)), z);
      if (j) {
        const k = j * n + i,
          l = j * n + ((i + 1) % n);
        indices.push(k - n, l - n, k, k, l - n, l);
      }
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return mesh(g, geo, c, 0, 0, 0);
}
export function wheels(g, x, y, z, r) {
  const axles = [];
  for (const s of [-1, 1]) {
    const wheel = group(g, s * x, y, z);
    axles.push(wheel);
    tube(wheel, 0x1b202b, 0, 0, 0, r, r * 0.65, "x");
    tube(wheel, 0x9ca5b5, s * r * 0.33, 0, 0, 0.68 * r, 0.025, "x");
    tube(wheel, 0x374051, s * r * 0.36, 0, 0, 0.56 * r, 0.03, "x");
    for (let j = 0; j < 4; j++)
      box(
        wheel,
        0xd3dae5,
        s * r * 0.44,
        0,
        0,
        0.018,
        r * 0.08,
        r * 1.08,
      ).rotation.x = (j * Math.PI) / 4;
  }
  return axles;
}
export function button(ui, text, action, wake) {
  const b = document.createElement("button");
  b.textContent = text;
  b.onclick = () => {
    action();
    wake();
  };
  ui.querySelector(".actions").append(b);
  return b;
}
export function pointer(p, camera) {
  const ray = new T.Raycaster();
  ray.setFromCamera({ x: p.x * 2 - 1, y: 1 - p.y * 2 }, camera);
  return ray;
}
