// Only initialize scenes near the viewport. The SVG stays usable if WebGL fails.
const builders = {
  airport: () => import("./scenes/airport.js"),
  lidar: () => import("./scenes/lidar.js"),
  tracking: () => import("./scenes/tracking.js"),
  aerial: () => import("./scenes/aerial.js"),
  street: () => import("./scenes/street.js"),
  recall: () => import("./scenes/recall.js"),
  "swarm-fleet": () => import("./scenes/swarm-fleet.js"),
  "swarm-pipeline": () => import("./scenes/swarm-pipeline.js"),
  "swarm-tests": () => import("./scenes/swarm-tests.js"),
};
const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const load = builders[target.dataset.scene];
      if (load)
        Promise.all([import("./scenes/stage.js"), load()])
          .then(([{ mount }, scene]) => mount(target, scene.default))
          .catch((error) => {
            target.classList.add("fallback");
            console.warn("Using project artwork", error);
          });
    }
  },
  { rootMargin: "600px 0px" },
);
document
  .querySelectorAll(".art[data-scene]")
  .forEach((el) => observer.observe(el));
