import { T, box, group, mesh, clamp } from "./stage.js";
export default function street({
  ui,
  scene,
  canvas,
  renderer,
  camera,
  orbit,
  say,
  ground,
}) {
  canvas.style.cursor = "ew-resize";
  ground.visible = false;
  const divider = document.createElement("div");
  divider.className = "divider";
  ui.append(divider);
  const hint = ui.querySelector(".hint"),
    original = hint.textContent;
  const lawn = "#90c981",
    wall = "#ffb77a",
    road = "#232d42",
    tree = "#148357",
    car = "#ffe451";
  const surfaces = [],
    flat = new Map();
  function material(color) {
    if (!flat.has(color)) flat.set(color, new T.MeshBasicMaterial({ color }));
    return flat.get(color);
  }
  function block(g, label, c, ...v) {
    const b = box(g, c, ...v);
    surfaces.push([b, b.material, material(label)]);
    return b;
  }
  block(scene, lawn, "#94bb70", 0, -0.13, 0, 30, 0.2, 30);
  const sphere = new T.IcosahedronGeometry(1, 1);
  function ball(g, label, color, x, y, z, r) {
    const b = mesh(g, sphere, color, x, y, z);
    b.scale.setScalar(r);
    surfaces.push([b, b.material, material(label)]);
    return b;
  }
  const axes = [group(scene), group(scene)];
  axes[1].rotation.y = Math.PI / 2;
  const cars = [],
    walkers = [];
  for (const [axis, g] of axes.entries()) {
    block(g, road, "#414857", 0, axis * 0.004, 0, 25, 0.05, 2.1);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 11; i++)
        block(
          g,
          "#fffada",
          "#fffde8",
          s * (1.9 + i * 0.65),
          0.036,
          0,
          0.37,
          0.01,
          0.036,
        );
      for (let j = -4; j <= 4; j++)
        block(
          g,
          "#fffada",
          "#ffffff",
          s * 1.35,
          0.04,
          j * 0.211,
          0.44,
          0.012,
          0.113,
        );
      block(g, "#a4a8b8", "#deded3", s * 5, 0.036, s * 1.31, 7.88, 0.085, 0.5);
      block(g, "#a4a8b8", "#deded3", s * 5, 0.036, -s * 1.31, 7.88, 0.085, 0.5);
      const v = group(g, 0, 0.04, s * 0.53);
      block(v, car, "#ffb216", 0, 0.15, 0, 0.87, 0.21, 0.42);
      block(v, car, "#364c64", 0, 0.298, 0, 0.52, 0.148, 0.38);
      block(v, car, "#ffd43f", 0, 0.38, 0, 0.41, 0.035, 0.39);
      for (let t of [-1, 1])
        for (let u of [-1, 1])
          ball(v, car, "#262635", t * 0.27, 0.092, u * 0.192, 0.089);
      cars.push({ v, s, axis });
      const person = group(g, s * 2, 0.09, s * 1.29);
      block(
        person,
        "#eb4668",
        axis ? "#fe6845" : "#3c56b7",
        0,
        0.13,
        0,
        0.11,
        0.24,
        0.1,
      );
      ball(person, "#eb4668", "#663d29", 0, 0.3, 0, 0.08);
      walkers.push({ person, s, axis });
    }
  }
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const lot = group(scene);
      lot.scale.set(i, 1, j);
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < 2; b++) {
          const building = group(lot, 2.89 + 2.35 * a, 0, 2.94 + 2.2 * b);
          building.userData.staticBuilding = true;
          const floors = 2 + ((a + b + (i > 0 ? 1 : 0) + (j > 0 ? 1 : 0)) % 3),
            h = 0.39 * floors;
          block(building, wall, "#fff3df", 0, h / 2, 0, 1.48, h, 1.33);
          block(building, wall, "#e1d7c6", 0, h + 0.032, 0, 1.35, 0.064, 1.2);
          block(
            building,
            wall,
            "#fff9ec",
            0.23,
            h + 0.126,
            0.12,
            0.49,
            0.14,
            0.4,
          );
          for (let f = 0; f < floors; f++)
            for (let k = -1; k <= 1; k++) {
              block(
                building,
                wall,
                "#506381",
                k * 0.4,
                0.21 + 0.39 * f,
                -0.672,
                0.23,
                0.22,
                0.02,
              );
              block(
                building,
                wall,
                "#506381",
                -0.746,
                0.21 + 0.39 * f,
                k * 0.36,
                0.02,
                0.22,
                0.2,
              );
            }
        }
      for (const [x, z] of [
        [1.86, 1.86],
        [3.58, 1.82],
        [4.12, 2.93],
        [1.84, 3.54],
        [5.41, 1.81],
        [1.83, 4.87],
      ]) {
        block(lot, tree, "#765939", x, 0.26, z, 0.085, 0.52, 0.085);
        ball(
          lot,
          tree,
          x > 3 ? "#629644" : "#73a54e",
          x,
          0.62,
          z,
          0.32,
        ).scale.y = 0.44;
      }
    }
  // Combine static architecture by material to avoid hundreds of separate draw calls.
  scene.updateMatrixWorld(true);
  const batches = new Map();
  for (const entry of surfaces) {
    const [obj, normal, label] = entry;
    if (!obj.parent.userData.staticBuilding) continue;
    const key = normal.color.getHexString() + label.color.getHexString();
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(entry);
  }
  for (const group of batches.values()) {
    const [sample, normal, label] = group[0];
    const combined = new T.InstancedMesh(sample.geometry, normal, group.length);
    group.forEach((entry, i) => {
      const [obj, mat] = entry;
      // Mirrored lots have negative scales. These axis-aligned boxes only need positive sizes.
      const transform = new T.Matrix4().makeScale(
        obj.scale.x,
        obj.scale.y,
        obj.scale.z,
      );
      transform.copyPosition(obj.matrixWorld);
      combined.setMatrixAt(i, transform);
      obj.removeFromParent();
      surfaces.splice(surfaces.indexOf(entry), 1);
      if (mat !== normal) mat.dispose();
    });
    combined.castShadow = combined.receiveShadow = true;
    scene.add(combined);
    surfaces.push([combined, normal, label]);
  }
  let split = 1,
    goal = 1,
    pitch = 0.82,
    base = pitch,
    time = 0,
    active = false,
    pinned = false;
  function set(n) {
    goal = clamp(n);
    active = true;
  }
  function reset() {
    goal = 1;
    pitch = 0.82;
    active = pinned = false;
    time = 0;
  }
  return {
    // Sweep the mask across the street and back while the traffic moves.
    demo(dt, t) {
      active = true;
      pinned = false;
      goal = 0.5 + 0.5 * Math.cos((t * Math.PI * 2) / 9);
    },
    down() {
      base = pitch;
    },
    move(p, start) {
      if (start) {
        pitch = clamp(base + (start.y - p.y) * 1.7, 0.45, 1.54);
        pinned = true;
      }
      if (!pinned || start) set(p.x);
    },
    tap(p) {
      if (pinned) reset();
      else {
        set(p.x);
        pinned = true;
      }
    },
    leave() {
      active = false;
      if (!pinned) goal = 1;
    },
    reset,
    key(k) {
      if (k === "ArrowUp" || k === "ArrowDown")
        pitch = clamp(pitch + (k === "ArrowUp" ? 0.15 : -0.15), 0.45, 1.54);
      else if (k === "ArrowLeft" || k === "ArrowRight")
        set(goal + (k === "ArrowLeft" ? -0.1 : 0.1));
      else if (k === "Enter" || k === " ") set(goal > 0.5 ? 0 : 1);
      else return false;
      pinned = true;
      say(Math.round((1 - goal) * 100) + " percent segmented");
      return true;
    },
    tick(dt, instant) {
      if (active && !instant) time += dt;
      for (const { v, s, axis } of cars) {
        // Offset traffic on perpendicular roads by half a cycle.
        const dist = ((time * 1.5 + 3.1 + axis * 6) % 12) - 6;
        v.position.x = s * dist;
      }
      for (const { person, s, axis } of walkers)
        person.position.x = s * (3.25 + 1.3 * Math.sin(time * 0.6 + axis));
      orbit(0.54, pitch, 0.15);
      split += (goal - split) * (instant ? 1 : 1 - Math.exp(-17 * dt));
      if (Math.abs(goal - split) < 0.003) split = goal;
      divider.hidden = split === 1 || split === 0;
      divider.style.left = split * 100 + "%";
      hint.textContent =
        split < 1
          ? "Simulated mask · " + Math.round((1 - split) * 100) + "%"
          : original;
      return active || split !== goal;
    },
    render() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        edge = Math.round(w * split);
      renderer.setScissorTest(true);
      for (const mask of [false, true]) {
        if (mask ? edge === w : edge === 0) continue;
        renderer.setScissor(mask ? edge : 0, 0, mask ? w - edge : edge, h);
        for (const [b, normal, label] of surfaces)
          b.material = mask ? label : normal;
        renderer.shadowMap.enabled = !mask;
        renderer.render(scene, camera);
      }
      renderer.setScissorTest(false);
    },
  };
}
