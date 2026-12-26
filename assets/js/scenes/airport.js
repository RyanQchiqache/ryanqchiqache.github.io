import { T, group, box, mesh, clamp } from "./stage.js";
import { oval, tube, shell, wheels, button, pointer } from "./models.js";
const white = 0xf5f7fd,
  blue = 0x193fc4,
  glass = 0x182940;
function jet(scene) {
  const body = group(scene);
  shell(body, white, [
    [-3.63, 1.26, 0, 0],
    [-3.52, 1.24, 0.099, 0.098],
    [-2.65, 1.09, 0.29, 0.29],
    [-1.85, 0.94, 0.423, 0.416],
    [1.94, 0.94, 0.423, 0.416],
    [2.43, 0.93, 0.404, 0.395],
    [2.77, 0.898, 0.356, 0.34],
    [3.04, 0.84, 0.285, 0.228],
    [3.24, 0.805, 0.184, 0.146],
    [3.33, 0.81, 0, 0],
  ]);
  // Sweep each lifting surface from its root to a narrow, raised tip.
  function foil(vertices, color, thickness) {
    const shape = new T.Shape(vertices.map(([x, z]) => new T.Vector2(x, z)));
    const geo = new T.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false,
    });
    const wing = mesh(body, geo, color, 0, 0.81, 0);
    wing.rotation.x = Math.PI / 2;
    return wing;
  }
  for (const s of [-1, 1]) {
    foil(
      [
        [0.19 * s, 1.06],
        [3.19 * s, -0.68],
        [3.19 * s, -0.94],
        [0.19 * s, -0.35],
      ],
      0xd6dfea,
      0.085,
    );
    foil(
      [
        [0.08 * s, -2.36],
        [1.23 * s, -3.08],
        [1.23 * s, -3.31],
        [0.08 * s, -3.08],
      ],
      white,
      0.06,
    ).position.y = 1.24;
    const tip = box(body, blue, 3.19 * s, 0.952, -0.847, 0.041, 0.395, 0.235);
    tip.rotation.z = -s * 0.27;
    tip.rotation.x = -0.36;
    const x = s * 1.17;
    box(body, 0xbcc5d5, x, 0.711, 0.56, 0.11, 0.235, 0.62);
    tube(body, white, x, 0.54, 0.8, 0.178, 0.87, "z", 0.275);
    tube(body, 0x8995ac, x, 0.54, 1.245, 0.273, 0.06, "z");
    tube(body, glass, x, 0.54, 1.28, 0.222, 0.017, "z");
    oval(body, 0xb9c3d4, x, 0.54, 1.3, 0.063, 0.063, 0.041);
    for (let i = 0; i < 24; i++)
      oval(body, glass, s * 0.411, 1.035, -1.81 + i * 0.17, 0.018, 0.062, 0.04);
    for (const z of [-1.97, 2.34])
      box(body, 0xb5c1d0, s * 0.407, 0.957, z, 0.012, 0.33, 0.13);
    // Curved panes sit just above the nose profile.
    const glassPoints = [];
    for (let a = 0; a < 8; a++) {
      const t = a / 7,
        angle = 0.08 + t * 1.14;
      const upper = 2.885 - 0.28 * t * t,
        lower = upper + 0.161;
      for (const z of [upper, lower]) {
        const f = (z - 2.77) / 0.27;
        const w = 0.356 - 0.071 * f + 0.011,
          h = 0.34 - 0.112 * f + 0.011;
        glassPoints.push(
          s * w * Math.sin(angle),
          0.898 - 0.058 * f + h * Math.cos(angle),
          z,
        );
      }
    }
    const pane = new T.BufferGeometry();
    pane.setAttribute("position", new T.Float32BufferAttribute(glassPoints, 3));
    const indices = [];
    for (let k = 0; k < 14; k += 2)
      indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
    pane.setIndex(indices);
    mesh(
      body,
      pane,
      new T.MeshBasicMaterial({ color: glass, side: T.DoubleSide }),
      0,
      0,
      0,
    );
    tube(body, 0x566373, s * 0.58, 0.42, -0.33, 0.042, 0.56);
  }
  const tail = new T.Shape(
    [
      [-3.35, 1.19],
      [-3.57, 2.48],
      [-3.15, 2.48],
      [-2.1, 1.26],
    ].map(([z, y]) => new T.Vector2(-z, y)),
  );
  mesh(
    body,
    new T.ExtrudeGeometry(tail, { depth: 0.087, bevelEnabled: false }),
    blue,
    -0.044,
    0,
    0,
  ).rotation.y = Math.PI / 2;
  tube(body, 0x5e6676, 0, 0.37, 2.23, 0.04, 0.47);
  wheels(body, 0.58, 0.17, -0.33, 0.17);
  wheels(body, 0.078, 0.134, 2.23, 0.134);
  return body;
}
function apron(scene) {
  const floor = group(scene);
  box(floor, 0xb3bbcc, 0, -0.17, 0, 10.6, 0.33, 9);
  for (let i = -4; i <= 4; i++) {
    box(floor, 0x929eaf, i, 0.002, 0, 0.012, 0.006, 8.98);
    box(floor, 0x929eaf, 0, 0.002, i, 10.5, 0.006, 0.012);
  }
  for (const x of [-2.9, 0.45, 4.2])
    box(floor, 0xffc12e, x, 0.012, 0, 0.055, 0.01, 8.98);
  for (const z of [1.8, 2.32, 2.84])
    box(floor, 0xffc12e, 0.45, 0.019, z, 1.34, 0.01, 0.063);
  const building = group(floor, -4.32, 0, -0.38);
  box(building, 0x88a9be, 0, 1.02, 0, 1.85, 2.02, 7.44);
  for (const y of [0.12, 1.05, 2.1])
    box(building, 0xe4e8eb, 0, y, 0, 2.04, 0.17, 7.64);
  for (let i = -8; i <= 8; i++)
    box(building, 0x48566a, 0.94, 1, i * 0.45, 0.055, 2, 0.044);
  for (const z of [-2, 0.1, 2.3]) {
    box(building, 0xc0c7ca, 0, 2.32, z, 0.91, 0.26, 1.2);
    for (let k = -2; k <= 2; k++)
      box(building, 0x8e97a1, 0, 2.455, z + k * 0.17, 0.76, 0.012, 0.058);
  }
  for (const z of [-3.1, -1.34, 0.5, 2.45]) {
    for (const i of [0, 1, 2])
      box(building, 0xffdb94, 0.93, 0.6, z + i * 0.15, 0.03, 0.096, 0.083);
  }
  for (const [x, z] of [
    [2.54, 2.68],
    [2.98, 2.68],
    [-0.63, 3.42],
  ]) {
    box(floor, 0xffffff, x, 0.034, z, 0.22, 0.034, 0.22);
    tube(floor, 0xfb7123, x, 0.188, z, 0.098, 0.28, "y", 0.018);
    tube(floor, white, x, 0.202, z, 0.059, 0.046, "y", 0.048);
  }
  const bridge = group(floor, -2.29, 1.11, 2.52);
  box(bridge, 0x7595ad, 0, 0, 0, 2.2, 0.53, 0.74);
  for (const h of [-0.3, 0.3])
    box(bridge, 0xe6e9ec, 0, h, 0, 2.26, 0.084, 0.78);
  for (let j = 0; j < 7; j++)
    box(
      bridge,
      0x526074,
      j * 0.32 - 0.99,
      0,
      0.37,
      0.036,
      0.59,
      0.041,
    ).rotation.z = j % 2 ? 0.43 : -0.43;
  box(bridge, 0x697287, 1.1, 0, 0, 0.32, 0.72, 0.83);
  tube(bridge, 0x758199, 0.89, -0.72, 0, 0.085, 0.8);
  const units = [];
  for (const [x, z] of [
    [-1.95, -3.34],
    [3.93, -3.21],
    [-2.12, 3.83],
  ]) {
    tube(floor, 0x748193, x, 1.14, z, 0.045, 2.28);
    tube(floor, 0x586579, x, 0.15, z, 0.12, 0.3);
    const head = group(floor, x, 2.27, z);
    head.rotation.y = Math.atan2(-x, -z);
    box(head, white, 0, 0, 0, 0.28, 0.22, 0.52);
    tube(head, glass, 0, 0, 0.275, 0.086, 0.04, "z");
    const led = oval(
      head,
      new T.MeshBasicMaterial({ color: blue }),
      0,
      -0.15,
      0,
      0.067,
      0.067,
      0.067,
    );
    const cone = mesh(
      head,
      new T.ConeGeometry(1.09, 3.46, 24, 1, true),
      new T.MeshBasicMaterial({
        color: 0x669aff,
        transparent: true,
        opacity: 0.2,
        side: T.DoubleSide,
        depthWrite: false,
      }),
      0,
      -1,
      1.64,
    );
    cone.rotation.x = -1;
    cone.visible = false;
    cone.castShadow = false;
    units.push({ head, led, cone });
  }
  const computer = group(floor, 3.86, 0.23, 1.51);
  box(computer, 0x536279, 0, 0, 0, 1, 0.43, 0.69);
  for (let i = 0; i < 8; i++)
    box(computer, 0xcad3dc, i * 0.115 - 0.4, 0.243, 0, 0.065, 0.09, 0.66);
  units.forEach((unit, i) => {
    unit.lamp = oval(
      computer,
      unit.led.material,
      -0.26 + i * 0.26,
      0,
      0.35,
      0.052,
      0.052,
      0.046,
    );
    const pos = unit.head.position;
    unit.path = new T.CatmullRomCurve3([
      computer.position,
      new T.Vector3(4.67, 0.16, 1.7),
      new T.Vector3(4.95, 0.16, pos.z),
      new T.Vector3(pos.x, 0.16, pos.z),
      pos.clone(),
    ]);
    unit.packet = oval(
      floor,
      new T.MeshBasicMaterial({ color: 0x284eff }),
      0,
      0,
      0,
      0.108,
      0.108,
      0.108,
    );
    unit.packet.visible = false;
  });
  return units;
}
export default function airport({
  scene,
  camera,
  canvas,
  ui,
  orbit,
  wake,
  say,
}) {
  const units = apron(scene),
    plane = jet(scene);
  const lift = document.createElement("input");
  lift.type = "range";
  lift.className = "lift";
  lift.min = 0;
  lift.max = 155;
  lift.value = 0;
  lift.setAttribute("aria-label", "Aircraft height");
  lift.title = "Aircraft height";
  lift.oninput = () => {
    move(plane.position.x, +lift.value / 100, plane.position.z);
    wake();
  };
  ui.append(lift);
  const taxi = button(ui, "Taxi plane", toggle, wake);
  const patch = button(
    ui,
    "Run update",
    () => {
      update = 0;
      say("Simulating an offline update");
    },
    wake,
  );
  let yaw, pitch, drag, update, travel, going, auto, view, hover;
  function reset() {
    yaw = 0.98;
    pitch = 0.38;
    plane.position.set(0.45, 0, -0.52);
    plane.rotation.set(0, 0, 0);
    travel = 0;
    update = -1;
    auto = false;
    going = true;
    hover = -1;
    taxi.textContent = "Taxi plane";
    patch.textContent = "Run update";
  }
  reset();
  function toggle() {
    if (auto) {
      auto = false;
      taxi.textContent = "Resume taxi";
      return;
    }
    auto = true;
    taxi.textContent = "Pause taxi";
    view = plane.position.clone();
    travel = 0;
    if (plane.position.z > 0.57) going = false;
    else if (plane.position.z < -0.57) going = true;
  }
  function position(p) {
    const v = pointer(p, camera).ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0), -drag.origin.y),
      new T.Vector3(),
    );
    return v;
  }
  function move(x, y, z) {
    auto = false;
    taxi.textContent = "Taxi plane";
    plane.position.set(
      clamp(x, -0.1, 1.16),
      clamp(y, 0, 1.55),
      clamp(z, -0.83, 1.01),
    );
  }
  let rest = 1,
    nextUpdate = 0.6;
  return {
    manualMotion: true,
    // Taxi out and back with a short stop at each end, and rerun the update.
    demo(dt) {
      if (!auto && (rest -= dt) <= 0) {
        toggle();
        rest = 1.6;
      }
      if ((update < 0 || update >= 3) && (nextUpdate -= dt) <= 0) {
        update = 0;
        nextUpdate = 5;
      }
    },
    reset,
    down(p) {
      const ray = pointer(p, camera);
      drag = {
        plane: ray.intersectObject(plane, true).length > 0,
        origin: plane.position.clone(),
        yaw,
        pitch,
      };
      drag.hit = position(p);
    },
    move(p, start) {
      if (!start) {
        const ray = pointer(p, camera);
        hover = units.findIndex(
          (u) => ray.ray.distanceToPoint(u.head.position) < 0.44,
        );
        canvas.style.cursor = hover >= 0 ? "crosshair" : "grab";
        return;
      }
      if (drag.plane) {
        const v = position(p).sub(drag.hit).add(drag.origin);
        move(v.x, v.y, v.z);
      } else {
        yaw = drag.yaw + (start.x - p.x) * 4;
        pitch = clamp(drag.pitch + (p.y - start.y) * 1.75, 0.28, 1.28);
      }
    },
    leave() {
      hover = -1;
    },
    key(k) {
      const { x, y, z } = plane.position;
      switch (k) {
        case "ArrowRight":
          move(x + 0.19, y, z);
          break;
        case "ArrowLeft":
          move(x - 0.19, y, z);
          break;
        case "ArrowUp":
          move(x, y, z - 0.19);
          break;
        case "ArrowDown":
          move(x, y, z + 0.19);
          break;
        case "w":
          move(x, y + 0.24, z);
          break;
        case "s":
          move(x, y - 0.24, z);
          break;
        case " ":
          toggle();
          break;
        default:
          return false;
      }
      return true;
    },
    tick(dt) {
      if (auto) {
        travel = Math.min(1, travel + dt / 2.9);
        const t = travel * travel * (3 - 2 * travel);
        plane.position.lerpVectors(
          view,
          new T.Vector3(0.45, 0, going ? 1 : -0.82),
          t,
        );
        if (travel === 1) {
          auto = false;
          going = !going;
          taxi.textContent = going ? "Taxi plane" : "Push back";
          say(going ? "Aircraft pushed back" : "Aircraft at stand");
        }
      }
      lift.value = Math.round(plane.position.y * 100);
      orbit(yaw, pitch, 1.08 + 0.39 * plane.position.y);
      camera.zoom = 0.865 / (1 + Math.max(0, pitch - 0.48) * 0.35);
      camera.updateProjectionMatrix();
      if (update >= 0 && update < 3) update = Math.min(3, update + dt);
      units.forEach(({ led, cone, path, packet }, i) => {
        const progress = clamp(update - i * 0.64);
        cone.visible = hover === i;
        led.material.color.set(
          progress === 1 ? 0x12d992 : update < 0 ? 0x2348eb : 0xffae12,
        );
        packet.visible = progress > 0 && progress < 1;
        if (packet.visible) packet.position.copy(path.getPointAt(progress));
      });
      if (update === 3) {
        patch.textContent = "Replay update";
        say("Simulated update complete");
        update = 4;
      } else if (update >= 0 && update < 3)
        patch.textContent = "Updating " + Math.floor((update * 100) / 3) + "%";
      return auto || (update >= 0 && update < 3);
    },
  };
}
