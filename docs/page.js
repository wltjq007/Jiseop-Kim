// Theme picker: swaps the phone screenshot and the scene behind it together.
const phone = document.querySelector("#hero-art img");
let wanted = "your_name";
async function show(input) {
  const world = (wanted = input.value), next = new Image(), art = new Image();
  next.src = `${phone.dataset.dir}home-${world}.webp`;
  art.src = `${phone.dataset.dir}art-${world}.webp`;
  await Promise.all([next, art].map((i) => i.decode().catch(() => {})));
  if (wanted !== world) return; // a later choice won
  const move = !document.documentElement.classList.contains("still");
  if (move) {
    // The new scene opens like an iris from the side of the chosen face, and the phone turns over.
    const from = input.parentElement.getBoundingClientRect(), to = stage.getBoundingClientRect(), layer = document.createElement("span");
    layer.style.cssText = `--x:${Math.min(Math.max(from.left + 42 - to.left, 0), to.width)}px;--y:${Math.min(Math.max(from.top + 32 - to.top, 0), to.height)}px;background-image:url(${art.src})`;
    stage.append(layer);
    layer.addEventListener("animationend", () => { stage.style.backgroundImage = layer.style.backgroundImage; layer.remove(); });
    phone.classList.add("flip");
    await new Promise((done) => setTimeout(done, 220));
    if (wanted !== world) return;
    phone.src = next.src;
    phone.classList.replace("flip", "back");
    phone.offsetWidth;
    phone.classList.remove("back");
  } else { phone.src = next.src; stage.style.backgroundImage = `url(${art.src})`; }
  phone.alt = phone.dataset.alt.replace("{}", input.parentElement.textContent);
  document.documentElement.dataset.world = world;
}
document.querySelectorAll("input[name=world]").forEach((input) => {
  input.addEventListener("change", () => show(input));
  if (input.checked && input.value !== "your_name") show(input); // the browser restored an earlier choice
});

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

// The pile: every ledger entry so far falls in date order and lands on the ledger. Pointing at it knocks blocks up.
const pile = document.querySelector("#pile"), hero = pile.parentElement, canvas = pile.appendChild(document.createElement("canvas"));
const ink = canvas.getContext("2d"), colours = ["", "#2459e4", "#dd7400", "#b3bdcd"];
canvas.setAttribute("aria-hidden", "true");
let blocks = [], size = 0, frame = 0, last = 0, width = 0;
function lay(fall) {
  const box = pile.getBoundingClientRect(), top = hero.getBoundingClientRect(), kinds = pile.dataset.blocks, small = innerWidth <= 900;
  const w = box.width, room = small ? 90 : 62, scale = Math.min(devicePixelRatio, 2);
  let cols = 10;
  while (Math.ceil(kinds.length / cols) * w / cols > room) cols++;
  size = w / cols;
  width = innerWidth;
  const floor = document.querySelector("#demo").getBoundingClientRect().top - top.top - 1;
  canvas.width = top.width * scale; canvas.height = (floor + 1) * scale;
  canvas.style.width = `${top.width}px`; canvas.style.height = `${floor + 1}px`;
  ink.setTransform(scale, 0, 0, scale, 0, 0);
  blocks = [...kinds].map((kind, i) => {
    const y = floor - size * (Math.floor(i / cols) + 1);
    return { kind, x: box.left - top.left + (i % cols) * size, home: y, y: fall ? -size - Math.random() * 60 : y, v: 0, r: fall ? (Math.random() - 0.5) * 3 : 0, wait: fall ? i * 6 + Math.random() * 160 : 0 };
  });
  draw();
  if (fall) wake();
}
function draw() {
  ink.clearRect(0, 0, canvas.width, canvas.height);
  const s = size - Math.max(1.5, size * 0.14);
  for (const b of blocks) {
    if (b.wait > 0) continue;
    ink.save();
    ink.translate(b.x + size / 2, b.y + size / 2);
    ink.rotate(b.r * Math.min(1, (b.home - b.y) / 160));
    ink.fillStyle = colours[b.kind];
    ink.beginPath(); ink.roundRect(-s / 2, -s / 2, s, s, size * 0.18); ink.fill();
    ink.restore();
  }
}
function wake() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } }
function step(now) {
  const dt = Math.min(now - last, 34);
  let busy = still() ? 0 : 1;
  last = now;
  if (busy) {
    busy = 0;
    for (const b of blocks) {
      if (b.wait > 0) { b.wait -= dt; busy = 1; continue; }
      if (b.y === b.home && !b.v) continue;
      busy = 1;
      b.v += 0.0034 * dt;
      b.y += b.v * dt;
      if (b.y >= b.home) { b.y = b.home; b.v = b.v > 0.25 ? -b.v * 0.28 : 0; }
    }
  } else blocks.forEach((b) => { b.y = b.home; b.wait = b.v = 0; });
  draw();
  frame = busy ? requestAnimationFrame(step) : 0;
}
hero.addEventListener("pointermove", (e) => {
  if (still()) return;
  const box = canvas.getBoundingClientRect(), x = e.clientX - box.left - size / 2, y = e.clientY - box.top - size / 2;
  for (const b of blocks) {
    const near = 1 - Math.hypot(b.x - x, b.y - y) / 80;
    if (near > 0 && b.y === b.home && b.wait <= 0) { b.v = -(0.25 + near * 0.55) * (0.7 + Math.random() * 0.6); b.r = (Math.random() - 0.5) * 6; }
  }
  wake();
});
new ResizeObserver(() => { if (blocks.length && (innerWidth !== width || !frame)) lay(false); }).observe(hero);
(document.fonts?.ready ?? Promise.resolve()).then(() => lay(!still() && scrollY < innerHeight));

// The phone leans towards the pointer.
const stage = phone.parentElement;
stage.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  const box = stage.getBoundingClientRect();
  stage.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - 0.5) * 22}deg`);
  stage.style.setProperty("--rx", `${(0.5 - (e.clientY - box.top) / box.height) * 14}deg`);
});
stage.addEventListener("pointerleave", () => { stage.style.setProperty("--rx", "0deg"); stage.style.setProperty("--ry", "0deg"); });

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

// Charts, the widget steps and the pins draw themselves once.
if (!still()) document.querySelectorAll(".bars,.won,.steps,#tests,.phone").forEach((el) => {
  el.classList.add("pre");
  onSight(el, () => { el.classList.remove("pre"); if (el.matches(".phone")) setTimeout(() => el.classList.add("set"), 1300); }, 0.5);
});
document.querySelectorAll(".scene").forEach((scene) => {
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
  else { again.hidden = false; lay(true); play(); }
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
