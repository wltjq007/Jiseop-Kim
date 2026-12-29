// Writes README.md (Korean), README.ja.md and README.en.md from the same text and figures as the page.
import * as d from "./data.mjs";

const tests = { "samples/sql/ledger-twin.sql": "samples/sql/ledger-twin.test.sql", "samples/lib/availability-store.mjs": "samples/tests/availability-store.test.mjs", "samples/lib/web-login-link.ts": "samples/tests/web-login-link.test.mjs" };
const shorter = `${Math.round((1 - d.rows.after / d.rows.before) * 100)}%`;
export const readmeName = (t) => t.dir ? `README.${t.lang}.md` : "README.md";

export function readme(t, langs) {
  const w = t.readme, row = (a) => `| ${a.join(" | ")} |`, q = (s) => s.replace(/"/g, "&quot;");
  const img = (name, alt) => `![${alt}](docs/img/${name}-${t.lang}.webp)`, para = (list) => list.join("\n\n");
  return `${img("cover", t.h1)}

${langs.map((l) => l === t ? `**${l.name}**` : `[${l.name}](${readmeName(l)})`).join(" / ")}

# ${t.h1}

${para(t.lead)}

**[${w.site}](${d.site + t.dir})**. ${w.siteNote}

> ${w.note}

## ${t.brief.h}

${row(["", ""])}
${row(["---", "---"])}
${t.brief.rows.map(([a, b]) => row([`**${a}**`, b])).join("\n")}

## ${w.screens}

${w.themes}

${row(t.worlds.map((x) => x.topic))}
${row(t.worlds.map(() => "---"))}
${row(t.worlds.map((x, i) => `<img src="docs/img/${d.worlds[i][0]}.webp" width="200" alt="${q(x.alt)}">`))}
${row(t.worlds.map((x) => `${x.theme}<br>${x.look}`))}

${t.worlds.map((x) => `**${x.h}**<br>${x.p.join(" ")}${x.note ? ` ${x.note}` : ""}`).join("\n\n")}

${t.krw.text}

## ${t.records.h}

${t.records.p}

${img("dots", t.records.gap)}

${t.records.after}

## ${t.why.h}

${para(t.why.p)}

${t.why.steps.map(([a, b], i) => `${i + 1}. **${a}** ${b}`).join("\n")}

${row([t.why.chart, ""])}
${row(["---", "---"])}
${d.methods.map(([n, all], i) => row([t.why.names[i], `${Math.round(n / all * 100)}% (${t.why.of(n, all)})`])).join("\n")}

${para(t.why.after)}

## ${t.demo.h}

${t.demo.p}

${img("demo", t.demo.h)}

${para(t.demo.after)}

## ${t.making.changedH}

${t.making.changed.map(([a, b]) => `- **${a}**<br>${b}`).join("\n")}

## ${t.review.h}

${t.review.p}

${row(["", t.review.now, t.review.fix])}
${row(["---", "---", "---"])}
${t.review.items.map(([id, name, why]) => row([`**${name}**<br>${why.replace("{}", shorter)}`, ...[0, 1].map((k) => `<img src="docs/img/fix-${id}-${k}.webp" width="220" alt="${q(name)}">`)])).join("\n")}

## ${t.casesH}

${t.cases.map((c) => `### ${c.h}

${para(c.p)}${c.code ? `\n\n${w.code}: [${c.code.split("/").pop()}](${c.code}), [${w.test}](${tests[c.code]})` : ""}`).join("\n\n")}

## ${t.making.h}

${para(t.making.p)}

### ${t.making.historyH}

${t.making.history.map(([day, x]) => `- ${day} ${x}`).join("\n")}

${t.making.checks}

## ${t.choices.h}

${row(["", t.choices.got, t.choices.cost])}
${row(["---", "---", "---"])}
${t.choices.rows.map(([a, got, cost, code]) => row([`**${a}**`, got, cost + (code ? ` [${w.code}](${code}), [${w.test}](${tests[code]})` : "")])).join("\n")}

## ${t.flow.h}

${img("flow", t.flow.mid.join(". "))}

${row([w.stackH, ""])}
${row(["---", "---"])}
${w.stack.map(row).join("\n")}

## ${t.nextH}

${t.next.map((x) => `- ${x}`).join("\n")}

## ${w.run}

\`\`\`sh
npm test
\`\`\`

${w.runNote}

## ${w.method}

${t.source}

## ${w.rights}

${t.rights} ${w.reuse}
`;
}
