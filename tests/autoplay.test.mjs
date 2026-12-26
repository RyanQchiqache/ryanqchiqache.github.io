import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const source = readFileSync(new URL("../assets/js/autoplay.js", import.meta.url), "utf8");
const { autoplay } = await import(
  "data:text/javascript;base64," + Buffer.from(source).toString("base64")
);
let now = 0;
globalThis.performance = { now: () => now };
globalThis.setTimeout = () => 0;
globalThis.clearTimeout = () => {};
function setup(reduce = false) {
  const events = {};
  globalThis.matchMedia = () => ({ matches: reduce, addEventListener() {} });
  const el = {
    addEventListener: (k, v) => (events[k] = v),
    contains: () => false,
  };
  now = 0;
  const motion = autoplay(el, () => {});
  return { motion, fire: (k, e = {}) => events[k](e) };
}
test("plays while nobody uses the figure", () => {
  const { motion } = setup();
  assert.equal(motion.playing, true);
});
test("mouse hover pauses, and leaving resumes after a short pause", () => {
  const { motion, fire } = setup();
  fire("pointerenter", { pointerType: "mouse" });
  assert.equal(motion.playing, false);
  fire("pointerleave", { pointerType: "mouse" });
  now = 300;
  assert.equal(motion.playing, false);
  now = 700;
  assert.equal(motion.playing, true);
});
test("a touch drag pauses until a while after letting go", () => {
  const { motion, fire } = setup();
  fire("pointerdown", { pointerType: "touch" });
  assert.equal(motion.playing, false);
  fire("pointerup", { pointerType: "touch" });
  now = 1000;
  assert.equal(motion.playing, false);
  now = 2000;
  assert.equal(motion.playing, true);
});
test("a click's focus does not keep the figure still", () => {
  const { motion, fire } = setup();
  fire("pointerenter", { pointerType: "mouse" });
  fire("pointerdown", { pointerType: "mouse" });
  fire("pointerup", { pointerType: "mouse" });
  fire("pointerleave", { pointerType: "mouse" });
  now = 1000;
  assert.equal(motion.playing, true);
});
test("keyboard use pauses until focus leaves", () => {
  const { motion, fire } = setup();
  fire("keydown");
  now = 5000;
  assert.equal(motion.playing, false);
  fire("focusout", { relatedTarget: null });
  now = 5700;
  assert.equal(motion.playing, true);
});
test("reduced motion never plays", () => {
  const { motion } = setup(true);
  assert.equal(motion.playing, false);
});
