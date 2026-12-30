// Writes README.md (Korean), README.ja.md and README.en.md from the same text and figures as the page.
import * as d from "./data.mjs";

const tests = { "samples/sql/ledger-twin.sql": "samples/sql/ledger-twin.test.sql", "samples/lib/availability-store.mjs": "samples/tests/availability-store.test.mjs", "samples/lib/web-login-link.ts": "samples/tests/web-login-link.test.mjs" };
export const readmeName = (t) => t.dir ? `README.${t.lang}.md` : "README.md";

export function readme(t, langs) {
  const w = t.readme, row = (a) => `| ${a.join(" | ")} |`, q = (s) => s.replace(/"/g, "&quot;");
  const img = (name, alt) => `![${alt}](docs/img/${name}-${t.lang}.webp)`, para = (list) => list.join("\n\n"), page = `${d.site + t.dir}life-hub/`;
  return `${img("cover", t.h1)}

${langs.map((l) => l === t ? `**${l.name}**` : `[${l.name}](${readmeName(l)})`).join(" / ")}

# ${t.by}

**${t.h1}**

${para(t.lead)}

**[${w.site}](${d.site + t.dir})**. ${w.siteNote}

> ${w.note}

## ${t.doors[0]}

${row(t.worlds.map((x) => x.topic))}
${row(t.worlds.map(() => "---"))}
${row(t.worlds.map((x, i) => `<a href="${page}#${d.worlds[i][0]}"><img src="docs/img/${d.worlds[i][0]}.webp" width="200" alt="${q(x.alt)}"></a>`))}
${row(t.worlds.map((x) => x.line))}

## ${t.numbers.h}

${row(["", ""])}
${row(["---", "---"])}
${t.numbers.rows.map(([a, b, note]) => row([a, `**${b}**${note ? ` (${note})` : ""}`])).join("\n")}

## ${t.casesH}

${[["gap", t.gap], ["notes", t.demo], ...t.cases.map((c) => [c.id, c])].map(([id, c]) => `- **[${c.h}](${page}#${id})**<br>${c.line}`).join("\n")}

## ${t.choices.h}

${row(["", t.choices.got, t.choices.cost])}
${row(["---", "---", "---"])}
${t.choices.rows.map(([a, got, cost, code]) => row([`**${a}**`, got, cost + (code ? ` [${w.code}](${code}), [${w.test}](${tests[code]})` : "")])).join("\n")}

## ${t.flow.h}

${img("flow", t.flow.mid.join(". "))}

${row([w.stackH, ""])}
${row(["---", "---"])}
${w.stack.map(row).join("\n")}

## ${t.making.h}

${para([t.making.p, t.making.checks])}

## ${t.nextH}

${t.next.map((x) => `- ${x}`).join("\n")}

## ${w.run}

\`\`\`sh
npm test
\`\`\`

${w.runNote}

${w.samples.map(([f, x]) => `- [${f.split("/").pop()}](${f}): ${x} ([${w.test}](${tests[f]}))`).join("\n")}

## ${w.method}

${t.source}

## ${w.rights}

${t.rights} ${w.reuse}
`;
}
