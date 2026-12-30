// Writes the web pages in docs/ and the READMEs in Korean, Japanese and English. Run: npm run build
import { mkdirSync, writeFileSync } from "node:fs";
import * as d from "./data.mjs";
import ko from "./text.ko.mjs";
import ja from "./text.ja.mjs";
import en from "./text.en.mjs";
import { readme, readmeName } from "./readme.mjs";

const langs = [ko, ja, en];
const num = (n) => n.toLocaleString("en-US");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const ps = (list) => list.map((p) => `<p>${p}</p>`).join("");
const pct = (n) => `${n.toFixed(2)}%`;

const legend = (names, counts) => `<ul class="legend">${names.map((n, i) => `<li><i class="s${i + 1}"></i>${n}${counts ? ` <b>${counts[i]}</b>` : ""}</li>`).join("")}</ul>`;
const table = (t, head, rows) => `<details><summary>${t.table}</summary><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${num(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></details>`;

// One block per ledger entry, stacked by day. A bracket marks the days when no notification arrived.
function days(t) {
  const { names, silent } = t.records, col = (day) => d.daily.findIndex(([x]) => x === day) + 1, [from, to] = d.silent.map(col);
  const cols = d.daily.map(([day, ...v], i) => {
    const text = `${day}: ${names.map((x, k) => `${x} ${v[k]}`).join(", ")}`, wait = i < from - 1 ? i : i < to ? from + (i - from) * 3 : i + 24;
    return `<i class="day tipped${i + 1 >= from && i + 1 <= to ? " quiet" : ""}" style="grid-column:${i + 1};--w:${wait}" data-tip="${esc(text)}">${[2, 1, 0].flatMap((k) => Array(v[k]).fill(`<u class="s${k + 1}"></u>`)).join("")}</i>`;
  }).join("");
  const ticks = ["10/8", "11/1", "11/20", "12/1", "12/29"].map((x) => `<em style="grid-column:${col(x)}">${x}</em>`).join("");
  return `<figure class="days" id="days"><figcaption>${t.records.h}</figcaption>${legend(names, d.entry)}<p class="clock" hidden><b aria-hidden="true">10/8</b><button type="button">${t.demo.again}</button></p><div class="field" role="img" aria-label="${esc(`${t.records.h}. ${t.records.p} ${t.records.gap}`)}"><p style="grid-column:${from}/${to + 1}"><b>${silent}</b></p>${cols}${ticks}</div>${table(t, [t.week, ...names], d.weekly)}</figure>`;
}

const overLimit = (t) => `<figure class="bars"><figcaption>${t.egress.title}</figcaption><div class="over"><i class="s0" style="flex:${d.egress.limit}">${t.egress.limit}</i><i class="bad" style="flex:${d.egress.used - d.egress.limit}">${t.egress.over}</i></div></figure>`;

const demo = (t) => `<figure class="demo" id="demo"><figcaption>${t.demo.cap}</figcaption>
    <ol>${t.demo.rows.map(([app, text, name, what, money, yen]) => `<li${yen ? ` data-yen="${yen}"` : ""}><div class="note"><small>${app}</small>${text}</div><div class="entry${yen ? "" : " off"}"><span>${name}${what ? `<small>${what}</small>` : ""}</span>${money ? `<b>${money}</b>` : ""}</div></li>`).join("")}</ol>
    <p class="total"><button type="button" hidden>${t.demo.again}</button><span>${t.demo.total}</span><b>¥640</b></p>
  </figure>`;

function page(t) {
  const up = t.dir ? "../" : "", here = d.site + t.dir, img = (f) => `${up}img/${f}.webp`;
  const world = (w, i) => {
    const [id, look, pins] = d.worlds[i];
    return `<section class="world ${look}" id="${id}">${look === "st" ? "" : `<div class="sky"><img${i ? ' loading="lazy"' : ""} src="${img(`scene-${look}`)}" width="1170" height="780" alt=""></div>`}
<div class="board"><figure class="phone"><img loading="lazy" src="${img(id)}" width="618" height="1338" alt="${esc(w.alt)}">${pins.map((y, k) => `<i style="top:${y}%" aria-hidden="true">${k + 1}</i>`).join("")}</figure>
<div class="words"><header class="plate"><small>${w.theme}, ${w.look}</small><h2>${w.h}</h2><p>${w.why}</p></header>
<div class="sheet"><p>${w.p}</p><ol class="pins">${w.pins.map((x) => `<li>${x}</li>`).join("")}</ol>${w.note ? `<p class="note16">${w.note}</p>` : ""}</div></div></div>${i ? "" : `
<div class="after"><div class="row"><h2>${t.demo.h}</h2><div class="say"><p>${t.demo.p}</p></div></div>${demo(t)}</div>`}</section>`;
  };
  const door = (w, i) => { const [id, look] = d.worlds[i]; return `<li><a class="${look}" href="#${id}"><b>${w.topic}</b><span>${w.theme}<br>${w.look}</span><span class="shot"><img src="${img(id)}" width="618" height="1338" alt=""></span></a></li>`; };
  return `<!doctype html>
<html lang="${t.lang}">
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
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='16' fill='%232459e4'/%3E%3Cpath d='M11 9v14M21 9v14M11 16h10' stroke='white' stroke-width='3.5' stroke-linecap='round'/%3E%3C/svg%3E">
${t.lang === "ko" ? `<link rel="preload" href="${up}fonts/seed-bold.woff2" as="font" type="font/woff2" crossorigin>` : `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=LINE+Seed+JP:wght@400;700&display=swap">`}
<link rel="stylesheet" href="${up}style.css">
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><b>${t.by}</b><nav><a href="${d.repo}">GitHub</a>${langs.map((l) => l === t ? `<span aria-current="true">${l.name}</span>` : `<a href="${up}${l.dir || (up ? "" : "./")}" lang="${l.lang}" hreflang="${l.lang}">${l.name}</a>`).join("")}<button type="button" id="motion" data-on="${t.motion[1]}" hidden>${t.motion[0]}</button></nav></header>
<main id="main">
<section class="hero">
  <h1>${t.h1}</h1>
  <div class="say">${ps(t.lead)}</div>
</section>
<section class="doors"><p>${t.doors}</p><ul>${t.worlds.map(door).join("")}</ul></section>

<section class="brief"><h2>${t.brief.h}</h2>
<dl class="stats">${t.brief.stats.map(([n, x]) => `<div><dt>${x}</dt><dd>${n}</dd></div>`).join("")}</dl>
<dl class="facts">${t.brief.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></section>

${t.worlds.map(world).join("\n")}
<p class="fine note-screens">${t.fiction}</p>

<section class="stop" id="gap">
  <h2>${t.gap.h}</h2>
  <div class="say">${ps([t.gap.p, t.records.p])}</div>
  ${days(t)}
</section>

<section class="part row" id="cases">
  <h2>${t.casesH}</h2>
  <div>${t.cases.map((c, i) => `<details class="case" id="${c.id}"${i ? "" : " open"}><summary><h3>${c.h}</h3></summary><div class="say"><p>${c.p}</p>${i ? "" : overLimit(t)}${c.code ? `<p><a href="${d.repo}/blob/main/${c.code}">${t.code}</a></p>` : ""}</div></details>`).join("\n  ")}</div>
</section>

<section class="part wash">
  <h2>${t.flow.h}</h2>
  <div class="flow" id="flow"><ul>${t.flow.ins.map(([a, x]) => `<li><b>${a}</b><span>${x}</span></li>`).join("")}</ul><div class="hub"><b>${t.flow.mid[0]}</b><p>${t.flow.mid[1]}</p></div><ul>${t.flow.outs.map(([a, x]) => `<li><b>${a}</b><span>${x}</span></li>`).join("")}</ul></div>
</section>

<section class="part row" id="making">
  <h2>${t.making.h}</h2>
  <div class="say">${ps([...t.making.p, t.making.checks])}</div>
</section>

<section class="part row" id="changed">
  <h2>${t.making.changedH}</h2>
  <ul class="changed">${t.making.changed.map(([a, x]) => `<li><b>${a}</b><p>${x}</p></li>`).join("")}</ul>
</section>

<section class="part row last"><h2>${t.nextH}</h2><ul>${t.next.map((x) => `<li>${x}</li>`).join("")}</ul></section>
</main>

<footer><div>
  <p>${t.foot} <a href="${d.repo}">${t.footLink}</a></p>
  <p class="fine">${t.counted}</p>
  <p class="fine">${t.rights}</p>
</div></footer>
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
