import { T, box, mesh, group, clamp } from "./stage.js";
import { oval, tube, shell, wheels, button } from "./models.js";
function vehicle(scene) {
  const car = group(scene),
    body = 0xf2f5ff,
    glass = 0x20304a,
    dark = 0x172034;
  shell(
    car,
    dark,
    [
      [-2, 0.4, 0, 0],
      [-1.95, 0.36, 0.83, 0.15],
      [1.88, 0.36, 0.83, 0.15],
      [2, 0.4, 0, 0],
    ],
    32,
    0.42,
  );
  shell(
    car,
    body,
    [
      [-2.08, 0.72, 0, 0],
      [-2.04, 0.7, 0.76, 0.35],
      [-1.9, 0.7, 0.91, 0.378],
      [-1.36, 0.71, 0.957, 0.4],
      [0.88, 0.68, 0.94, 0.33],
      [1.59, 0.66, 0.945, 0.32],
      [1.99, 0.64, 0.84, 0.285],
      [2.12, 0.62, 0.56, 0.236],
      [2.13, 0.62, 0, 0],
    ],
    48,
    0.4,
  );
  shell(
    car,
    glass,
    [
      [-1.88, 1, 0, 0],
      [-1.76, 1.04, 0.83, 0.07],
      [-1.38, 1.24, 0.785, 0.3],
      [-1.12, 1.28, 0.773, 0.32],
      [0.36, 1.26, 0.78, 0.319],
      [1.15, 0.99, 0.85, 0.042],
      [1.2, 0.98, 0, 0],
    ],
    48,
    0.35,
  );
  shell(
    car,
    body,
    [
      [-1.47, 1.5, 0, 0],
      [-1.34, 1.538, 0.65, 0.062],
      [-1.06, 1.567, 0.748, 0.073],
      [0.31, 1.566, 0.744, 0.072],
      [0.52, 1.532, 0.676, 0.056],
      [0.59, 1.52, 0, 0],
    ],
    32,
    0.42,
  );
  for (const s of [-1, 1]) {
    box(car, body, s * 0.796, 1.259, 0.746, 0.079, 0.935, 0.066).rotation.x =
      0.94;
    box(car, 0x101c32, s * 0.792, 1.26, -0.345, 0.056, 0.535, 0.087);
    box(car, body, s * 0.771, 1.289, -1.47, 0.085, 0.675, 0.132).rotation.x =
      0.52;
    oval(car, dark, s * 0.981, 1.088, 0.801, 0.147, 0.06, 0.113);
    oval(car, body, s * 0.981, 1.115, 0.801, 0.143, 0.05, 0.106);
    box(car, 0x40516c, s * 0.594, 1.619, -0.52, 0.05, 0.066, 1.48);
    for (const z of [0.02, -0.99])
      box(car, 0x8892a6, s * 0.944, 0.926, z, 0.028, 0.04, 0.18);
    for (const z of [1.32, -1.31]) {
      const arch = mesh(
        car,
        new T.TorusGeometry(0.426, 0.061, 10, 32, Math.PI),
        dark,
        s * 0.912,
        0.401,
        z,
      );
      arch.rotation.y = Math.PI / 2;
    }
    const lamp = oval(car, glass, s * 0.654, 0.803, 2, 0.268, 0.086, 0.076);
    lamp.rotation.y = s * 0.48;
    oval(
      car,
      new T.MeshBasicMaterial({ color: 0xd9fcff }),
      s * 0.652,
      0.826,
      2.053,
      0.23,
      0.033,
      0.053,
    ).rotation.y = s * 0.48;
    oval(car, 0xce2538, s * 0.687, 0.927, -2.015, 0.181, 0.085, 0.041);
  }
  box(car, dark, 0, 0.549, 2.12, 1.03, 0.187, 0.041);
  box(car, 0xe3e9f4, 0, 0.56, 2.15, 0.38, 0.093, 0.017);
  const tires = [
    ...wheels(car, 0.825, 0.38, 1.32, 0.38),
    ...wheels(car, 0.825, 0.38, -1.31, 0.38),
  ];
  for (const z of [-0.79, 0.02])
    box(car, dark, 0, 1.696, z, 1.41, 0.066, 0.094);
  box(car, body, 0, 1.75, -0.38, 1.23, 0.113, 1.036);
  const sensor = group(car, 0, 1.83, -0.38);
  tube(sensor, dark, 0, 0.025, 0, 0.293, 0.074);
  tube(sensor, 0x254de1, 0, 0.208, 0, 0.225, 0.31);
  tube(sensor, body, 0, 0.37, 0, 0.244, 0.065);
  box(
    sensor,
    new T.MeshBasicMaterial({ color: 0x58edff }),
    0,
    0.217,
    0.223,
    0.074,
    0.21,
    0.023,
  );
  return { car, tires, sensor };
}
function roadside(scene) {
  const road = group(scene);
  box(road, 0x4b5568, 0, -0.17, 0, 6, 0.34, 34);
  for (const s of [-1, 1]) {
    box(road, 0xe1e6e9, s * 2.849, 0.009, 0, 0.073, 0.014, 33);
    box(road, 0xbcc5cc, s * 3.65, -0.047, 0, 1.3, 0.28, 34);
    box(road, 0x83a96e, s * 5.61, -0.085, 0, 2.62, 0.36, 34);
  }
  const blocks = [];
  for (let i = 0; i < 6; i++) {
    const segment = group(road, 0, 0, i * 3.8 - 9.5);
    blocks.push(segment);
    box(segment, 0xf6f5e8, -1.89, 0.01, 0, 0.101, 0.016, 1.8);
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        box(
          segment,
          0x929caf,
          3.65 * s,
          0.097,
          j * 1.266 - 1.27,
          1.28,
          0.007,
          0.018,
        );
      const tree = group(segment, s * 4.68, 0.1, s * 0.61);
      tube(tree, 0x795b46, 0, 0.79, 0, 0.104, 1.58, "y", 0.058);
      const crown = new T.IcosahedronGeometry(0.68, 1);
      const leaf = new T.MeshStandardMaterial({
        color: i % 2 ? 0x719b48 : 0x558346,
        flatShading: true,
      });
      for (const [x, y, z] of [
        [0, 2, 0],
        [0.26, 1.61, 0.14],
        [-0.26, 1.68, -0.08],
      ])
        mesh(tree, crown, leaf, x, y, z);
      if (i % 2 === 0 && s === -1) {
        const bench = group(segment, -4, 0.12, 1.15);
        for (const z of [-0.58, 0.58])
          box(bench, 0x344050, 0, 0.22, z, 0.42, 0.45, 0.06);
        for (let n = 0; n < 3; n++)
          box(bench, 0xb17b50, -0.16 + n * 0.16, 0.47, 0, 0.141, 0.064, 1.55);
        box(bench, 0xa5734a, -0.25, 0.737, 0, 0.07, 0.29, 1.55);
      }
    }
  }
  return blocks;
}
function scanner(car) {
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const ring = group(car, 0, 0.027, -0.38);
    rings.push(ring);
    for (const [width, opacity] of [
      [0.09, 0.135],
      [0.012, 0.98],
    ]) {
      const mat = new T.MeshBasicMaterial({
        color: 0x356cff,
        transparent: true,
        opacity,
        depthWrite: false,
        side: T.DoubleSide,
      });
      const circle = mesh(
        ring,
        new T.RingGeometry(1 - width, 1, 120),
        mat,
        0,
        0,
        0,
      );
      circle.rotation.x = -Math.PI / 2;
      circle.castShadow = false;
      circle.userData.opacity = opacity;
    }
  }
  const rays = new T.BufferGeometry(),
    positions = [];
  for (let i = 0; i < 28; i++) {
    const a = i * 0.013;
    positions.push(
      0,
      2.04,
      -0.38,
      4.8 * Math.sin(a),
      0.04,
      4.8 * Math.cos(a) - 0.38,
    );
  }
  rays.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  const fan = new T.LineSegments(
    rays,
    new T.LineBasicMaterial({
      color: 0x2863ff,
      opacity: 0.22,
      transparent: true,
      depthWrite: false,
    }),
  );
  fan.position.z = -0.38;
  rays.translate(0, 0, 0.38);
  car.add(fan);
  return { rings, fan };
}
// Use a repeatable sample of the tree crowns and curbs for the scan returns.
function cloud(segment) {
  const pos = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 180; i++) {
      const h = i / 90 - 1,
        a = i * 2.4,
        r = Math.sqrt(1 - h * h);
      pos.push(
        s * 4.68 + 0.98 * r * Math.cos(a),
        1.96 + h * 0.88,
        s * 0.61 + 0.87 * r * Math.sin(a),
      );
      if (i % 3 === 0) pos.push(s * 3, 0.13, i * 0.021 - 1.88);
      if (i % 6 === 0)
        pos.push(
          s * 4.68 + 0.12 * Math.cos(a),
          i * 0.008 + 0.1,
          s * 0.61 + 0.12 * Math.sin(a),
        );
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  const points = new T.Points(
    geo,
    new T.PointsMaterial({
      color: 0x1658ff,
      size: 2.6,
      transparent: true,
      depthWrite: false,
    }),
  );
  segment.add(points);
  return points;
}
export default function lidar({ scene, ui, orbit, say, wake, camera }) {
  const { car, tires, sensor } = vehicle(scene),
    segments = roadside(scene),
    returns = segments.map(cloud),
    { rings, fan } = scanner(car);
  const runWhenVisible = new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio >= 0.35) {
        wake();
        runWhenVisible.disconnect();
      }
    },
    { threshold: 0.35 },
  );
  runWhenVisible.observe(ui);
  const play = button(ui, "Scan & drive", toggle, wake);
  const mode = button(
    ui,
    "Fusion",
    () => {
      fusion = (fusion + 1) % 3;
      showMode();
    },
    wake,
  );
  const modes = ["RGB", "LiDAR", "Fusion"];
  let phase,
    t,
    distance,
    yaw,
    pitch,
    baseY,
    baseP,
    fusion,
    paused,
    roadBase = 0,
    carZ = -0.6,
    rest = 1.4,
    started = false;
  function showMode() {
    mode.textContent = modes[fusion];
    mode.title = "Switch to " + modes[(fusion + 1) % 3];
    mode.setAttribute("aria-label", modes[fusion] + " view. " + mode.title);
    for (const block of segments)
      for (const obj of block.children)
        obj.visible = fusion !== 1 || obj.isPoints;
    segments[0].parent.children.forEach((child) => {
      if (child.isMesh) child.visible = fusion !== 1;
    });
    scene.background = fusion === 1 ? new T.Color(0x0d1832) : null;
    say(modes[fusion] + " view");
  }
  function reset() {
    t = 0;
    distance = 0;
    roadBase = 0;
    carZ = -0.6;
    phase = "ready";
    yaw = 0.82;
    pitch = 0.47;
    fusion = 2;
    paused = false;
    play.textContent = "Scan & drive";
    showMode();
  }
  function toggle() {
    started = true;
    if (phase === "ready" || phase === "done") {
      phase = "scan";
      // Keep the road where it is on a replay; the car glides back to its start.
      roadBase += distance;
      t = distance = 0;
      paused = false;
      if (fusion === 0) {
        fusion = 2;
        showMode();
      }
      say("Scanning the roadside");
    } else paused = !paused;
    play.textContent = paused ? "Resume" : "Pause";
  }
  reset();
  return {
    manualMotion: true,
    // Replay the scan and drive whenever it finishes.
    demo(dt) {
      if (phase === "ready") toggle();
      else if (phase === "done" && (rest -= dt) <= 0) {
        toggle();
        rest = 1.4;
      } else if (paused) {
        paused = false;
        play.textContent = "Pause";
      }
    },
    reset() {
      started = true;
      reset();
    },
    down() {
      baseY = yaw;
      baseP = pitch;
    },
    move(p, start) {
      if (start) {
        yaw = baseY + (start.x - p.x) * 4;
        pitch = clamp(baseP + (p.y - start.y) * 1.6, 0.27, 1.36);
      }
    },
    key(k) {
      if (k === " " || k === "Enter") toggle();
      else if (k === "ArrowLeft" || k === "ArrowRight")
        yaw += k === "ArrowLeft" ? -0.18 : 0.18;
      else if (k === "ArrowUp" || k === "ArrowDown")
        pitch = clamp(pitch + (k === "ArrowUp" ? 0.12 : -0.12), 0.27, 1.36);
      else return false;
      return true;
    },
    tick(dt, reduced) {
      if (
        !started &&
        !reduced &&
        ui.getBoundingClientRect().top < innerHeight - ui.clientHeight * 0.35 &&
        ui.getBoundingClientRect().bottom > ui.clientHeight * 0.35
      )
        toggle();
      const running = !paused && (phase === "scan" || phase === "drive");
      if (running) {
        t += dt;
        if (t >= 2.5 && phase === "scan") {
          phase = "drive";
          say("Driving with LiDAR active");
        }
        if (phase === "drive") {
          const v = clamp((t - 2.5) / 1.6) * clamp((12 - t) / 1.6) * 3.3;
          distance += dt * v;
          if (t >= 12) {
            phase = "done";
            play.textContent = "Replay scan";
            say("Drive complete");
          }
        }
      }
      const progress = clamp(distance / 5);
      const target = -0.6 + progress * 1.49;
      carZ = reduced ? target : carZ + (target - carZ) * (1 - Math.exp(-4 * dt));
      car.position.z = carZ;
      car.rotation.x = -0.012 * Math.sin(Math.PI * progress);
      for (const wheel of tires) wheel.rotation.x = distance / 0.38;
      const frame = phase === "ready" ? 1.87 : t;
      sensor.rotation.y = fan.rotation.y = frame * 4;
      fan.visible = fusion !== 0;
      rings.forEach((ring, i) => {
        const age = frame - i * 0.74,
          frac = (age % 2.22) / 2.22;
        ring.visible = fusion !== 0 && age >= 0;
        ring.scale.setScalar(0.24 + frac * 5.85);
        for (const band of ring.children)
          band.material.opacity = band.userData.opacity * clamp((1 - frac) * 5);
      });
      segments.forEach((seg, i) => {
        const road = (roadBase + distance) % 22.8;
        seg.position.z = ((i * 3.8 + 1.9 - road + 45.6) % 22.8) - 11.4;
        const points = returns[i];
        points.visible = fusion !== 0;
        points.material.opacity =
          fusion === 1
            ? 1
            : clamp((frame - 1.2) * 2) *
              clamp((5.5 - Math.abs(seg.position.z - car.position.z)) * 0.42);
      });
      orbit(yaw, pitch, 0.83);
      camera.zoom = 1.07;
      camera.updateProjectionMatrix();
      return (running && phase !== "done") || Math.abs(target - carZ) > 0.001;
    },
  };
}
