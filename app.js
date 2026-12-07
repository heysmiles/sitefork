// Prototype interactions for the Stan Home "Milestone" screen.
const toastEl = document.getElementById("toast");
let toastTimer;
function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2200);
}

// Links that lead to screens outside this prototype.
document.querySelectorAll("[data-soon]").forEach((el) => {
  el.addEventListener("click", (event) => {
    event.preventDefault();
    toast(`${el.dataset.soon} isn't part of this prototype yet`);
  });
});

// Copy the store link.
document.getElementById("copyLink").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("https://stan.store/juniperbakes");
    toast("Store link copied");
  } catch {
    toast("Couldn't copy the link in this browser");
  }
});

// "Update my price" opens a small price stepper.
const modal = document.getElementById("priceModal");
const priceValue = document.getElementById("priceValue");
const openBtn = document.getElementById("openPrice");
const stepBody = document.getElementById("stepBody");
const CURRENT_PRICE = 120;
let price = 150;

function renderPrice() {
  priceValue.textContent = `$${price}`;
}
openBtn.addEventListener("click", () => {
  renderPrice();
  modal.showModal();
});
document.getElementById("priceUp").addEventListener("click", () => {
  price = Math.min(price + 10, 500);
  renderPrice();
});
document.getElementById("priceDown").addEventListener("click", () => {
  price = Math.max(price - 10, CURRENT_PRICE + 10);
  renderPrice();
});
modal.addEventListener("close", () => {
  if (modal.returnValue !== "save") return;
  openBtn.textContent = `Price updated to $${price}`;
  openBtn.classList.add("is-done");
  stepBody.textContent = `Your calls are now $${price}, up from $${CURRENT_PRICE}.`;
  toast(`Price updated to $${price}`);
});
// Close when the backdrop is clicked.
modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close("cancel");
});

// Count the hero number up on load.
const hero = document.getElementById("heroNumber");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduceMotion) {
  const target = 10000;
  const start = performance.now();
  const duration = 900;
  const tick = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    hero.textContent = `$${Math.round(target * eased).toLocaleString("en-US")}`;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // Safety net: background tabs throttle animation frames, so always land on the real value.
  setTimeout(() => { hero.textContent = "$10,000"; }, duration + 300);
}
