import { T, mesh, group, texture } from "./stage.js";
function slab(parent, w, h, d, r, color, x, y, z) {
  const path = new T.Shape(),
    a = w / 2 - r,
    b = h / 2 - r;
  path.absarc(a, b, r, 0, Math.PI / 2);
  path.absarc(-a, b, r, Math.PI / 2, Math.PI);
  path.absarc(-a, -b, r, Math.PI, 1.5 * Math.PI);
  path.absarc(a, -b, r, 1.5 * Math.PI, Math.PI * 2);
  const shape = new T.ExtrudeGeometry(path, {
    depth: d,
    bevelSegments: 3,
    bevelSize: 0.034,
    bevelThickness: 0.033,
    curveSegments: 6,
  });
  shape.translate(0, 0, -d / 2);
  return mesh(parent, shape, color, x, y, z);
}
function print(parent, w, h, x, y, z, paint) {
  const map = texture(600, Math.round((600 * h) / w), paint);
  return mesh(
    parent,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true }),
    x,
    y,
    z,
  );
}
export default function recall({ scene, ui, canvas, orbit, say, wake }) {
  orbit(0.16, 0.62, 1.1);
  canvas.style.cursor = "pointer";
  const book = group(scene, 0, 0.04, 0.94);
  book.rotation.x = -Math.PI / 2;
  slab(book, 7.36, 2.2, 0.26, 0.23, "#edeaff", 0, 0, 0);
  const days = [];
  for (let i = 0; i < 7; i++) {
    const x = i - 3,
      day = group(book, x, -0.21, 0.26);
    const tile = slab(day, 0.84, 0.9, 0.13, 0.11, "#ffffff", 0, 0, 0);
    const text = print(day, 0.68, 0.58, 0, 0, 0.11, (c) => {
      c.fillStyle = "#ffffff";
      c.font = "bold 240px Arial";
      c.textAlign = "center";
      c.fillText(i + 1, 300, 340);
    });
    const ring = mesh(
      book,
      new T.TorusGeometry(0.181, 0.059, 10, 24),
      "#9991ce",
      x,
      1,
      0.14,
    );
    ring.rotation.y = Math.PI / 2;
    days.push({ day, tile, text });
  }
  const trail = group(book);
  const dotShape = new T.SphereGeometry(0.044, 8, 6);
  const ink = new T.MeshBasicMaterial({ color: "#643bed" });
  for (let i = 0; i < 17; i++) mesh(trail, dotShape, ink, 0, 0, 0);
  const deck = group(scene, 0, 2.17, -0.55);
  deck.rotation.x = -0.26;
  for (const i of [-1, 1])
    slab(
      deck,
      4.2,
      2.28,
      0.075,
      0.16,
      i === 1 ? "#5231bc" : "#9985fb",
      i * 0.36,
      0.02,
      i * 0.1 - 0.3,
    ).rotation.z = i * 0.14;
  const card = group(deck, 0, 0, 0.15);
  slab(card, 4.22, 2.31, 0.07, 0.15, "#ffffff", 0, 0, 0);
  for (const back of [false, true]) {
    const panel = print(card, 3.96, 2.06, 0, 0, back ? -0.075 : 0.075, (c) => {
      c.fillStyle = "#5340c3";
      c.font = "bold 25px monospace";
      c.fillText(back ? "ANSWER   /   04" : "SIGNALS   /   04", 18, 42);
      if (back) {
        c.fillStyle = "#33245e";
        c.font = "bold 58px Arial";
        c.fillText("Sine wave", 18, 160);
        c.font = "36px Arial";
        c.fillText("y = sin(x)", 18, 223);
      } else {
        c.strokeStyle = "#c7bff3";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(20, 154);
        c.lineTo(580, 154);
        c.stroke();
        c.strokeStyle = "#5335d7";
        c.lineWidth = 9;
        c.beginPath();
        for (let i = 0; i <= 560; i++)
          c.lineTo(i + 20, 154 - 75 * Math.sin((i * Math.PI) / 140));
        c.stroke();
      }
      ["#fa836a", "#f7be43", "#56be98"].forEach((color, i) => {
        c.fillStyle = color;
        c.beginPath();
        c.arc(30 + i * 33, 277, 11, 0, 7);
        c.fill();
      });
    });
    if (back) panel.rotation.y = Math.PI;
  }
  const ratings = document.createElement("div"),
    hint = ui.querySelector(".hint");
  ratings.className = "ratings";
  ratings.hidden = true;
  ui.append(ratings);
  let open = false,
    locked = false,
    flip = 0,
    choice = -1,
    delay = 0;
  const options = [
    ["Hard", 1],
    ["Good", 3],
    ["Easy", 6],
  ];
  const buttons = options.map(([label, days]) => {
    const button = document.createElement("button");
    button.textContent = label + " +" + days + "d";
    button.onclick = () => rate(days);
    ratings.append(button);
    return button;
  });
  function rate(days) {
    locked = true;
    choice = days;
    buttons.forEach((b, i) =>
      b.setAttribute("aria-pressed", options[i][1] === days),
    );
    say("Example review on day " + (1 + days));
    wake();
  }
  function show(value) {
    clearTimeout(delay);
    open = value;
    ratings.hidden = !value;
    hint.hidden = value;
    say(
      value ? "Sine wave. Choose a sample review interval." : "Flashcard front",
    );
    if (!value) {
      choice = -1;
      locked = false;
      buttons.forEach((b) => b.removeAttribute("aria-pressed"));
    }
  }
  ui.onpointerenter = () => clearTimeout(delay);
  ui.onpointerleave = () => {
    if (!locked && !ui.contains(document.activeElement)) {
      delay = setTimeout(() => {
        show(false);
        wake();
      }, 230);
    }
  };
  function toggle() {
    if (locked) show(false);
    else {
      show(true);
      locked = true;
    }
  }
  let demoKey = -1;
  return {
    // Flip, rate, flip back: one review every seven seconds.
    demo(dt, t) {
      const round = Math.floor(t / 7),
        s = t % 7;
      const step = s < 1.4 ? 0 : s < 2.8 ? 1 : s < 5.8 ? 2 : 3;
      if (round * 4 + step === demoKey) return;
      demoKey = round * 4 + step;
      // Open the card first: the visitor may have closed it mid-loop.
      if (step === 1 || step === 2) {
        if (!open) show(true);
        if (step === 2) rate(options[round % 3][1]);
      } else if (open) show(false);
    },
    move(p, start) {
      if (!start && !open) show(true);
    },
    tap: toggle,
    reset: () => show(false),
    key(k) {
      if (k === "Enter" || k === " ") toggle();
      else if (["1", "2", "3"].includes(k)) {
        show(true);
        rate(options[+k - 1][1]);
      } else return false;
      return true;
    },
    tick(dt, instant) {
      const f = instant ? 1 : 1 - Math.exp(-11 * dt);
      flip += (Number(open) - flip) * f;
      card.rotation.y = Math.PI * flip;
      card.position.z = 0.15 + Math.sin(Math.PI * flip) * 2.18;
      trail.visible = choice > 0;
      if (choice > 0)
        trail.children.forEach((dot, i) => {
          const t = (i + 1) / 18;
          dot.position.set(
            -3 + t * choice,
            0.19 + 0.27 * Math.sin(t * Math.PI),
            0.7 + 0.58 * Math.sin(t * Math.PI),
          );
          dot.visible = choice > 1 || i % 3 === 0;
        });
      let more = Math.abs(Number(open) - flip) > 0.001;
      days.forEach(({ day, tile, text }, i) => {
        const selected = i === choice || i === 0;
        const target = selected ? 0.53 : 0.26;
        day.position.z += (target - day.position.z) * f;
        if (Math.abs(target - day.position.z) > 0.002) more = true;
        tile.material.color.set(selected ? "#7850e7" : "#ffffff");
        text.material.color.set(selected ? "#ffffff" : "#443361");
      });
      return more;
    },
  };
}
