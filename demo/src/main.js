import {
  injectLiquidGlassFilter,
  setLiquidGlassMotion,
  updateLiquidGlassFilter
} from "../../src/index.js";

const filterId = "liquid-glass-filter";
const filter = injectLiquidGlassFilter({ id: filterId, scale: 18, animate: true });
const card = document.querySelector("#glassCard");
const preset = document.querySelector("#preset");
const blur = document.querySelector("#blur");
const scale = document.querySelector("#scale");
const saturate = document.querySelector("#saturate");
const motion = document.querySelector("#motion");
const compare = document.querySelector("#compare");
const comparison = document.querySelector("#comparison");

const dragState = {
  active: false,
  pointerId: null,
  startX: 0,
  startY: 0,
  cardX: 0,
  cardY: 0
};

function setCardPosition(x, y) {
  const bounds = card.getBoundingClientRect();
  const maxX = window.innerWidth - bounds.width - 18;
  const maxY = window.innerHeight - bounds.height - 18;
  const nextX = Math.max(18, Math.min(x, maxX));
  const nextY = Math.max(18, Math.min(y, maxY));

  card.style.left = `${nextX}px`;
  card.style.top = `${nextY}px`;
}

card.addEventListener("pointerdown", (event) => {
  dragState.active = true;
  dragState.pointerId = event.pointerId;
  dragState.startX = event.clientX;
  dragState.startY = event.clientY;

  const bounds = card.getBoundingClientRect();
  dragState.cardX = bounds.left;
  dragState.cardY = bounds.top;

  card.setPointerCapture(event.pointerId);
});

card.addEventListener("pointermove", (event) => {
  if (!dragState.active || event.pointerId !== dragState.pointerId) {
    return;
  }

  const nextX = dragState.cardX + event.clientX - dragState.startX;
  const nextY = dragState.cardY + event.clientY - dragState.startY;
  setCardPosition(nextX, nextY);
});

card.addEventListener("pointerup", () => {
  dragState.active = false;
  dragState.pointerId = null;
});

card.addEventListener("pointercancel", () => {
  dragState.active = false;
  dragState.pointerId = null;
});

preset.addEventListener("change", () => {
  card.classList.remove("liquid-glass--subtle", "liquid-glass--vivid", "liquid-glass--vision");
  card.classList.add(`liquid-glass--${preset.value}`);
});

blur.addEventListener("input", () => {
  card.style.setProperty("--lg-blur", `${blur.value}px`);
});

scale.addEventListener("input", () => {
  updateLiquidGlassFilter(filterId, { scale: scale.value });
});

saturate.addEventListener("input", () => {
  card.style.setProperty("--lg-saturate", `${saturate.value}%`);
});

motion.addEventListener("change", () => {
  setLiquidGlassMotion(filterId, motion.checked, { baseFrequency: 0.008, duration: "7s" });
});

compare.addEventListener("change", () => {
  comparison.hidden = !compare.checked;
});
