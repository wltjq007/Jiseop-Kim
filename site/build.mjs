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

// One dot per ledger entry, four to a row, stacked by week.
function dots(t) {
  const { names, gap, gapLink } = t.records;
  const weeks = d.weekly.map(([week, ...v]) => {
    const n = v.reduce((a, b) => a + b, 0), order = [2, 1, 0].flatMap((k) => Array(v[k]).fill(`<i class="s${k + 1}"></i>`));
    const text = `${week} · ${names.map((x, k) => `${x} ${v[k]}`).join(", ")}`;
    return `<div class="week tipped" tabindex="0" role="img" aria-label="${esc(text)}" data-tip="${esc(text)}"><div>${"<i></i>".repeat((4 - n % 4) % 4)}${order.join("")}</div><b>${n}</b><em>${week}</em></div>`;
  }).join("");
  return `<figure class="dots" id="dots">${legend(names, d.entry)}<div class="weeks">${weeks}</div><p class="gap">${gap} <a href="#gap">${gapLink}</a></p>${table(t, [t.week, ...names], d.weekly)}</figure>`;
}

// Horizontal bars, with an optional named limit.
const bars = ({ title, max, rows, limit }) => `<figure class="bars"><figcaption>${title}</figcaption>${limit ? `<p class="limit" style="--at:${limit.at / max}"><span>${limit.text}</span></p>` : ""}${rows.map(([name, value, text, cls]) => `<div class="bar"><span>${name}</span><div><i class="${cls}" style="width:${pct(value / max * 100)}"></i><b>${text}</b></div></div>`).join("")}</figure>`;

const caseChart = {
  egress: (t) => `<figure class="bars"><figcaption>${t.egress.title}</figcaption><div class="over"><i class="s1" style="flex:${d.egress.limit}">${t.egress.limit}</i><i class="s2" style="flex:${d.egress.used - d.egress.limit}">${t.egress.over}</i></div></figure>`
    + bars({ title: t.refetch.title, max: 72, rows: [[t.before, d.refetch[0], t.refetch.times(d.refetch[0]), "s0"], [t.after, d.refetch[1], t.refetch.times(d.refetch[1]), "s1"]] }),
  size: (t) => bars({ title: t.size.title, max: 460, limit: { at: d.webPackage.limit, text: t.size.limit }, rows: [[t.before, d.webPackage.before, `${d.webPackage.before}MiB`, "s0"], [t.after, d.webPackage.after, `${d.webPackage.after}MiB`, "s1 in"]] }),
  logs: (t) => bars({ title: t.logs.title, max: 266, rows: [[t.before, d.dbSize[0], `${d.dbSize[0]}MB`, "s0"], [t.after, d.dbSize[1], `${d.dbSize[1]}MB`, "s1"]] }),
};

// Share of entries that a notification recorded without any help, by payment method.
const methodBars = (t) => bars({ title: t.why.chart, max: 1.5, rows: d.methods.map(([n, all], i) => [t.why.names[i], n / all, `${Math.round(n / all * 100)}% <small>${t.why.of(n, all)}</small>`, i ? "s2" : "s1"]) });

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
  const scene = (s, i) => {
    const name = ["expenses", "career", "calendar"][i];
    return `<section class="scene"><div class="say"><h2>${s.h}</h2>${ps(s.p)}${s.krw ? `<div class="won"><div aria-hidden="true"><i class="s1" style="flex:${d.ledger.all - d.ledger.krw}"></i><i class="s3" style="flex:${d.ledger.krw}"></i></div><ul><li>${t.krw.jpy} <b>${t.count(d.ledger.all - d.ledger.krw)}</b></li><li>${t.krw.krw} <b>${t.count(d.ledger.krw)}</b></li></ul><p>${t.krw.text}</p></div>` : ""}</div>
<figure class="art">${bg(`art-${name}`)}<img loading="lazy" src="${img(name)}" width="618" height="1338" alt="${esc(s.alt)}"></figure></section>`;
  };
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
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='16' fill='%232b62f0'/%3E%3Cpath d='M11 9v14M21 9v14M11 16h10' stroke='white' stroke-width='3.5' stroke-linecap='round'/%3E%3C/svg%3E">
${t.lang === "ko" ? `<link rel="preload" href="${up}fonts/seed-bold.woff2" as="font" type="font/woff2" crossorigin>` : `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=LINE+Seed+JP:wght@400;700&display=swap">`}
<link rel="stylesheet" href="${up}style.css">
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><b>${t.by}</b><nav><a href="${d.repo}">GitHub</a>${langs.map((l) => l === t ? `<span aria-current="true">${l.name}</span>` : `<a href="${up}${l.dir || (up ? "" : "./")}" lang="${l.lang}" hreflang="${l.lang}">${l.name}</a>`).join("")}</nav></header>
<main id="main">
<section class="hero">
  <div class="say">
    <h1>${t.h1}</h1>
    ${ps(t.lead)}
    <dl class="stats">${t.brief.stats.map(([n, x]) => `<div><dt>${x}</dt><dd>${n}</dd></div>`).join("")}</dl>
    <fieldset class="worlds"><legend>${t.pick}</legend>${t.worlds.map(([id, name], i) => `<label><input type="radio" name="world" value="${id}"${i ? "" : " checked"}><i style="background-image:url(${img(`home-${id}`)})"></i><span>${name}</span></label>`).join("")}</fieldset>
    <p class="fine">${t.fiction}</p>
  </div>
  <figure class="art" id="hero-art" style="background-image:url(${img("art-your_name")})"><img src="${img("home-your_name")}" width="824" height="1784" data-dir="${up}img/" data-alt="${esc(t.homeAlt)}" alt="${esc(t.homeAlt.replace("{}", t.worlds[0][1]))}"></figure>
</section>

<section class="brief"><h2>${t.brief.h}</h2><dl>${t.brief.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
<nav aria-label="${t.brief.toc}"><b>${t.brief.toc}</b>${t.brief.links.map(([id, x]) => `<a href="#${id}">${x}</a>`).join("")}</nav></section>

<div id="screens">${t.scenes.map(scene).join("\n")}</div>

<section class="part">
  <div class="say"><h2>${t.demo.h}</h2><p>${t.demo.p}</p></div>
  <div class="demo" id="demo">${bg("art-oregairu")}
    <ol>${t.demo.rows.map(([app, text, name, what, money, yen]) => `<li${yen ? ` data-yen="${yen}"` : ""}><div class="note"><small>${app}</small>${text}</div><div class="entry${yen ? "" : " off"}"><span>${name}${what ? `<small>${what}</small>` : ""}</span>${money ? `<b>${money}</b>` : ""}</div></li>`).join("")}</ol>
    <p class="total"><button type="button" hidden>${t.demo.again}</button><span>${t.demo.total}</span><b>¥640</b></p>
  </div>
  <div class="say pair">${ps(t.demo.after)}</div>
</section>

<section class="part sky"><div>
  <div class="say"><h2>${t.records.h}</h2><p>${t.records.p}</p></div>
  ${dots(t)}
  <div class="say"><p>${t.records.after}</p></div>
</div></section>

<section class="part" id="why">
  <div class="say"><h2>${t.why.h}</h2>${ps(t.why.p)}</div>
  <ol class="steps">${t.why.steps.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("")}</ol>
  <div class="split">${methodBars(t)}<div class="say">${ps(t.why.after)}</div></div>
</section>

<section class="part" id="changed">
  <h2>${t.making.changedH}</h2>
  <ul class="changed">${t.making.changed.map(([a, b]) => `<li><p>${a}</p><p>${b}</p></li>`).join("")}</ul>
</section>

<section class="part" id="review">
  <div class="say"><h2>${t.review.h}</h2><p>${t.review.p}</p></div>
  ${review(t, img)}
</section>

<section class="part" id="cases">
  <h2>${t.casesH}</h2>
  ${t.cases.map((c, i) => `<details class="case" id="${c.id}"${i < 2 ? " open" : ""}><summary><h3>${c.h}</h3></summary><div class="say">${ps(c.p)}${c.chart ? caseChart[c.chart](t) : ""}${c.code ? `<p><a href="${d.repo}/blob/main/${c.code}">${t.code}</a></p>` : ""}</div></details>`).join("\n  ")}
</section>

<section class="part" id="choices">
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

<section class="part" id="making">
  <div class="say"><h2>${t.making.h}</h2>${ps(t.making.p)}</div>
  <h3 class="sub">${t.making.historyH}</h3>
  <ol class="history">${t.making.history.map(([day, x]) => `<li><b>${day}</b><span>${x}</span></li>`).join("")}</ol>
  <div class="duo">${testLine(t)}<div class="say"><p>${t.making.checks}</p></div></div>
</section>

<section class="part last"><h2>${t.nextH}</h2><ul class="say">${t.next.map((x) => `<li>${x}</li>`).join("")}</ul></section>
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
