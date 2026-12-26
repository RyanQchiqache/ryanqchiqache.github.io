// A short orbit cue on each viewport entry, cancelled by intentional input.
export function entranceMotion(element, wake) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let started = null;
  let active = false;
  let inside = false;
  let offset = 0;
  let returning = false;
  function stop() {
    active = false;
    returning = true;
    wake();
  }
  for (const event of ["pointerdown", "keydown"]) {
    element.addEventListener(event, stop, { passive: true });
  }
  new IntersectionObserver(([entry]) => {
    const next = entry.intersectionRatio >= 0.35;
    if (next && !inside && !reduced.matches && !document.hidden) {
      started = null;
      active = true;
      returning = false;
      wake();
    }
    if (!entry.isIntersecting) {
      active = returning = false;
      offset = 0;
    }
    inside = next;
  }, { threshold: [0, 0.35] }).observe(element);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else if (inside && !reduced.matches) {
      started = null;
      active = true;
      returning = false;
      wake();
    }
  });
  reduced.addEventListener("change", stop);
  return {
    get offset() { return offset; },
    tick(now) {
      if (reduced.matches) {
        active = returning = false;
        offset = 0;
      }
      if (active) {
        started ??= now;
        const progress = Math.min(1, (now - started) / 3400);
        offset = 0.2 * Math.sin(progress * Math.PI * 2) * Math.sin(progress * Math.PI);
        if (progress === 1) { active = false; offset = 0; }
      } else if (returning) {
        offset *= 0.78;
        if (Math.abs(offset) < 0.0005) { offset = 0; returning = false; }
      }
      return active || returning;
    }
  };
}
