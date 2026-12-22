// Writes the web pages in docs/ and the READMEs in Korean, Japanese and English. Run: npm run build
import { mkdirSync, writeFileSync } from "node:fs";
import * as d from "./data.mjs";
import ko from "./text.ko.mjs";
import ja from "./text.ja.mjs";
import en from "./text.en.mjs";
import { ratio } from "./contrast.mjs";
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
  const ticks = ["10/8", "11/1", "11/20", "12/1", "12/20"].map((x) => `<em style="grid-column:${col(x)}">${x}</em>`).join("");
  return `<figure class="days" id="days"><figcaption>${t.records.h}</figcaption>${legend(names, d.entry)}<p class="clock" hidden><b aria-hidden="true">10/8</b><button type="button">${t.demo.again}</button></p><div class="field" role="img" aria-label="${esc(`${t.records.h}. ${t.records.p} ${t.records.gap}`)}"><p style="grid-column:${from}/${to + 1}"><b>${silent}</b></p>${cols}${ticks}</div>${table(t, [t.week, ...names], d.weekly)}</figure>`;
}

// Horizontal bars, with an optional named limit.
const bars = ({ title, max, rows, limit }) => `<figure class="bars"><figcaption>${title}</figcaption>${limit ? `<p class="limit" style="--at:${limit.at / max}"><span>${limit.text}</span></p>` : ""}${rows.map(([name, value, text, cls]) => `<div class="bar"><span>${name}</span><div><i class="${cls}" style="width:${pct(value / max * 100)}"></i><b>${text}</b></div></div>`).join("")}</figure>`;

const caseChart = {
  egress: (t) => `<figure class="bars"><figcaption>${t.egress.title}</figcaption><div class="over"><i class="s0" style="flex:${d.egress.limit}">${t.egress.limit}</i><i class="bad" style="flex:${d.egress.used - d.egress.limit}">${t.egress.over}</i></div></figure>`
    + bars({ title: t.refetch.title, max: 72, rows: [[t.before, d.refetch[0], t.refetch.times(d.refetch[0]), "s0"], [t.after, d.refetch[1], t.refetch.times(d.refetch[1]), "s1"]] }),
  size: (t) => bars({ title: t.size.title, max: 460, limit: { at: d.webPackage.limit, text: t.size.limit }, rows: [[t.before, d.webPackage.before, `${d.webPackage.before}MiB`, "s0"], [t.after, d.webPackage.after, `${d.webPackage.after}MiB`, "s1 in"]] }),
  logs: (t) => bars({ title: t.logs.title, max: 266, rows: [[t.before, d.dbSize[0], `${d.dbSize[0]}MB`, "s0"], [t.after, d.dbSize[1], `${d.dbSize[1]}MB`, "s1"]] }),
};

// Share of entries that a notification recorded without any help, by payment method. Each bar is the whole.
const methodBars = (t) => `<figure class="bars whole"><figcaption>${t.why.chart}</figcaption>${d.methods.map(([n, all], i) => `<div><p><b>${t.why.names[i]}</b><span>${t.why.of(n, all)}</span></p><div class="pair100"><i class="s1" style="flex:${n}">${Math.round(n / all * 100)}%</i><i class="s0" style="flex:${all - n}"></i></div></div>`).join("")}<ul class="legend"><li><i class="s1"></i>${t.records.names[0]}</li><li><i class="s0"></i>${t.why.rest}</li></ul></figure>`;

function testLine(t) {
  const day = (s) => Date.UTC(2026, ...s.split("/").map((n, i) => n - (i ? 0 : 1))), first = day(d.testFiles[0][0]), last = day(d.testFiles.at(-1)[0]), max = 240;
  const at = d.testFiles.map(([w, n]) => [(day(w) - first) / (last - first) * 100, 100 - n / max * 100, w, n]);
  const line = at.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  return `<figure id="tests"><figcaption>${t.making.tests}</figcaption><div class="line"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,100 ${line} 100,100"/><polyline points="${line}"/></svg>${at.map(([x, y, w, n], i) => `<span class="tipped" tabindex="0" role="img" aria-label="${w}: ${n}" data-tip="${w} · ${n}" style="left:${pct(x)};top:${pct(y)}">${i === 0 || i === at.length - 1 ? `<b>${n}</b>` : ""}</span>`).join("")}</div><p class="ends"><span>${d.testFiles[0][0]}</span><span>${d.testFiles.at(-1)[0]}</span></p></figure>`;
}

const review = (t, img) => `<ul class="review">${t.review.items.map(([id, name, why, text]) => {
  const [now, fix] = d.contrast[id];
  return `<li><div class="pairs"><figure><img loading="lazy" src="${img(`now-${id}`)}" alt="${esc(name)}"><figcaption>${t.review.now} <b>${ratio(now)}</b></figcaption></figure><figure><div class="fix" lang="ko" style="color:${fix[0]};background-color:${fix[1]}">${text}</div><figcaption>${t.review.fix} <b>${ratio(fix)}</b></figcaption></figure></div><h3>${name}</h3><p>${why}</p></li>`;
}).join("")}</ul>`;

function page(t) {
  const up = t.dir ? "../" : "", here = d.site + t.dir, img = (f) => `${up}img/${f}.webp`;
  const bg = (f) => `<img class="bg" loading="lazy" src="${img(f)}" width="880" height="1320" alt="">`;
  const pinAt = { expenses: [44.6, 56, 73], career: [51, 66, 80.5], calendar: [55, 69.5, 84] };
  const scene = (s, i) => {
    const name = ["expenses", "career", "calendar"][i];
    return `<section class="scene"><figure class="phone"><img loading="lazy" src="${img(name)}" width="618" height="1338" alt="${esc(s.alt)}">${pinAt[name].map((y, k) => `<i style="top:${y}%" aria-hidden="true">${k + 1}</i>`).join("")}</figure>
<div class="say"><h2>${s.h}</h2>${ps(s.p)}<ol class="pins">${s.pins.map((x) => `<li>${x}</li>`).join("")}</ol>${s.krw ? `<div class="won"><div aria-hidden="true"><i style="flex:${d.ledger.all - d.ledger.krw}"></i><i style="flex:${d.ledger.krw}"></i></div><ul><li>${t.krw.jpy} <b>${t.count(d.ledger.all - d.ledger.krw)}</b></li><li>${t.krw.krw} <b>${t.count(d.ledger.krw)}</b></li></ul><p>${t.krw.text}</p></div>` : ""}</div></section>`;
  };
  const gap = t.cases.find((c) => c.id === "gap"), solved = t.cases.filter((c) => c !== gap);
  return `<!doctype html>
<html lang="${t.lang}" data-world="your_name">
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
<noscript><style>.pile{display:none}</style></noscript>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><b>${t.by}</b><nav><a href="${d.repo}">GitHub</a>${langs.map((l) => l === t ? `<span aria-current="true">${l.name}</span>` : `<a href="${up}${l.dir || (up ? "" : "./")}" lang="${l.lang}" hreflang="${l.lang}">${l.name}</a>`).join("")}<button type="button" id="motion" data-on="${t.motion[1]}" hidden>${t.motion[0]}</button></nav></header>
<main id="main">
<section class="hero">
  <h1>${t.h1}</h1>
  <div class="say">${ps(t.lead)}</div>
  <div class="pile" id="pile" data-blocks="${d.daily.map(([, ...v]) => v.map((n, k) => String(k + 1).repeat(n)).join("")).join("")}"><p>${t.records.h}</p>${legend(t.records.names)}</div>
  <figure class="demo" id="demo"><figcaption>${t.demo.cap}</figcaption>
    <ol>${t.demo.rows.map(([app, text, name, what, money, yen]) => `<li${yen ? ` data-yen="${yen}"` : ""}><div class="note"><small>${app}</small>${text}</div><div class="entry${yen ? "" : " off"}"><span>${name}${what ? `<small>${what}</small>` : ""}</span>${money ? `<b>${money}</b>` : ""}</div></li>`).join("")}</ol>
    <p class="total"><button type="button" hidden>${t.demo.again}</button><span>${t.demo.total}</span><b>¥640</b></p>
  </figure>
</section>

<section class="brief"><h2>${t.brief.h}</h2>
<dl class="stats">${t.brief.stats.map(([n, x]) => `<div><dt>${x}</dt><dd>${n}</dd></div>`).join("")}</dl>
<dl class="facts">${t.brief.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
<nav aria-label="${t.brief.toc}"><b>${t.brief.toc}</b>${t.brief.links.map(([id, x]) => `<a href="#${id}">${x}</a>`).join("")}</nav></section>

<section class="part row"><h2>${t.demo.h}</h2><div class="say">${ps([t.demo.p, ...t.demo.after])}</div></section>

<div id="screens">${t.scenes.map(scene).join("\n")}
<p class="fine note-screens">${t.fiction}</p></div>

<section class="stop" id="gap">
  <h2>${gap.h}</h2>
  <div class="say">${ps(gap.p)}</div>
  ${days(t)}
  <div class="say after">${ps([t.records.p, t.records.after])}</div>
</section>

<section class="part row" id="why">
  <h2>${t.why.h}</h2>
  <div><div class="say">${ps(t.why.p)}</div>
  <ol class="steps">${t.why.steps.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("")}</ol>
  ${methodBars(t)}<div class="say fine">${ps(t.why.after)}</div></div>
</section>

<section class="part row" id="changed">
  <h2>${t.making.changedH}</h2>
  <ul class="changed">${t.making.changed.map(([a, b]) => `<li><p>${a}</p><p>${b}</p></li>`).join("")}</ul>
</section>

<section class="part" id="review">
  <div class="row"><h2>${t.review.h}</h2><div class="say"><p>${t.review.p}</p></div></div>
  ${review(t, img)}
</section>

<section class="themes">
  <div class="say"><h2>${t.theme.h}</h2><p>${t.theme.p}</p>
    <fieldset class="worlds"><legend>${t.pick}</legend>${t.worlds.map(([id, name], i) => `<label><input type="radio" name="world" value="${id}"${i ? "" : " checked"}><i style="background-image:url(${img(`home-${id}`)})"></i><span>${name}</span></label>`).join("")}</fieldset>
  </div>
  <figure class="art" id="hero-art" style="background-image:url(${img("art-your_name")})"><img src="${img("home-your_name")}" width="824" height="1784" data-dir="${up}img/" data-alt="${esc(t.homeAlt)}" alt="${esc(t.homeAlt.replace("{}", t.worlds[0][1]))}"></figure>
</section>

<div class="wash">
<section class="part row" id="cases">
  <h2>${t.casesH}</h2>
  <div>${solved.map((c, i) => `<details class="case" id="${c.id}"${i ? "" : " open"}><summary><h3>${c.h}</h3></summary><div class="say">${ps(c.p)}${c.chart ? caseChart[c.chart](t) : ""}${c.code ? `<p><a href="${d.repo}/blob/main/${c.code}">${t.code}</a></p>` : ""}</div></details>`).join("\n  ")}</div>
</section>

<section class="part row" id="choices">
  <h2>${t.choices.h}</h2>
  <ul class="choices">${t.choices.rows.map(([a, got, cost, code]) => `<li><h3>${a}</h3><p><b>${t.choices.got}</b>${got}</p><p><b>${t.choices.cost}</b>${cost}${code ? ` <a href="${d.repo}/blob/main/${code}">${t.code}</a>` : ""}</p></li>`).join("")}</ul>
</section>

<section class="part">
  <h2>${t.flow.h}</h2>
  <div class="flow" id="flow"><ul>${t.flow.ins.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("")}</ul><div class="hub"><b>${t.flow.mid[0]}</b><p>${t.flow.mid[1]}</p></div><ul>${t.flow.outs.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("")}</ul></div>
  <details class="case" id="night"><summary><h3>${t.night.h}</h3></summary><div class="night">${bg("art-night")}
  <p>${t.night.p}</p>
  <ul><li class="hours" aria-hidden="true"><p></p><div>${[0, 6, 12, 18, 24].map((h) => `<i style="left:${h / 24 * 100}%">${h}</i>`).join("")}</div></li>${t.night.rows.map(([time, text, from, to]) => `<li><p><b>${time}</b>${text}</p><div aria-hidden="true"><i${to ? "" : ` class="dot"`} style="left:${pct(from / 24 * 100)}${to ? `;width:${pct((to - from) / 24 * 100)}` : ""}"></i></div></li>`).join("")}</ul>
</div></details>
</section>
</div>

<section class="part row" id="making">
  <h2>${t.making.h}</h2>
  <div><div class="say">${ps(t.making.p)}</div>
  <h3>${t.making.historyH}</h3>
  <ol class="history">${t.making.history.map(([day, x]) => `<li><b>${day}</b><span>${x}</span></li>`).join("")}</ol>
  ${testLine(t)}<div class="say"><p>${t.making.checks}</p></div></div>
</section>

<section class="part row last"><h2>${t.nextH}</h2><ul class="say">${t.next.map((x) => `<li>${x}</li>`).join("")}</ul></section>
</main>

<footer><div>
  <p>${t.foot} <a href="${d.repo}">${t.footLink}</a></p>
  <p class="fine">${t.source}</p>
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
