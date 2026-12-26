// Lets a figure play its own motion while nobody is using it.
// Hovering, holding a pointer down or using the keyboard hands control to the
// visitor. When they leave or let go, the motion resumes after a short pause.
export function autoplay(element, wake, { resumeDelay = 600, touchDelay = 1800 } = {}) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let hovering = false,
    holding = false,
    keyboard = false,
    resumeAt = 0,
    timer = 0;
  function later(ms) {
    resumeAt = performance.now() + ms;
    clearTimeout(timer);
    timer = setTimeout(wake, ms + 20);
    wake();
  }
  element.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    hovering = true;
    wake();
  });
  element.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse") return;
    hovering = false;
    later(resumeDelay);
  });
  element.addEventListener("pointerdown", () => {
    holding = true;
    wake();
  });
  for (const type of ["pointerup", "pointercancel"])
    element.addEventListener(type, (e) => {
      if (!holding) return;
      holding = false;
      later(e.pointerType === "mouse" ? resumeDelay : touchDelay);
    });
  // Only keyboard use counts: a click also focuses the canvas, and that focus
  // must not keep the figure still after the mouse has gone.
  element.addEventListener("keydown", () => {
    keyboard = true;
    wake();
  });
  element.addEventListener("focusout", (e) => {
    if (!keyboard || element.contains(e.relatedTarget)) return;
    keyboard = false;
    later(resumeDelay);
  });
  reduced.addEventListener?.("change", wake);
  return {
    get reduced() {
      return reduced.matches;
    },
    get engaged() {
      return hovering || holding || keyboard;
    },
    get playing() {
      return (
        !reduced.matches &&
        !hovering &&
        !holding &&
        !keyboard &&
        performance.now() >= resumeAt
      );
    },
  };
}
