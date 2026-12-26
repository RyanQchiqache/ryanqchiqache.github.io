import { T, box, mesh, group, texture, clamp } from "./stage.js";
// Paint both layers from the same seed so every pixel has a matching class.
function landscape(mask) {
  let seed = 134;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return texture(1024, 1024, (c) => {
    c.fillStyle = mask ? "#86ce57" : "#567135";
    c.fillRect(0, 0, 1024, 1024);
    c.save();
    c.translate(512, 512);
    c.rotate(-0.27);
    const fields = [
      "#9ca345",
      "#a1b65c",
      "#cdb65e",
      "#79a144",
      "#607b34",
      "#dbbd71",
      "#8d9f4d",
      "#bfb055",
    ];
    for (let x = -750; x < 750; x += 190)
      for (let y = -750; y < 750; y += 148) {
        const f = Math.floor(rand() * fields.length);
        c.fillStyle = mask ? (f % 2 ? "#b9de51" : "#95cd5c") : fields[f];
        c.fillRect(x, y, 186, 145);
        if (!mask) {
          c.fillStyle = "#372d1619";
          for (let i = 1; i < 145; i += 5) c.fillRect(x, y + i, 186, 2);
        }
      }
    c.restore();
    function line(path, color, size) {
      c.strokeStyle = color;
      c.lineWidth = size;
      c.stroke(new Path2D(path));
    }
    const river = "M270 -20 C80 280 840 190 535 560 S520 870 770 1050";
    line(river, mask ? "#129d63" : "#395625", 144);
    line(river, mask ? "#2249f4" : "#3e7778", 90);
    line(river, mask ? "#2249f4" : "#35676b", 62);
    for (let i = 0; i < 10000; i++) {
      const x = rand() * 1024,
        y = rand() * 1024;
      if (
        Math.sin(x * 0.019) + Math.sin(y * 0.025) + Math.cos((x + y) * 0.017) <
        1.36
      )
        continue;
      if (c.isPointInStroke(new Path2D(river), x, y)) continue;
      const r = rand() * 7 + 3;
      c.fillStyle = mask ? "#129d63" : "#203d22";
      c.beginPath();
      c.arc(x + 3, y + 3, r, 0, 7);
      c.fill();
      c.fillStyle = mask
        ? "#129d63"
        : ["#4f722b", "#719243", "#486326", "#618334"][i % 4];
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    }
    const road = "M-10 874 L1034 408 M650 -10 L960 1034 M170 1030 L70 -5";
    line(road, mask ? "#fffbd7" : "#6d674b", 24);
    line(road, mask ? "#fffbd7" : "#e2d9bf", 15);
    for (const [x, y] of [
      [122, 490],
      [190, 735],
      [828, 620],
      [728, 170],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(-0.37);
      for (let j = 0; j < 20; j++) {
        const u = (j % 4) * 36 - 65 + rand() * 12,
          v = Math.floor(j / 4) * 34 - 60 + rand() * 9;
        c.fillStyle = mask ? "#fc816c" : "#473f32";
        c.fillRect(u, v, 26, 20);
        if (!mask) {
          c.fillStyle = j % 3 ? "#d8814e" : "#f1e8d2";
          c.fillRect(u - 4, v - 4, 26, 19);
          c.fillStyle = "#ffffff44";
          c.fillRect(u - 4, v - 4, 26, 9);
        }
      }
      c.restore();
    }
    if (!mask) {
      const pic = c.getImageData(0, 0, 1024, 1024);
      for (let i = 0; i < pic.data.length; i += 4) {
        const n = (rand() - 0.5) * 36;
        for (let j = 0; j < 3; j++) pic.data[i + j] += n;
      }
      c.putImageData(pic, 0, 0);
    }
  });
}
// Tiles the demo lifts in turn, chosen to spread across the map.
const TOUR = [14, 21, 9, 28, 16, 7, 26, 33, 3, 19, 11, 30];
export default function aerial({ scene, camera, canvas, orbit, say }) {
  const tiles = [],
    ray = new T.Raycaster(),
    maps = [landscape(false), landscape(true)];
  canvas.style.cursor = "grab";
  box(scene, "#263879", 0, -0.12, 0, 6.32, 0.16, 6.32);
  const side = new T.MeshStandardMaterial({ color: "#fffde8" });
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 6; i++) {
      const tile = group(scene, (i - 2.5) * 1.05, 0, (j - 2.5) * 1.05);
      box(tile, side, 0, 0.085, 0, 1.046, 0.23, 1.046);
      const plane = new T.PlaneGeometry(1.026, 1.026);
      const uv = plane.attributes.uv;
      for (let k = 0; k < 4; k++)
        uv.setXY(k, (i + uv.getX(k)) / 6, (5 - j + uv.getY(k)) / 6);
      const face = mesh(
        tile,
        plane,
        new T.MeshBasicMaterial({ map: maps[0] }),
        0,
        0.202,
        0,
      );
      face.rotation.x = -Math.PI / 2;
      tiles.push({ tile, face });
    }
  let yaw = 0.56,
    base = yaw,
    selected = -1,
    pinned = false,
    focus = 14;
  const pick = (p) => {
    ray.setFromCamera({ x: p.x * 2 - 1, y: 1 - p.y * 2 }, camera);
    // Intersect the resting plane so a rising tile never loses its own hover.
    const v = ray.ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0), -0.2),
      new T.Vector3(),
    );
    return v && Math.max(Math.abs(v.x), Math.abs(v.z)) < 3.15
      ? Math.floor(v.x / 1.05 + 3) + 6 * Math.floor(v.z / 1.05 + 3)
      : -1;
  };
  function toggle(i) {
    pinned = i >= 0 && !(pinned && i === selected);
    selected = pinned ? i : -1;
    say(pinned ? "Showing example mask for tile " + (i + 1) : "Aerial view");
  }
  return {
    demo(dt, t) {
      pinned = false;
      selected = t % 2.4 < 1.6 ? TOUR[Math.floor(t / 2.4) % TOUR.length] : -1;
    },
    down: () => {
      base = yaw;
    },
    move(p, start) {
      if (start) {
        yaw = base + (p.x - start.x) * 3.2;
      } else if (!pinned) selected = pick(p);
    },
    leave() {
      if (!pinned) selected = -1;
    },
    tap: (p) => toggle(pick(p)),
    key(k) {
      if (k === "a" || k === "d") yaw += k === "a" ? -0.2 : 0.2;
      else if (k === "Enter" || k === " ") toggle(focus);
      else if (k.startsWith("Arrow")) {
        focus = clamp(
          focus +
            { ArrowUp: -6, ArrowDown: 6, ArrowLeft: -1, ArrowRight: 1 }[k],
          0,
          35,
        );
        pinned = false;
        selected = focus;
        say("Tile " + (focus + 1));
      } else return false;
      return true;
    },
    reset() {
      yaw = 0.56;
      selected = -1;
      pinned = false;
      focus = 14;
    },
    tick(dt, instant) {
      orbit(yaw, 0.63, 0.24);
      let moving = false;
      tiles.forEach(({ tile, face }, i) => {
        const dest = i === selected ? 0.92 : 0;
        tile.position.y +=
          (dest - tile.position.y) * (instant ? 1 : 1 - Math.exp(-15 * dt));
        if (Math.abs(dest - tile.position.y) > 0.002) moving = true;
        face.material.map = maps[+(tile.position.y > 0.22)];
      });
      return moving;
    },
  };
}
