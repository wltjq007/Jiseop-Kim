// Theme picker: swaps the phone screenshot and the page colours together.
const phone = document.querySelector("#hero-phone img");
let wanted = "rezero";
async function show(input) {
  const world = (wanted = input.value), next = new Image();
  next.src = `${phone.dataset.dir}home-${world}.webp`;
  await next.decode().catch(() => {});
  if (wanted !== world) return; // a later choice won
  phone.src = next.src;
  phone.alt = phone.dataset.alt.replace("{}", input.nextElementSibling.textContent);
  document.documentElement.dataset.world = world;
}
document.querySelectorAll("input[name=world]").forEach((input) => {
  input.addEventListener("change", () => show(input));
  if (input.checked && input.value !== "rezero") show(input); // the browser restored an earlier choice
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
  }, { threshold: 0.5 }).observe(demo);
}

// Column values on hover, tap and keyboard focus.
const tip = document.querySelector(".tip");
const hide = () => { tip.hidden = true; };
document.querySelectorAll(".col").forEach((col) => {
  const reveal = () => {
    tip.textContent = col.dataset.tip;
    tip.hidden = false;
    const box = col.querySelector(".stack").getBoundingClientRect(), half = tip.offsetWidth / 2;
    tip.style.left = `${Math.min(Math.max(box.left + box.width / 2, half + 8), document.documentElement.clientWidth - half - 8)}px`;
    tip.style.top = `${Math.max(box.top - tip.offsetHeight - 10, 8)}px`;
  };
  for (const e of ["pointerenter", "focus", "click"]) col.addEventListener(e, reveal);
  for (const e of ["pointerleave", "blur"]) col.addEventListener(e, hide);
});
addEventListener("scroll", hide, { passive: true });
