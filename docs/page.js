// All motion stops at once: from the system setting or from the button at the top.
const root = document.documentElement, store = { get: () => { try { return localStorage.motion; } catch {} }, set: (v) => { try { localStorage.motion = v; } catch {} } };
const still = () => root.classList.contains("still");
if (store.get() ? store.get() === "off" : matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("still");
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
// Runs once when the element is well on screen.
function onSight(el, run, threshold = 0.4) {
  new IntersectionObserver((seen, watch) => {
    if (seen.some((e) => e.isIntersecting)) { watch.disconnect(); if (!still()) run(); }
  }, { threshold }).observe(el);
}

// The four notifications. Without JavaScript the finished list is simply shown.
const demo = document.querySelector("#demo"), steps = [...demo.querySelectorAll("li")];
const total = demo.querySelector(".total"), again = demo.querySelector("button");
let take = 0;
const yen = (n) => { total.lastElementChild.textContent = `¥${Math.round(n)}`; };
function count(from, to, ms, show) {
  const start = performance.now();
  return new Promise((done) => (function tick(now) {
    const p = still() ? 1 : Math.min(1, Math.max(0, now - start) / ms);
    show(from + (to - from) * (1 - (1 - p) ** 3));
    p < 1 ? requestAnimationFrame(tick) : done();
  })(start));
}
async function play() {
  const mine = ++take;
  let sum = 0;
  yen(0);
  total.classList.remove("done");
  steps.forEach((li) => { li.classList.remove("go"); li.classList.add("wait"); });
  await sleep(150);
  for (const li of steps) {
    if (mine !== take) return;
    li.classList.replace("wait", "go");
    await sleep(still() ? 0 : 900);
    if (mine !== take) return;
    const add = Number(li.dataset.yen || 0);
    if (add) count(sum, sum + add, 380, (n) => { if (mine === take) yen(n); });
    sum += add;
    await sleep(still() ? 0 : 420);
  }
  if (mine === take) total.classList.add("done");
}
again.addEventListener("click", play);
onSight(demo, () => { again.hidden = false; play(); }, 0.3);

// The day-by-day record rains down in date order. For the 11 silent days the notifications stop and the room goes dark.
const field = document.querySelector("#days .field"), stop = field.closest(".stop"), clock = document.querySelector(".clock"), bracket = field.querySelector("p");
const days = [...field.querySelectorAll(".day")].map((el) => ({ blocks: [...el.children].reverse(), at: Number(el.style.getPropertyValue("--w")) * 46, name: el.dataset.tip.split(":")[0], quiet: el.classList.contains("quiet") }));
const tallies = [...document.querySelectorAll("#days .legend b")], sums = tallies.map((b) => b.textContent);
let run = 0;
function rain() {
  const mine = ++run, start = performance.now(), tally = [0, 0, 0], hushed = days.findIndex((d) => d.quiet);
  let next = 0;
  clock.hidden = false;
  field.classList.add("rain");
  field.querySelectorAll(".in").forEach((el) => el.classList.remove("in"));
  (function tick(now) {
    if (mine !== run) return;
    if (still()) return dry();
    while (next < days.length && now - start >= days[next].at) {
      const day = days[next];
      clock.firstElementChild.textContent = day.name;
      stop.classList.toggle("hush", day.quiet);
      if (next === hushed) bracket.classList.add("in");
      day.blocks.forEach((el, k) => {
        el.style.animationDelay = `${k * 22}ms`;
        el.style.animationFillMode = "backwards";
        el.classList.add("in");
        tally[el.className[1] - 1]++;
      });
      tallies.forEach((b, k) => { b.textContent = tally[k]; });
      next++;
    }
    if (next < days.length) requestAnimationFrame(tick);
  })(start);
}
function dry() {
  run++;
  field.classList.remove("rain");
  stop.classList.remove("hush");
  tallies.forEach((b, k) => { b.textContent = sums[k]; });
  clock.firstElementChild.textContent = days.at(-1).name;
}
clock.querySelector("button").addEventListener("click", rain);
if (!still()) { clock.hidden = false; field.classList.add("rain"); }
onSight(field, rain, 0.45);

// The three headline numbers count up.
document.querySelectorAll(".stats dd").forEach((dd) => {
  const text = dd.textContent, n = Number(text.match(/\d+/)[0]);
  onSight(dd, () => count(0, n, 1300, (v) => { dd.textContent = text.replace(/\d+/, Math.round(v)); }), 1);
});

// The chart and the pins draw themselves once.
if (!still()) document.querySelectorAll(".bars,.phone").forEach((el) => {
  el.classList.add("pre");
  onSight(el, () => { el.classList.remove("pre"); if (el.matches(".phone")) setTimeout(() => el.classList.add("set"), 1300); }, 0.5);
});
document.querySelectorAll(".world").forEach((scene) => {
  const dots = scene.querySelectorAll(".phone i"), lines = scene.querySelectorAll(".pins li");
  lines.forEach((line, k) => [line, dots[k]].forEach((el) => {
    el.addEventListener("pointerenter", () => { line.classList.add("lit"); dots[k].classList.add("lit"); });
    el.addEventListener("pointerleave", () => { line.classList.remove("lit"); dots[k].classList.remove("lit"); });
  }));
});

// Blocks run through the diagram only while it is on screen.
const flow = document.querySelector("#flow");
new IntersectionObserver((seen) => flow.classList.toggle("on", seen.at(-1).isIntersecting), { threshold: 0.2 }).observe(flow);

// Everything in its finished state, for "stop motion" and for printing.
function finish() {
  document.querySelectorAll(".pre").forEach((el) => el.classList.remove("pre"));
  steps.forEach((li) => li.classList.remove("wait"));
  take++; yen(640); dry();
}
addEventListener("beforeprint", finish);

const motion = document.querySelector("#motion"), names = [motion.textContent, motion.dataset.on];
const label = () => { motion.textContent = names[still() ? 1 : 0]; };
motion.hidden = false; label();
motion.addEventListener("click", () => {
  root.classList.toggle("still");
  store.set(still() ? "off" : "on");
  label();
  if (still()) finish();
  else { again.hidden = false; play(); }
});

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
