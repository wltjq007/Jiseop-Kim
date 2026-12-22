// Writes README.md (Korean), README.ja.md and README.en.md from the same text and figures as the page.
import * as d from "./data.mjs";

const tests = { "samples/lib/availability-store.mjs": "samples/tests/availability-store.test.mjs", "samples/lib/web-login-link.ts": "samples/tests/web-login-link.test.mjs" };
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

## ${w.screens}

${row(t.scenes.map((s) => s.h))}
${row(t.scenes.map(() => "---"))}
${row(["expenses", "career", "calendar", "analysis"].map((f, i) => `<img src="docs/img/${f}.webp" width="220" alt="${q(t.scenes[i].alt)}">`))}

${para(t.scenes[1].p)}

${t.krw.text}

![${w.themesAlt}](docs/img/themes-strip.webp)

${w.themes}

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

## ${t.casesH}

${t.cases.map((c) => `### ${c.h}

${para(c.p)}${c.code ? `\n\n${w.code}: [${c.code.split("/").pop()}](${c.code}), [${w.test}](${tests[c.code]})` : ""}`).join("\n\n")}

## ${t.making.h}

${para(t.making.p)}

### ${t.making.changedH}

${t.making.changed.map(([a, b]) => `- **${a}**<br>${b}`).join("\n")}

### ${t.making.historyH}

${t.making.history.map(([day, x]) => `- ${day} ${x}`).join("\n")}

${t.making.checks}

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
