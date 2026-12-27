import { T, group, box, mesh, clamp } from "./stage.js";
import { oval, tube, wheels, button, pointer } from "./models.js";
// A simulated detector and tracker on a small street. Scores follow how much of
// each person the camera can see, so moving the van really changes the result.
const LOOP = 10.4,
  STILL = 3.1, // a moment with both people tracked, used for reset and reduced motion
  TALL = 1.02,
  LOW = 0.6, // below this visibility a detection counts as low-score
  LOST = 0.15; // below this there is no detection, only the predicted position
const glass = 0x2b3d57,
  walkway = 0xdcdcd4;

function person(scene, look) {
  const body = group(scene);
  const limbs = [];
  function limb(color, x, y, r, length, side, end) {
    const pivot = group(body, x, y, 0);
    mesh(
      pivot,
      new T.CapsuleGeometry(r, length, 4, 10),
      color,
      0,
      -length / 2,
      0,
    );
    end(pivot, -length - r * 0.4);
    limbs.push({ pivot, side });
  }
  for (const s of [-1, 1]) {
    limb(look.legs, s * 0.062, 0.46, 0.054, 0.33, s, (g, y) =>
      oval(g, look.shoes, 0, y, 0.035, 0.06, 0.042, 0.1),
    );
    limb(look.top, s * 0.172, 0.755, 0.04, 0.24, -s * 0.8, (g, y) =>
      oval(g, look.skin, 0, y, 0, 0.042, 0.046, 0.042),
    );
  }
  mesh(
    body,
    new T.CapsuleGeometry(0.118, 0.19, 6, 16),
    look.top,
    0,
    0.605,
    0,
  ).scale.z = 0.78;
  oval(body, look.skin, 0, 0.895, 0.008, 0.108, 0.118, 0.108);
  oval(body, look.hair, 0, 0.935, -0.022, 0.116, 0.1, 0.112);
  if (look.bag) box(body, look.bag, 0, 0.64, -0.135, 0.19, 0.25, 0.1);
  return { body, limbs };
}

function vehicle(scene, x, z, color, isVan) {
  const v = group(scene, x, 0, z);
  const add = (c, ...at) => box(v, c, ...at);
  if (isVan) {
    add(color, -0.24, 0.79, 0, 1.86, 1.14, 0.9);
    add(color, 0.92, 0.48, 0, 0.5, 0.52, 0.88);
    const screen = add(glass, 0.74, 0.92, 0, 0.05, 0.5, 0.8);
    screen.rotation.z = 0.42;
    add(0x2348eb, -0.24, 0.52, 0.452, 1.86, 0.1, 0.012);
    add(glass, 0.42, 1, 0.452, 0.4, 0.34, 0.014);
    add(0xc4ccd9, -0.1, 0.78, 0.452, 0.014, 0.98, 0.014);
    add(0xffe9a8, 1.175, 0.52, 0.3, 0.014, 0.1, 0.16);
  } else {
    add(color, 0, 0.32, 0, 1.6, 0.3, 0.78);
    add(glass, 0.06, 0.57, 0, 0.92, 0.24, 0.7);
    add(color, 0.06, 0.7, 0, 0.8, 0.05, 0.7);
    add(0xffe9a8, -0.805, 0.36, 0.26, 0.014, 0.09, 0.15);
  }
  const r = isVan ? 0.2 : 0.17,
    axle = isVan ? 0.72 : 0.5;
  for (const s of [-1, 1]) {
    const g = group(v, s * axle, r, 0);
    g.rotation.y = Math.PI / 2;
    wheels(g, isVan ? 0.4 : 0.35, 0, 0, r);
  }
  return v;
}

function town(scene) {
  box(scene, 0x9cc583, 0, -0.17, 0, 34, 0.2, 34);
  box(scene, 0x4b5263, 0, -0.06, 0.8, 34, 0.08, 2.6);
  for (let i = -9; i <= 9; i++)
    box(scene, 0xfffbe6, i * 1.1, -0.015, 0.95, 0.55, 0.012, 0.05);
  for (const z of [-1.1, 2.65]) {
    box(scene, walkway, 0, -0.05, z, 34, 0.1, 1.1);
    for (let i = -14; i <= 14; i++)
      box(scene, 0xc3c5c1, i * 0.8, 0.001, z, 0.014, 0.004, 1.1);
  }
  const fronts = [0xffe3c2, 0xf3f1ea, 0xcfdcf7, 0xffd0b8, 0xe9ecf4],
    awnings = [0xf0733f, 0x2348eb, 0x1f9d78, 0xf5b52e];
  for (let i = -5; i <= 5; i++) {
    const n = i + 5,
      high = 2.1 + (n % 3) * 0.62,
      shop = group(scene, i * 1.92, 0, -2.6);
    box(shop, fronts[n % 5], 0, high / 2, 0, 1.84, high, 1.9);
    box(shop, 0xffffff, 0, high + 0.04, 0, 1.92, 0.09, 1.98);
    box(shop, glass, -0.26, 0.44, 0.955, 0.98, 0.62, 0.02);
    box(shop, 0x7a5644, 0.58, 0.4, 0.955, 0.38, 0.8, 0.02);
    const awning = box(shop, awnings[n % 4], 0, 0.98, 1.07, 1.62, 0.05, 0.34);
    awning.rotation.x = 0.42;
    for (let y = 1.52; y < high - 0.2; y += 0.62)
      for (const x of [-0.55, 0, 0.55])
        box(shop, 0x5a7196, x, y, 0.955, 0.3, 0.36, 0.02);
  }
  for (const x of [-6.6, -2.9, 1.1, 4.6, 7.6]) {
    tube(scene, 0x7b5c40, x, 0.2, 4.7, 0.06, 0.4);
    oval(scene, 0x5f9c50, x, 0.62, 4.7, 0.42, 0.36, 0.42);
    oval(scene, 0x79b35f, x + 0.24, 0.46, 4.85, 0.27, 0.23, 0.27);
  }
}

export default function tracking({
  scene,
  camera,
  canvas,
  ui,
  orbit,
  wake,
  say,
}) {
  town(scene);
  const van = vehicle(scene, 0, 0.02, 0xf7f8fc, true),
    car = vehicle(scene, 0, 1.5, 0xf5b52e, false);
  // Boxes [min x, max x, height, half depth] that can hide somebody.
  const blockers = [
    {
      at: van,
      parts: [
        [-1.17, 0.69, 1.36, 0.45],
        [0.69, 1.17, 0.74, 0.44],
      ],
    },
    {
      at: car,
      parts: [
        [-0.8, 0.8, 0.47, 0.39],
        [-0.4, 0.52, 0.72, 0.35],
      ],
    },
  ];
  const people = [
    {
      from: -5.7,
      speed: 1.06,
      z: -1.06,
      color: "#2348eb",
      look: {
        top: 0xf0592a,
        legs: 0x26345c,
        shoes: 0xffffff,
        skin: 0xc98d68,
        hair: 0x33241f,
        bag: 0x1c9a86,
      },
    },
    {
      from: 6.6,
      speed: -1.03,
      z: 2.62,
      color: "#c42a78",
      look: {
        top: 0xf6c33b,
        legs: 0x4a5670,
        shoes: 0x2c2f3c,
        skin: 0x8a573c,
        hair: 0x1d1a1c,
      },
    },
  ];
  const DOT = 0.17,
    dot = new T.CircleGeometry(0.043, 16).rotateX(-Math.PI / 2);
  for (const p of people) {
    Object.assign(p, person(scene, p.look));
    p.body.rotation.y = (Math.sign(p.speed) * Math.PI) / 2;
    p.trail = new T.InstancedMesh(
      dot,
      new T.MeshBasicMaterial({ color: p.color }),
      80,
    );
    p.trail.frustumCulled = false;
    scene.add(p.trail);
  }
  // Boxes and labels are drawn flat over the image, as on real detector output.
  const overlay = document.createElement("canvas");
  overlay.setAttribute("aria-hidden", "true");
  overlay.style.pointerEvents = "none";
  canvas.after(overlay);
  const pen = overlay.getContext("2d");
  const caption = document.createElement("div");
  caption.className = "caption";
  caption.textContent = "RTMDet + ByteTrack · simulated";
  ui.append(caption);

  const walk = button(ui, "Walk", toggle, wake);
  const boxes = button(
    ui,
    "Hide boxes",
    () => {
      shown = !shown;
      boxes.textContent = shown ? "Hide boxes" : "Show boxes";
      say(shown ? "Tracking shown" : "Tracking hidden");
    },
    wake,
  );
  let yaw, pitch, clock, drag, nextId;
  let running = false,
    left = 0,
    shown = true;
  const ray = new T.Ray(),
    hit = new T.Vector3(),
    v = new T.Vector3(),
    bounds = new T.Box3(),
    matrix = new T.Matrix4();

  function view() {
    orbit(yaw, pitch, 0.35);
    camera.zoom = 1.14;
    camera.updateProjectionMatrix();
  }
  // Share of sample points on a person with a clear line to the camera.
  function visibility(p) {
    camera.getWorldDirection(ray.direction).negate();
    let clear = 0;
    for (const y of [0.08, 0.28, 0.48, 0.68, 0.94])
      for (const x of [-0.13, 0.13]) {
        ray.origin.copy(p.body.position);
        ray.origin.y += y;
        ray.origin.x += x;
        const blocked = blockers.some(({ at, parts }) =>
          parts.some(([a, b, h, d]) => {
            const { x, z } = at.position;
            bounds.min.set(x + a, 0, z - d);
            bounds.max.set(x + b, h, z + d);
            return ray.intersectBox(bounds, hit);
          }),
        );
        if (!blocked) clear++;
      }
    return clear / 10;
  }
  // The person's outline on screen, in fractions of the canvas.
  function outline(p) {
    let l = 9,
      t = 9,
      r = -9,
      b = -9;
    const { x, z } = p.body.position;
    for (const i of [-0.2, 0.2])
      for (const y of [0, TALL])
        for (const k of [-0.13, 0.13]) {
          v.set(x + i, y, z + k).project(camera);
          l = Math.min(l, v.x / 2 + 0.5);
          r = Math.max(r, v.x / 2 + 0.5);
          t = Math.min(t, 0.5 - v.y / 2);
          b = Math.max(b, 0.5 - v.y / 2);
        }
    return { l, t, r, b };
  }
  function restart() {
    clock = 0;
    nextId = 1;
    for (const p of people) p.id = p.age = 0;
  }
  function observe(dt) {
    car.position.x = 9 - ((clock * 2.3 + 1) % (LOOP * 2.3));
    for (const p of people) {
      const x = p.from + p.speed * clock,
        swing = Math.sin(clock * 6.4) * 0.52;
      p.body.position.set(
        x,
        0.012 + 0.018 * Math.abs(Math.cos(clock * 6.4)),
        p.z,
      );
      for (const { pivot, side } of p.limbs) pivot.rotation.x = swing * side;
      p.seen = visibility(p);
      p.rect = outline(p);
      const { l, r, t, b } = p.rect;
      const inside = l > 0.01 && r < 0.99 && t > 0 && b < 1;
      // Only a confident detection starts a track. Later, low-score detections
      // and predictions are enough to keep it.
      if (!p.id && inside && p.seen > LOW) {
        p.id = nextId++;
        p.age = 0;
        p.born = x;
      }
      if (!p.id) continue;
      p.age += dt;
      p.score = 0.22 + 0.71 * p.seen + 0.015 * Math.sin(clock * 5 + p.z);
    }
  }
  function advance(dt) {
    clock += dt;
    if (clock >= LOOP) restart();
    observe(dt);
  }
  function seek(t) {
    restart();
    view();
    while (clock < t) advance(0.05);
  }
  function toggle() {
    running = !running;
    left = LOOP;
    say(running ? "Walking" : "Paused");
  }
  function moveVan(x) {
    van.position.x = clamp(x, -3, 3);
  }
  function reset() {
    yaw = 0.3;
    pitch = 0.5;
    running = false;
    shown = true;
    boxes.textContent = "Hide boxes";
    moveVan(0);
    seek(STILL);
  }
  reset();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) seek(0);

  function drawTrail(p) {
    const now = p.body.position.x,
      length = p.id ? Math.abs(now - p.born) : 0;
    p.trail.visible = shown && p.id > 0;
    p.trail.count = Math.min(80, Math.floor(length / DOT) + 1);
    for (let i = 0; i < p.trail.count; i++) {
      matrix.makeTranslation(p.born + Math.sign(p.speed) * i * DOT, 0.012, p.z);
      p.trail.setMatrixAt(i, matrix);
    }
    p.trail.instanceMatrix.needsUpdate = true;
  }
  function drawBox(p, w, h) {
    const { l, t, r, b } = p.rect;
    if (!p.id || r < 0 || l > 1) return;
    const lost = p.seen < LOST,
      // Snap on from slightly larger when the track starts.
      grow = 9 * Math.pow(1 - clamp(p.age / 0.3), 2),
      x = l * w - grow,
      y = t * h - grow,
      bw = (r - l) * w + 2 * grow,
      bh = (b - t) * h + 2 * grow;
    pen.lineWidth = 2.25;
    pen.strokeStyle = p.color;
    pen.setLineDash(lost ? [5, 4] : []);
    pen.fillStyle = p.color + (lost ? "30" : "17");
    pen.fillRect(x, y, bw, bh);
    pen.strokeRect(x, y, bw, bh);
    pen.setLineDash([]);
    const text = `ID ${p.id} · ${lost ? "predicted" : "person " + p.score.toFixed(2)}`;
    pen.font = `600 ${w < 420 ? 10 : 12}px Arial, sans-serif`;
    const tw = pen.measureText(text).width + 10,
      th = w < 420 ? 16 : 19,
      tx = clamp(x - 1, 2, w - tw - 2);
    pen.fillStyle = p.color;
    pen.fillRect(tx, y - th, tw, th);
    pen.fillStyle = "#fff";
    pen.textBaseline = "middle";
    pen.fillText(text, tx + 5, y - th / 2 + 0.5);
  }
  const overVan = (p) =>
    pointer(p, camera).intersectObject(van, true).length > 0;
  const onRoad = (p) =>
    pointer(p, camera).ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0), -0.6),
      new T.Vector3(),
    )?.x ?? 0;
  return {
    manualMotion: true,
    demo(dt) {
      if (!running) advance(dt);
    },
    reset,
    down(p) {
      drag = {
        van: overVan(p),
        x: van.position.x,
        from: onRoad(p),
        yaw,
        pitch,
      };
    },
    move(p, start) {
      if (!start) canvas.style.cursor = overVan(p) ? "ew-resize" : "grab";
      else if (drag.van) moveVan(drag.x + onRoad(p) - drag.from);
      else {
        // Stay on the open side of the street.
        yaw = clamp(drag.yaw + (start.x - p.x) * 3, -0.8, 0.8);
        pitch = clamp(drag.pitch + (p.y - start.y) * 1.75, 0.36, 1.25);
      }
    },
    key(k) {
      if (k === "ArrowLeft" || k === "ArrowRight")
        moveVan(van.position.x + (k === "ArrowLeft" ? -0.25 : 0.25));
      else if (k === "ArrowUp" || k === "ArrowDown")
        pitch = clamp(pitch + (k === "ArrowUp" ? 0.12 : -0.12), 0.36, 1.25);
      else if (k === "a" || k === "d")
        yaw = clamp(yaw + (k === "a" ? -0.15 : 0.15), -0.8, 0.8);
      else if (k === " ") toggle();
      else return false;
      return true;
    },
    tick(dt) {
      view();
      if (running) {
        advance(dt);
        if ((left -= dt) <= 0) running = false;
      } else observe(0);
      const label = running ? "Pause" : "Walk";
      if (walk.textContent !== label) walk.textContent = label;
      people.forEach(drawTrail);
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        dpr = Math.min(2, devicePixelRatio);
      if (
        overlay.width !== Math.round(w * dpr) ||
        overlay.height !== Math.round(h * dpr)
      ) {
        overlay.width = Math.round(w * dpr);
        overlay.height = Math.round(h * dpr);
      }
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, w, h);
      if (shown) for (const p of people) drawBox(p, w, h);
      return running;
    },
  };
}
