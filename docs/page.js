// Theme picker: swaps the phone screenshot and the scene behind it together.
const phone = document.querySelector("#hero-art img");
let wanted = "your_name";
async function show(input) {
  const world = (wanted = input.value), next = new Image(), art = new Image();
  next.src = `${phone.dataset.dir}home-${world}.webp`;
  art.src = `${phone.dataset.dir}art-${world}.webp`;
  await Promise.all([next, art].map((i) => i.decode().catch(() => {})));
  if (wanted !== world) return; // a later choice won
  phone.src = next.src;
  phone.parentElement.style.backgroundImage = `url(${art.src})`;
  phone.alt = phone.dataset.alt.replace("{}", input.parentElement.textContent);
  document.documentElement.dataset.world = world;
}
document.querySelectorAll("input[name=world]").forEach((input) => {
  input.addEventListener("change", () => show(input));
  if (input.checked && input.value !== "your_name") show(input); // the browser restored an earlier choice
});

// The four notifications. Without JavaScript the finished list is simply shown.
const demo = document.querySelector("#demo"), steps = [...demo.querySelectorAll("li")];
const total = demo.querySelector(".total b"), again = demo.querySelector("button");
let timer;
function play() {
  clearTimeout(timer);
  let sum = 0, i = 0;
  total.textContent = "¥0";
  steps.forEach((li) => li.classList.add("wait"));
  (function next() {
    const li = steps[i++];
    li.classList.remove("wait");
    total.textContent = `¥${(sum += Number(li.dataset.yen || 0))}`;
    if (i < steps.length) timer = setTimeout(next, 1100);
  })();
}
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  again.hidden = false;
  again.addEventListener("click", play);
  new IntersectionObserver((seen, watch) => {
    if (seen.some((e) => e.isIntersecting)) { watch.disconnect(); play(); }
  }, { threshold: 0.3 }).observe(demo);
}

// The day-by-day record fills in from the left and falls silent for the 11 days.
const field = document.querySelector("#days .field");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  field.classList.add("wait");
  new IntersectionObserver((seen, watch) => {
    if (seen.some((e) => e.isIntersecting)) { watch.disconnect(); field.classList.replace("wait", "run"); }
  }, { threshold: 0.4 }).observe(field);
}

// Chart values on hover, tap and keyboard focus.
const tip = document.querySelector(".tip");
const hide = () => { tip.hidden = true; };
document.querySelectorAll(".tipped").forEach((col) => {
  const reveal = () => {
    tip.textContent = col.dataset.tip;
    tip.hidden = false;
    const box = col.getBoundingClientRect(), half = tip.offsetWidth / 2;
    tip.style.left = `${Math.min(Math.max(box.left + box.width / 2, half + 8), document.documentElement.clientWidth - half - 8)}px`;
    tip.style.top = `${Math.max(box.top - tip.offsetHeight - 10, 8)}px`;
  };
  for (const e of ["pointerenter", "focus", "click"]) col.addEventListener(e, reveal);
  for (const e of ["pointerleave", "blur"]) col.addEventListener(e, hide);
});
addEventListener("scroll", hide, { passive: true });

// A link to a folded section opens it first.
const unfold = () => { const el = location.hash && document.getElementById(location.hash.slice(1)); if (el?.tagName === "DETAILS") el.open = true; };
addEventListener("hashchange", unfold); unfold();
