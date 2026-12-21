// Writes the web pages in docs/ and the READMEs in Korean, Japanese and English. Run: npm run build
import { mkdirSync, writeFileSync } from "node:fs";
import * as d from "./data.mjs";
import ko from "./text.ko.mjs";
import ja from "./text.ja.mjs";
import en from "./text.en.mjs";
import { readme, readmeName } from "./readme.mjs";

const langs = [ko, ja, en];
const num = (n) => n.toLocaleString("en-US");
const sum = (a) => a.reduce((n, x) => n + x, 0);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const table = (summary, head, rows) => `<details><summary>${summary}</summary><div class="scroll"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${typeof c === "number" ? num(c) : c}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`;
const legend = (names) => `<ul class="legend">${names.map((n, i) => `<li><i class="s${i + 1}"></i>${n}</li>`).join("")}</ul>`;

// Columns, stacked when a row has more than one value. Text stays HTML so it keeps its size on a phone.
function columns(t, { title, note, names, rows, max, step, unit, label = [], mark = "" }) {
  const lines = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  const cols = rows.map(([week, ...v], i) => {
    const total = sum(v), text = names.length > 1 ? `${names.map((n, k) => `${n} ${v[k]}`).join(", ")}` : unit(total);
    return `<div class="col" tabindex="0" role="img" aria-label="${esc(`${week}: ${text}`)}" data-tip="${esc(`${week} · ${text}`)}"><span class="stack" style="height:${(total / max * 100).toFixed(2)}%">${label.includes(i) ? `<b>${num(total)}</b>` : ""}${v.map((n, k) => n ? `<i class="s${k + 1}" style="flex:${n}"></i>` : "").join("")}</span><em>${week}</em></div>`;
  }).join("");
  return `<figure class="chart"><figcaption><b>${title}</b>${note ? `<span>${note}</span>` : ""}</figcaption>${names.length > 1 ? legend(names) : ""}
<div class="plot"><div class="lines" aria-hidden="true">${lines.map((n) => `<i style="bottom:${(n / max * 100).toFixed(2)}%"><b>${num(n)}</b></i>`).join("")}</div>${mark}<div class="cols">${cols}</div></div>
${table(t.table, [t.week, ...names], rows)}</figure>`;
}
// Horizontal bars, with an optional named limit.
function bars({ title, note, rows, max, limit }) {
  return `<figure class="chart bars"><figcaption><b>${title}</b>${note ? `<span>${note}</span>` : ""}</figcaption><div class="rows"${limit ? ` style="--limit:${(limit.at / max * 100).toFixed(2)}%"` : ""}>${limit ? `<p class="limit"><span>${limit.text}</span></p>` : ""}${rows.map(([name, value, text, cls = "s1"]) => `<div class="row"><span>${name}</span><div class="track"><i class="${cls}" style="width:${(value / max * 100).toFixed(2)}%"></i></div><b>${text}</b></div>`).join("")}</div></figure>`;
}
// One tall bar split into parts, each named underneath.
const share = ({ parts, total, cls = "" }) => `<div class="share ${cls}"><div class="whole" aria-hidden="true">${parts.map(([, n], i) => `<i class="s${i + 1}" style="flex:${n}"></i>`).join("")}</div><ul>${parts.map(([name, n, text], i) => `<li><i class="s${i + 1}"></i><b>${Math.round(n / total * 100)}%</b><span>${name}<br>${text}</span></li>`).join("")}</ul></div>`;

function page(t) {
  const up = t.dir ? "../" : "", here = d.site + t.dir, file = (f) => `${d.repo}/blob/main/${f}`, all = sum(d.entry);
  const shot = (f, i, cls = "") => `<figure class="${cls}"><div class="phone"><img loading="lazy" src="${up}img/${f}.webp" width="618" height="1338" alt="${esc(t.shots[i][2])}"></div><figcaption><b>${t.shots[i][0]}</b>${t.shots[i][1]}</figcaption></figure>`;
  const code = (f) => f ? `<p class="code"><a href="${file(f)}">${t.code}</a></p>` : "";
  const caseChart = {
    egress: bars({ title: t.egress.title, note: t.egress.note, max: 16.5, limit: { at: d.egress.limit, text: t.egress.limit }, rows: [[t.egress.row, d.egress.used, `${d.egress.used}GB`]] })
      + bars({ title: t.refetch.title, note: t.refetch.note, max: 66, rows: [[t.before, d.refetch[0], t.times(d.refetch[0])], [t.after, d.refetch[1], t.times(d.refetch[1])]] }),
    size: bars({ title: t.size.title, max: 380, limit: { at: d.webPackage.limit, text: t.size.limit }, rows: [[t.before, d.webPackage.before, `${d.webPackage.before}MiB`], [t.after, d.webPackage.after, `${d.webPackage.after}MiB`]] }),
    logs: bars({ title: t.logs.title, max: 235, rows: [[t.before, d.dbSize[0], `${d.dbSize[0]}MB`], [t.after, d.dbSize[1], `${d.dbSize[1]}MB`]] }),
  };
  return `<!doctype html>
<html lang="${t.lang}" data-world="rezero">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t.title}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${here}">
${langs.map((l) => `<link rel="alternate" hreflang="${l.lang}" href="${d.site}${l.dir}">`).join("\n")}
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${here}">
<meta property="og:image" content="${d.site}img/og-${t.lang}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="600">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2366428c'/%3E%3Cpath d='M9 8v16M23 8v16M9 16h14' stroke='white' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fonts}&display=swap">
<link rel="stylesheet" href="${up}style.css">
</head>
<body>
<a class="skip" href="#screens">${t.skip}</a>
<header class="top wrap">
  <a class="mark" href="#top">Jiseop <span>Life Hub</span></a>
  <nav aria-label="${t.navLabel}">${t.nav.map(([id, name]) => `<a href="#${id}">${name}</a>`).join("")}<a href="${d.repo}">GitHub</a></nav>
  <p class="langs">${langs.map((l) => l === t ? `<b aria-current="true">${l.name}</b>` : `<a href="${up}${l.dir || (up ? "" : "./")}" lang="${l.lang}" hreflang="${l.lang}">${l.name}</a>`).join("")}</p>
</header>

<main id="top">
<section class="hero wrap">
  <div class="hero-text">
    <h1>${t.h1}</h1>
    <p class="lead">${t.lead}</p>
    <p class="by">${t.by}</p>
    <fieldset class="worlds">
      <legend>${t.pick}</legend>
      ${t.worlds.map(([id, name], i) => `<label><input type="radio" name="world" value="${id}"${i ? "" : " checked"}><span>${name}</span></label>`).join("\n      ")}
    </fieldset>
    <p class="fine">${t.fiction}</p>
  </div>
  <div class="phone" id="hero-phone"><img src="${up}img/home-rezero.webp" width="824" height="1784" data-dir="${up}img/" data-alt="${esc(t.homeAlt)}" alt="${esc(t.homeAlt.replace("{}", t.worlds[0][1]))}"></div>
</section>
<dl class="facts wrap">${t.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>

<section id="why" class="band"><div class="wrap">
  <h2>${t.why.h}</h2>
  <p class="intro">${t.why.p}</p>
  <div class="scroll"><table class="swap"><thead><tr><th scope="col">${t.why.before}</th><th scope="col">${t.why.after}</th></tr></thead><tbody>${t.why.rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</tbody></table></div>
  <div class="split wide"><div><h3>${t.why.krwH}</h3><p>${t.why.krwP}</p></div>${share({ total: d.ledger.all, parts: [[t.why.jpy, d.ledger.all - d.ledger.krw, t.count(d.ledger.all - d.ledger.krw)], [t.why.krw, d.ledger.krw, t.count(d.ledger.krw)]] })}</div>
</div></section>

<section id="screens" class="wrap">
  <h2>${t.screensH}</h2>
  <div class="shots">${["expenses", "career", "calendar"].map((f, i) => shot(f, i)).join("")}</div>
  <div class="shots two"><figure><img class="desk" loading="lazy" src="${up}img/desktop.webp" width="1500" height="1453" alt="${esc(t.shots[4][2])}"><figcaption><b>${t.shots[4][0]}</b>${t.shots[4][1]}</figcaption></figure>${shot("analysis", 3)}</div>
</section>

<section id="auto" class="band"><div class="wrap">
  <h2>${t.demo.h}</h2>
  <p class="intro">${t.demo.p}</p>
  <div class="demo" id="demo">
    <ol>${t.demo.rows.map(([app, text, rule, entry, yen]) => `<li${yen ? ` data-yen="${yen}"` : ""}><div class="note"><small>${app}</small>${text}</div><div class="rule${entry ? "" : " none"}"><small>${rule}</small>${entry || t.demo.none}</div></li>`).join("")}</ol>
    <p class="total"><span>${t.demo.total}</span><b>¥640</b><button type="button" hidden>${t.demo.again}</button></p>
  </div>
  <h3 class="sub">${t.rulesH}</h3>
  <div class="three">${t.rules.map(([h, p]) => `<div><h4>${h}</h4><p>${p}</p></div>`).join("")}</div>
  <h3 class="sub" id="flow">${t.flowH}</h3>
  <ol class="flows">${t.flows.map(([name, ...steps]) => `<li><b>${name}</b>${steps.map(([tech, text]) => `<span><i>${tech}</i>${text}</span>`).join("")}</li>`).join("")}</ol>
  <h3 class="sub">${t.dayH}</h3>
  <p class="intro">${t.dayP}</p>
  <ul class="day" id="day"><li class="hours" aria-hidden="true"><span></span><div>${[0, 6, 12, 18, 24].map((h) => `<i style="left:${h / 24 * 100}%">${h}</i>`).join("")}</div></li>${t.day.map(([time, text, from, to]) => `<li><p><b>${time}</b>${text}</p><div aria-hidden="true"><i${to ? "" : ` class="dot"`} style="left:${(from / 24 * 100).toFixed(2)}%${to ? `;width:${((to - from) / 24 * 100).toFixed(2)}%` : ""}"></i></div></li>`).join("")}</ul>
</div></section>

<section id="numbers" class="wrap">
  <h2>${t.numbers.h}</h2>
  <p class="intro">${t.numbers.p}</p>
  <div id="entry">${share({ cls: "big", total: all, parts: d.entry.map((n, i) => [t.entry[i], n, t.count(n)]) })}</div>
  <div id="weekly">${columns(t, { title: t.weekly.title, note: t.weekly.note, names: t.entry, rows: d.weekly, max: 60, step: 20, label: [3], mark: `<p class="gap">${t.weekly.gap}</p>` })}</div>
  <dl class="stats">${t.stats.map(([n, p]) => `<div><dt>${n}</dt><dd>${p}</dd></div>`).join("")}</dl>
  <p class="aside"><b>${t.unmeasuredH}</b>${t.unmeasured}</p>
</section>

<section id="cases" class="band"><div class="wrap">
  <h2>${t.casesH}</h2>
  ${t.cases.map((c) => `<article class="case"${c.chart ? ` id="case-${c.chart}"` : ""}><div><h3>${c.h}</h3>${c.chart ? caseChart[c.chart] : ""}</div><div><dl>${c.dl.map((x, i) => `<dt>${t.dt[i]}</dt><dd>${x}</dd>`).join("")}</dl>${code(c.code)}</div></article>`).join("\n  ")}
</div></section>

<section id="work" class="wrap">
  <h2>${t.work.h}</h2>
  <p class="intro">${t.work.p}</p>
  <div class="split">${t.work.roles.map(([h, items]) => `<div><h3>${h}</h3><ul class="plain">${items.map((x) => `<li>${x}</li>`).join("")}</ul></div>`).join("")}</div>
  <div class="split charts"><div id="commits">${columns(t, { title: t.commits.title, note: t.commits.note(d.commitTotals), names: ["Codex", "Claude Code", t.commits.me], rows: d.commits, max: 120, step: 30, label: [6] })}</div>
  <div id="tests">${columns(t, { title: t.tests.title, note: t.tests.note, names: [t.tests.name], rows: d.testFiles, max: 240, step: 60, unit: t.files, label: [0, 10] })}</div></div>
  <div class="split charts"><div id="lines">${bars({ title: t.lines.title, note: t.lines.note, max: 34000, rows: d.lines.map((n, i) => [t.lines.names[i], n, num(n)]) })}</div>
  <div><h3>${t.checksH}</h3><dl class="checks">${t.checks.map(([n, p]) => `<div><dt>${n}</dt><dd>${p}</dd></div>`).join("")}</dl></div></div>
</section>

<section id="next" class="band"><div class="wrap split">
  <div><h2>${t.nextH}</h2></div><ul class="plain">${t.next.map((x) => `<li>${x}</li>`).join("")}</ul>
</div></section>
</main>

<footer class="wrap">
  <p>${t.foot} <a href="${d.repo}/tree/main/samples">${t.footLink}</a></p>
  <p class="fine">${t.source}</p>
  <p class="fine">${t.rights}</p>
</footer>
<div class="tip" role="status" hidden></div>
<script src="${up}page.js"></script>
</body>
</html>
`;
}

for (const t of langs) {
  mkdirSync(`docs/${t.dir}`, { recursive: true });
  writeFileSync(`docs/${t.dir}index.html`, page(t));
  writeFileSync(readmeName(t), readme(t, langs));
}
console.log(langs.map((l) => `docs/${l.dir}index.html`).join(", "), langs.map(readmeName).join(", "));
