const canvas = document.querySelector(".starfield");
const context = canvas.getContext("2d", { alpha: true });

if (context) {
  const root = document.documentElement;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const colors = ["#eff4ff", "#9ebdff", "#ceacff"];
  const stars = Array.from({ length: 2400 }, () => ({
    x: (Math.random() - 0.5) * 2.8,
    y: (Math.random() - 0.5) * 2.8,
    z: (Math.random() - 0.5) * 2,
    size: 0.45 + Math.random() ** 3 * 1.65,
    brightness: 0.26 + Math.random() * 0.55,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  let width, height, pixelRatio, angle = 0, lastTime, frame;
  let targetX = 0, targetY = 0, offsetX = 0, offsetY = 0;

  function draw(time) {
    frame = undefined;
    const dt = lastTime === undefined ? 0 : Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;
    if (!reducedMotion.matches) {
      angle += dt * 0.032;
      const ease = 1 - Math.exp(-4 * dt);
      offsetX += (targetX - offsetX) * ease;
      offsetY += (targetY - offsetY) * ease;
    }

    context.clearRect(0, 0, width, height);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const focalLength = Math.max(width, height) * 0.9;
    const count = width < 760 ? 1150 : stars.length;
    for (let i = 0; i < count; i++) {
      const star = stars[i];
      const depth = 2.2 + star.z * cos + star.x * sin;
      const x = width / 2 + (star.x * cos - star.z * sin - offsetX) * focalLength / depth;
      const y = height / 2 + (star.y - offsetY) * focalLength / depth;
      if (x < -3 || x > width + 3 || y < -3 || y > height + 3) continue;

      const radius = Math.max(0.35, star.size / Math.sqrt(depth));
      context.globalAlpha = star.brightness;
      context.fillStyle = star.color;
      context.beginPath();
      context.arc(x, y, radius, 0, 2 * Math.PI);
      context.fill();
    }
    if (!reducedMotion.matches) wake();
  }

  function wake() {
    if (frame === undefined && root.dataset.theme === "dark" && !document.hidden) {
      frame = requestAnimationFrame(draw);
    }
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = undefined;
    lastTime = undefined;
    if (reducedMotion.matches) offsetX = offsetY = 0;
    wake();
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    pixelRatio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    sync();
  }

  addEventListener("pointermove", (event) => {
    if (!finePointer.matches || reducedMotion.matches) return;
    targetX = (event.clientX / width - 0.5) * 0.11;
    targetY = (event.clientY / height - 0.5) * 0.11;
  }, { passive: true });
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", sync);
  reducedMotion.addEventListener("change", sync);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  resize();
}
