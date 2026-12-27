// An example fleet of four sites around a control node, patched in three waves.
// One site goes first. A failed check holds every later wave.
import { T, box, mesh, group, clamp } from "./stage.js";
import { STATUS, tag, actions, picker, ease } from "./swarm-kit.js";

const WAVES = [[0], [1], [2, 3]];
const NAMES = "ABCD";
// Each device starts and ends at a fraction of the site's chain.
const CHAIN = [
  ["edge", 0, 0.5],
  ["device", 0.5, 1],
];
const SPEED = 1 / 2.8;

export default function fleet({ scene, camera, canvas, orbit, say, wake, ui }) {
  canvas.style.cursor = "grab";
  const pick = picker(camera);
  const board = ui.closest("figure")?.querySelector("[data-board]");
  // The fleet needs about 7.5 units of height, as in the article's 4:3 frame. In a
  // wider homepage card, zoom out instead, with room for the buttons at the bottom.
  const card = !!ui.querySelector(".actions");
  function frame() {
    const bar = card ? 48 / Math.max(canvas.clientHeight, 160) : 0,
      zoom = Math.min(1, ((camera.top - camera.bottom) * (1 - bar)) / 7.5);
    if (camera.zoom !== zoom || (card && camera.view?.offsetY !== bar / 2)) {
      camera.zoom = zoom;
      // Shift the picture up by half the button bar so the sites clear the buttons.
      if (card) camera.setViewOffset(1, 1, 0, bar / 2, 1, 1);
      camera.updateProjectionMatrix();
    }
  }

  // Control node in the middle.
  const hub = group(scene);
  box(hub, "#1b2140", 0, 0.42, 0, 0.95, 0.84, 0.7);
  for (let i = 0; i < 4; i++)
    box(hub, "#3d4c9a", 0, 0.16 + i * 0.18, 0.355, 0.75, 0.06, 0.01);
  const hubLed = mesh(
    hub,
    new T.SphereGeometry(0.05, 10, 8),
    new T.MeshBasicMaterial({ color: "#4ade80" }),
    0.32,
    0.76,
    0.36,
  );
  const hubTag = tag(scene, "control node", 0, 1.35, 0, { w: 1.7, h: 0.34 });

  const hex = new T.CylinderGeometry(1.0, 1.04, 0.16, 6);
  const led = new T.SphereGeometry(0.055, 10, 8);
  const cone = new T.ConeGeometry(0.1, 0.24, 14);
  const packetShape = new T.SphereGeometry(0.075, 12, 10);
  const sites = [];
  const R = 3.3;
  for (let i = 0; i < NAMES.length; i++) {
    const a = ((i + 0.5) / NAMES.length) * Math.PI * 2;
    const x = Math.sin(a) * R,
      z = Math.cos(a) * R;
    const g = group(scene, x, 0, z);
    const body = group(g);
    body.rotation.y = a + Math.PI;
    mesh(body, hex, "#ffffff", 0, 0, 0);
    const ring = mesh(
      g,
      new T.TorusGeometry(1.1, 0.04, 8, 48),
      new T.MeshBasicMaterial({ color: STATUS.pending.color }),
      0,
      -0.02,
      0,
    );
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = false;
    const lights = { edge: [], device: [] };
    const lamp = () => new T.MeshBasicMaterial({ color: STATUS.pending.color });
    // Edge node with a status light.
    box(body, "#23283d", 0, 0.25, 0.2, 0.62, 0.3, 0.44);
    lights.edge.push(mesh(body, led, lamp(), 0.2, 0.3, 0.43));
    // Three small connected devices, kept generic on purpose.
    for (const [dx, dz] of [
      [-0.55, 0.3],
      [-0.2, -0.5],
      [0.55, -0.35],
    ]) {
      box(body, "#e9ebf0", dx, 0.19, dz, 0.28, 0.2, 0.28);
      lights.device.push(mesh(body, led, lamp(), dx, 0.32, dz));
    }
    // Link from the control node.
    const len = R - 1.55;
    const link = box(
      scene,
      "#9aa6d8",
      Math.sin(a) * (0.55 + len / 2),
      -0.04,
      Math.cos(a) * (0.55 + len / 2),
      0.05,
      0.04,
      len,
    );
    link.rotation.y = a;
    link.castShadow = false;
    const packet = mesh(
      scene,
      packetShape,
      new T.MeshBasicMaterial({ color: "#2348eb" }),
      0,
      0.12,
      0,
    );
    packet.visible = false;
    const wave = WAVES.findIndex((w) => w.includes(i));
    const label = tag(g, [`Site ${NAMES[i]}`, `wave ${wave + 1}`], 0, 1.6, 0, {
      w: 1.45,
      h: 0.6,
    });
    sites.push({
      g,
      a,
      ring,
      lights,
      packet,
      label,
      wave,
      status: "pending",
      t: 0,
      lift: 0,
    });
  }

  let phase = "idle", // idle | running | pause | held | done
    wave = -1,
    pause = 0,
    fault = false,
    selected = -1,
    hover = -1,
    focus = 0,
    yaw = 0.35,
    base = yaw,
    dirty = true;

  const btn = actions(
    ui,
    [
      ["start", "▶ Start patch", () => start()],
      ["fault", "Make site A fail a check", () => setFault(!fault)],
    ],
    wake,
  );

  function setFault(on) {
    fault = on;
    btn.fault.setAttribute("aria-pressed", on);
    say(
      on
        ? "Site A will fail its function test after the patch."
        : "All checks will pass.",
    );
    if (phase !== "idle") clear();
  }
  function clear() {
    phase = "idle";
    wave = -1;
    sites.forEach((s) => {
      s.status = "pending";
      s.t = 0;
    });
    btn.start.textContent = "▶ Start patch";
    dirty = true;
  }
  function open(w) {
    wave = w;
    WAVES[w].forEach((i, k) => {
      sites[i].status = "running";
      sites[i].t = -0.18 * k;
    });
    if (w > 0) sites.forEach((s) => s.wave > w && (s.status = "pending"));
    dirty = true;
  }
  function start() {
    clear();
    phase = "running";
    WAVES.slice(1).flat().forEach((i) => (sites[i].status = "held"));
    open(0);
    btn.start.textContent = "↻ Run again";
    say("Wave 1 started: site A goes first.");
  }
  function advance(dt) {
    if (phase === "pause") {
      pause -= dt;
      if (pause <= 0) {
        phase = "running";
        open(wave + 1);
        say(`Wave ${wave + 1} started.`);
      }
      return;
    }
    if (phase !== "running") return;
    let busy = false;
    for (const i of WAVES[wave]) {
      const s = sites[i];
      if (s.status !== "running") continue;
      s.t += dt * SPEED;
      if (s.t >= 1) {
        s.t = 1;
        s.status = fault && i === 0 ? "failed" : "done";
        dirty = true;
      } else busy = true;
    }
    if (busy) return;
    if (WAVES[wave].some((i) => sites[i].status === "failed")) {
      phase = "held";
      say("Site A failed its function test. Waves 2 and 3 are held.");
    } else if (wave === WAVES.length - 1) {
      phase = "done";
      say("All sites are patched and checked.");
    } else {
      phase = "pause";
      pause = 0.8;
    }
    dirty = true;
  }

  function colourFor(s, [, from, to]) {
    if (s.status === "done") return STATUS.done.color;
    if (s.status === "failed")
      return from === 0 ? STATUS.failed.color : STATUS.done.color;
    if (s.status !== "running" || s.t < from) return STATUS.pending.color;
    return s.t >= to ? STATUS.done.color : STATUS.running.color;
  }

  function renderBoard() {
    if (!board) return;
    const rows = sites
      .map((s, i) => {
        const st = STATUS[s.status];
        return `<li class="s-${s.status}${i === selected ? " is-selected" : ""}"><button type="button" data-i="${i}"><b>Site ${NAMES[i]}</b><span>wave ${s.wave + 1}</span><span class="st"><i aria-hidden="true">${st.icon}</i> ${st.word}</span></button></li>`;
      })
      .join("");
    const note = {
      idle: "Press Start patch. Wave 1 is one site; the next wave opens only when every site in the last one passed.",
      running: `Wave ${wave + 1} is running.`,
      pause: `Wave ${wave + 1} passed. Opening the next wave…`,
      held: "A check failed in wave 1, so waves 2 and 3 never start. Fix the site, then run again.",
      done: "Every wave passed.",
    }[phase];
    board.innerHTML = `<ol>${rows}</ol><p>${note}</p>`;
  }
  board?.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (b) {
      select(+b.dataset.i);
      wake();
    }
  });

  function select(i) {
    selected = selected === i ? -1 : i;
    dirty = true;
    if (selected >= 0) {
      const s = sites[i];
      say(`Site ${NAMES[i]}, wave ${s.wave + 1}: ${STATUS[s.status].word}`);
    }
  }
  const siteOf = (obj) => {
    while (obj && !sites.some((s) => s.g === obj)) obj = obj.parent;
    return sites.findIndex((s) => s.g === obj);
  };

  let rest = 2.6;
  return {
    // Patch on its own, alternating a clean round and one where site A fails.
    demo(dt) {
      if (phase === "idle") start();
      else if ((phase === "done" || phase === "held") && (rest -= dt) <= 0) {
        rest = 2.6;
        setFault(!fault);
        start();
      }
    },
    down: () => (base = yaw),
    move(p, startP) {
      if (startP) yaw = base + (p.x - startP.x) * 3.4;
      else
        hover = siteOf(
          pick(
            p,
            sites.map((s) => s.g),
          ),
        );
    },
    leave: () => (hover = -1),
    tap(p) {
      const i = siteOf(
        pick(
          p,
          sites.map((s) => s.g),
        ),
      );
      if (i >= 0) select(i);
    },
    key(k) {
      if (k === "Enter" || k === " ") start();
      else if (k === "f" || k === "F") setFault(!fault);
      else if (k === "a" || k === "d") yaw += k === "a" ? -0.2 : 0.2;
      else if (k === "ArrowLeft" || k === "ArrowRight") {
        focus = (focus + (k === "ArrowLeft" ? sites.length - 1 : 1)) % sites.length;
        selected = -1;
        select(focus);
      } else return false;
      return true;
    },
    reset() {
      clear();
      setFault(false);
      selected = hover = -1;
      yaw = 0.35;
      say("Fleet view");
    },
    tick(dt, instant) {
      if (instant)
        for (let n = 0; n < 40 && /running|pause/.test(phase); n++)
          advance(10);
      else advance(dt);
      orbit(yaw, 0.74, 0.35);
      frame();
      let moving = /running|pause/.test(phase);
      hubLed.material.color.set(
        phase === "running" && Math.sin(performance.now() / 120) > 0
          ? "#fbb315"
          : "#4ade80",
      );
      hubTag.face(camera);
      sites.forEach((s, i) => {
        const up = i === selected || i === hover ? 0.28 : 0;
        s.lift += (up - s.lift) * ease(dt, instant, 14);
        if (Math.abs(up - s.lift) > 0.002) moving = true;
        s.g.position.y = s.lift;
        for (const step of CHAIN)
          for (const m of s.lights[step[0]])
            m.material.color.set(colourFor(s, step));
        s.ring.material.color.set(
          STATUS[s.status === "running" ? "running" : s.status].color,
        );
        const travelling = s.status === "running" && s.t < 0.5 && s.t > 0;
        s.packet.visible = travelling;
        if (travelling) {
          const f = ((s.t * 4) % 1) * (R - 1.1) + 0.55;
          s.packet.position.set(Math.sin(s.a) * f, 0.1, Math.cos(s.a) * f);
        }
        const st = STATUS[s.status];
        s.label.set(
          [`Site ${NAMES[i]}`, `${st.icon} ${st.word}`],
          i === selected ? "#2348eb" : "#ffffff",
          i === selected ? "#ffffff" : "#15171c",
        );
        s.label.face(camera);
      });
      if (dirty) {
        renderBoard();
        dirty = false;
      }
      return moving;
    },
  };
}
