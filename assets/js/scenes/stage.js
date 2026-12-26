import * as T from "../vendor/three.module.min.js";
import { entranceMotion } from "../entrance-motion.js";
import { autoplay } from "../autoplay.js";
export { T };
export const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
export function texture(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d"));
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
const cube = new T.BoxGeometry();
export function mesh(parent, geometry, color, x, y, z) {
  const m = new T.Mesh(
    geometry,
    color.isMaterial ? color : new T.MeshStandardMaterial({ color }),
  );
  m.position.set(x, y, z);
  parent.add(m);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function box(parent, color, x, y, z, w, h, d) {
  const b = mesh(parent, cube, color, x, y, z);
  b.scale.set(w, h, d);
  return b;
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
export function mount(el, build) {
  const ui = el.querySelector(".controls"),
    canvas = ui.querySelector("canvas"),
    img = el.querySelector("img");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 3, -3, 0.1, 80);
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const sun = new T.DirectionalLight(0xfff6e8, 2.1);
  sun.position.set(-5, 10, 4);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -7,
    right: 7,
    bottom: -7,
    top: 7,
    near: 0.1,
    far: 30,
  });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.018;
  scene.add(sun, new T.HemisphereLight(0xffffff, 0xaba8ea, 1.85));
  const ground = mesh(
    scene,
    new T.PlaneGeometry(60, 60),
    new T.ShadowMaterial({ opacity: 0.2 }),
    0,
    -0.22,
    0,
  );
  ground.rotation.x = -Math.PI / 2;
  ground.castShadow = false;
  let entrance;
  function orbit(yaw, pitch, y = 0) {
    yaw += entrance?.offset || 0;
    camera.position.set(
      18 * Math.sin(yaw) * Math.cos(pitch),
      18 * Math.sin(pitch) + y,
      18 * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(0, y, 0);
    camera.updateMatrixWorld();
  }
  let frame = 0,
    last = 0,
    visible = true;
  const wake = () => {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  };
  // A scene's own demo must not flood screen readers with announcements.
  let demoing = false;
  const say = (msg) => {
    if (!demoing) ui.querySelector("output").textContent = msg;
  };
  const api = build({
    ui,
    scene,
    camera,
    renderer,
    orbit,
    wake,
    say,
    canvas,
    ground,
  });
  // Scenes with a demo loop it while visible and idle; the others get the
  // short entrance cue instead.
  const auto = api.demo ? autoplay(ui, wake) : null;
  if (!auto) entrance = entranceMotion(ui, wake);
  let demoClock = 0;
  function draw(now) {
    frame = 0;
    const dt = Math.min(api.manualMotion ? 0.18 : 0.05, (now - last) / 1000);
    last = now;
    const playing = Boolean(auto?.playing);
    if (playing) {
      demoClock += dt;
      demoing = true;
      api.demo(dt, demoClock);
      demoing = false;
    }
    const previewing = entrance ? entrance.tick(now) : false;
    const more = api.tick(dt, reduced.matches);
    if (api.render) api.render();
    else renderer.render(scene, camera);
    if (
      playing ||
      previewing ||
      (more && (!reduced.matches || api.manualMotion))
    )
      wake();
  }
  function resize() {
    let w = el.clientWidth,
      h = el.clientHeight;
    if (!w || !h) return;
    const size = Math.max(10, (6 * w) / h);
    camera.left = -size / 2;
    camera.right = size / 2;
    camera.top = (size * h) / w / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    wake();
  }
  let start = null;
  function point(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: clamp((e.clientX - r.left) / r.width),
      y: clamp((e.clientY - r.top) / r.height),
    };
  }
  canvas.onpointerdown = (e) => {
    start = point(e);
    canvas.setPointerCapture(e.pointerId);
    api.down?.(start);
    wake();
  };
  canvas.onpointermove = (e) => {
    if (start || e.pointerType === "mouse") {
      api.move?.(point(e), start);
      wake();
    }
  };
  canvas.onpointerup = (e) => {
    const p = point(e);
    if (start && Math.hypot(p.x - start.x, p.y - start.y) < 0.025)
      api.tap?.(p, e.pointerType);
    start = null;
    wake();
  };
  canvas.onpointercancel = () => {
    start = null;
    api.leave?.();
    wake();
  };
  canvas.onpointerleave = () => {
    if (!start) {
      api.leave?.();
      wake();
    }
  };
  canvas.onkeydown = (e) => {
    if (e.key === "Escape") api.reset();
    else if (!api.key(e.key)) return;
    e.preventDefault();
    wake();
  };
  ui.querySelector(".reset").onclick = () => {
    api.reset();
    wake();
  };
  function show(enabled) {
    el.classList.toggle("fallback", !enabled);
    img.style.visibility = enabled ? "hidden" : "visible";
    ui.hidden = !enabled;
  }
  canvas.addEventListener("webglcontextlost", () => show(false));
  canvas.addEventListener("webglcontextrestored", () => {
    show(true);
    wake();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }).observe(el);
  document.addEventListener("visibilitychange", wake);
  new ResizeObserver(resize).observe(el);
  resize();
  show(true);
}
