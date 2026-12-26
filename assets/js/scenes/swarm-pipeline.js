// One device's patch as a staircase. A device check guards the first step
// that causes downtime, and two steps wait for a typed "yes".
import { T, box, mesh, group, texture } from "./stage.js";
import { STATUS, tag, decal, actions, ease } from "./swarm-kit.js";

const STEPS = [
  ["Device state", "read-only"],
  ["Refresh lists", "pass 1"],
  ["Resolve", "internet"],
  ["Pre-stage", "day before"],
  ["Device check", "safety gate"],
  ["Compose down", "asks yes"],
  ["Upgrade", "offline"],
  ["Reboot", "asks yes"],
  ["Compose up", "app back"],
  ["Checks", "and report"],
];
const CHECK = 4,
  CONFIRM = [5, 7],
  GAP = 0.95,
  W = 0.84;
const height = (i) => 0.3 + i * 0.15;
const xOf = (i) => (i - (STEPS.length - 1) / 2) * GAP;

export default function pipeline({ scene, camera, canvas, orbit, say, wake, ui }) {
  canvas.style.cursor = "grab";
  const blocks = STEPS.map(([title, sub], i) => {
    const h = height(i);
    const b = box(scene, "#ffffff", xOf(i), h / 2 - 0.2, 0, W, h, 1.4);
    b.material = b.material.clone();
    decal(
      scene,
      (c) => {
        c.fillStyle = "#2348eb";
        c.font = "bold 300px Arial";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(i + 1, 256, 300);
      },
      0.55,
      0.6,
      xOf(i),
      h - 0.195,
      0.25,
    ).material.opacity = 0.9;
    const label = tag(scene, [title, sub], xOf(i), h + 0.28, -0.35, {
      w: 0.94,
      h: 0.5,
    });
    return { b, label, title, sub, state: "idle" };
  });

  // Barrier between the device check and the first downtime step.
  const bx = (xOf(CHECK) + xOf(CHECK + 1)) / 2,
    by = height(CHECK + 1) - 0.2;
  for (const z of [-0.66, 0.66]) box(scene, "#3b3f4f", bx, by / 2 + 0.25, z, 0.07, by + 0.5, 0.07);
  const arm = group(scene, bx, by + 0.42, -0.66);
  const stripes = texture(256, 32, (c) => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? "#ffffff" : "#dc3c3d";
      c.fillRect(i * 32, 0, 32, 32);
    }
  });
  mesh(
    arm,
    new T.BoxGeometry(0.06, 0.08, 1.32),
    new T.MeshStandardMaterial({ map: stripes }),
    0,
    0,
    0.66,
  );

  const token = mesh(
    scene,
    new T.CapsuleGeometry(0.13, 0.16, 6, 14),
    "#2348eb",
    xOf(0),
    height(0) - 0.2 + 0.28,
    0.35,
  );
  const bubble = tag(scene, "type yes + ENTER", 0, 0, 0.35, {
    w: 1.5,
    h: 0.32,
    bg: "#15171c",
    fg: "#ffffff",
  });
  bubble.visible = false;

  let phase = "idle", // idle | work | hop | confirm | stopped | done
    k = 0,
    t = 0,
    missing = false,
    armAngle = 0,
    yaw = -0.28,
    base = yaw;

  const btn = actions(
    ui,
    [
      ["run", "▶ Run the patch", () => run()],
      ["missing", "Leave one package out of the bundle", () => setMissing(!missing)],
      ["yes", "yes ⏎", () => confirm()],
    ],
    wake,
  );
  btn.yes.hidden = true;

  function setState(i, s) {
    blocks[i].state = s;
  }
  function clear() {
    phase = "idle";
    k = 0;
    t = 0;
    blocks.forEach((b, i) => setState(i, "idle"));
    btn.yes.hidden = true;
    btn.run.textContent = "▶ Run the patch";
  }
  function setMissing(on) {
    missing = on;
    btn.missing.setAttribute("aria-pressed", on);
    clear();
    say(on ? "The bundle is now missing one package." : "The bundle is complete.");
  }
  function run() {
    clear();
    phase = "work";
    setState(0, "running");
    btn.run.textContent = "↻ Run again";
    say("Step 1: reading the device's state.");
  }
  function confirm() {
    if (phase !== "confirm") return;
    btn.yes.hidden = true;
    phase = "work";
    t = 0;
    setState(k, "running");
    say(`${blocks[k].title}: confirmed.`);
  }
  function advance(dt) {
    if (phase === "work") {
      t += dt / 0.7;
      if (t < 1) return;
      if (k === CHECK && missing) {
        setState(k, "failed");
        phase = "stopped";
        say(
          "Device check failed: one package is missing from the bundle. The run stopped before any downtime.",
        );
        return;
      }
      setState(k, "done");
      if (k === STEPS.length - 1) {
        phase = "done";
        say("Patch finished. Checks recorded and the report is ready.");
        return;
      }
      phase = "hop";
      t = 0;
    } else if (phase === "hop") {
      t += dt / 0.45;
      if (t < 1) return;
      k++;
      t = 0;
      if (CONFIRM.includes(k)) {
        phase = "confirm";
        setState(k, "running");
        btn.yes.hidden = false;
        say(`${blocks[k].title} waits for you: type yes and press Enter.`);
      } else {
        phase = "work";
        setState(k, "running");
        say(`Step ${k + 1}: ${blocks[k].title}.`);
      }
    }
  }

  let wait = 1.3,
    rest = 2.6;
  return {
    // Run the patch, answer each prompt, then try again with the other bundle.
    demo(dt) {
      if (phase === "idle") run();
      else if (phase === "confirm" && (wait -= dt) <= 0) {
        wait = 1.3;
        confirm();
      } else if ((phase === "done" || phase === "stopped") && (rest -= dt) <= 0) {
        rest = 2.6;
        setMissing(!missing);
        run();
      }
    },
    down: () => (base = yaw),
    move(p, start) {
      if (start) yaw = Math.max(-1.1, Math.min(1.1, base + (p.x - start.x) * 3));
    },
    key(key) {
      if (key === "Enter" || key === " ") phase === "confirm" ? confirm() : run();
      else if (key === "y" || key === "Y") confirm();
      else if (key === "m" || key === "M") setMissing(!missing);
      else if (key === "a" || key === "d") yaw += key === "a" ? -0.2 : 0.2;
      else return false;
      return true;
    },
    reset() {
      setMissing(false);
      yaw = -0.28;
      say("Patch staircase");
    },
    tick(dt, instant) {
      if (instant)
        for (let n = 0; n < 60 && /work|hop/.test(phase); n++) advance(10);
      else advance(dt);
      orbit(yaw, 0.5, 0.7);
      // Token: sit on the current step, arc to the next one.
      const top = (i) => height(i) - 0.2 + 0.28;
      if (phase === "hop" && !instant) {
        const s = t * t * (3 - 2 * t);
        token.position.x = xOf(k) + (xOf(k + 1) - xOf(k)) * s;
        token.position.y = top(k) + (top(k + 1) - top(k)) * s + Math.sin(Math.PI * t) * 0.45;
      } else {
        const i = phase === "hop" ? k + 1 : k;
        token.position.set(xOf(i), top(i), 0.35);
      }
      token.material.color.set(phase === "stopped" ? STATUS.failed.color : "#2348eb");
      const open = blocks[CHECK].state === "done" ? -1.35 : 0;
      armAngle += (open - armAngle) * ease(dt, instant, 6);
      arm.rotation.x = armAngle;
      blocks.forEach(({ b, label, title, sub, state }, i) => {
        const colour = {
          idle: "#ffffff",
          running: STATUS.running.color,
          done: "#cfd9ff",
          failed: STATUS.failed.color,
        }[state];
        b.material.color.set(colour);
        const second =
          state === "done"
            ? "✓ done"
            : state === "failed"
              ? "✕ 1 package missing"
              : state === "running"
                ? "◐ " + (phase === "confirm" ? "waiting for yes" : "running")
                : sub;
        label.set(
          [title, second],
          state === "failed" ? STATUS.failed.color : "#ffffff",
          state === "failed" ? "#ffffff" : "#15171c",
        );
        label.face(camera);
      });
      bubble.visible = phase === "confirm";
      if (bubble.visible) {
        bubble.position.set(xOf(k), height(k) + 0.45, 0.95);
        bubble.face(camera);
      }
      const settling = Math.abs(open - armAngle) > 0.003;
      return /work|hop/.test(phase) || settling;
    },
  };
}
