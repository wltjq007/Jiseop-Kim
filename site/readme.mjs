// Writes README.md (Korean), README.ja.md and README.en.md from the same text and figures as the page.
import * as d from "./data.mjs";

const words = {
  ko: {
    site: "웹사이트에서 보기", siteNote: "테마를 바꿔 보고, 그래프의 수치를 하나씩 확인할 수 있습니다.",
    note: "이 저장소는 소개용입니다. 화면, 구조, 대표 코드만 담았고 전체 코드는 비공개입니다. 화면 속 회사, 금액, 일정은 모두 지어낸 값입니다.",
    numbers: "숫자로 보기", themes: "테마는 8개이고, 고르면 색과 그림이 함께 바뀝니다. 아래는 그중 6개입니다.", themesAlt: "여섯 가지 테마의 홈 화면",
    structure: "구조", tech: ["부분", "사용한 기술"],
    stack: [["화면", "Next.js 15, React 19, TypeScript"], ["Android", "Capacitor 8, Java (위젯 5종, 결제 알림, 푸시)"], ["서버", "Supabase: PostgreSQL, 행 단위 접근 제어(RLS), Edge Function 12개, Cron"], ["ChatGPT 연동", "Worker에서 도는 MCP 서버, 도구 6개"], ["테스트", "Node 내장 테스트, Playwright, PGlite"]],
    code: "코드", test: "테스트", run: "대표 코드 실행하기", runNote: "Node 22.18 이상이면 설치할 것 없이 바로 돌아갑니다. `npm run build`는 `site/`의 글과 수치로 웹페이지와 README를 다시 만듭니다.",
    rights: "권리", reuse: "코드와 화면을 다시 쓰려면 먼저 물어봐 주세요.", method: "수치를 센 방법",
  },
  ja: {
    site: "Webサイトで見る", siteNote: "テーマを切り替えたり、グラフの数値をひとつずつ確かめたりできます。",
    note: "このリポジトリは紹介用です。画面、構成、代表的なコードだけを収め、全体のコードは非公開です。画面は韓国語版で、会社名、金額、予定はすべて架空のものです。",
    numbers: "数字で見る", themes: "テーマは8種類で、選ぶと色と絵が一緒に変わります。下はそのうちの6種類です。", themesAlt: "6種類のテーマのホーム画面",
    structure: "構成", tech: ["部分", "使った技術"],
    stack: [["画面", "Next.js 15、React 19、TypeScript"], ["Android", "Capacitor 8、Java（ウィジェット5種、決済通知、プッシュ）"], ["サーバー", "Supabase：PostgreSQL、行単位のアクセス制御（RLS）、Edge Function 12個、Cron"], ["ChatGPT連携", "Workerで動くMCPサーバー、ツール6個"], ["テスト", "Node標準のテスト、Playwright、PGlite"]],
    code: "コード", test: "テスト", run: "代表的なコードを動かす", runNote: "Node 22.18以上なら、何もインストールせずに動きます。`npm run build`は、`site/`の文章と数値からWebページとREADMEを作り直します。",
    rights: "権利", reuse: "コードや画面を再利用する場合は、先にご連絡ください。", method: "数値の数え方",
  },
  en: {
    site: "See it on the website", siteNote: "Switch themes and look up each figure in the charts.",
    note: "This repository is a showcase. It holds screens, structure and sample code; the full code is private. The app’s interface is in Korean, and every company, amount and event on the screens is made up.",
    numbers: "In numbers", themes: "There are eight themes, each with its own colours and art. Six are shown here.", themesAlt: "Home screens in six themes",
    structure: "Structure", tech: ["Part", "Built with"],
    stack: [["Screens", "Next.js 15, React 19, TypeScript"], ["Android", "Capacitor 8, Java (five widgets, payment notifications, push)"], ["Server", "Supabase: PostgreSQL, row-level security, 12 Edge Functions, Cron"], ["ChatGPT", "MCP server on a Worker, 6 tools"], ["Tests", "Node’s built-in test runner, Playwright, PGlite"]],
    code: "Code", test: "test", run: "Run the sample code", runNote: "With Node 22.18 or later there is nothing to install. `npm run build` regenerates the web pages and READMEs from the text and figures in `site/`.",
    rights: "Rights", reuse: "Please ask before reusing the code or screens.", method: "How the figures were counted",
  },
};
const tests = { "samples/lib/availability-store.mjs": "samples/tests/availability-store.test.mjs", "samples/lib/web-login-link.ts": "samples/tests/web-login-link.test.mjs" };
export const readmeName = (t) => t.dir ? `README.${t.lang}.md` : "README.md";

export function readme(t, langs) {
  const w = words[t.lang], url = d.site + t.dir, plain = (s) => s.replace(/&nbsp;/g, " "), row = (a) => `| ${a.join(" | ")} |`;
  const img = (name, alt) => `![${alt}](docs/img/${name}-${t.lang}.webp)`;
  return `${img("cover", "Jiseop Life Hub")}

${langs.map((l) => l === t ? `**${l.name}**` : `[${l.name}](${readmeName(l)})`).join(" · ")}

# ${plain(t.h1)}

${t.lead}

**[${w.site}](${url})** · ${w.siteNote}

${row(t.facts.map((f) => f[0]))}
${row(t.facts.map(() => "---"))}
${row(t.facts.map((f) => f[1]))}

> ${w.note}

## ${t.numbers.h}

${t.numbers.p}

${img("weekly", t.weekly.title)}

${row([...t.entry])}
${row(t.entry.map(() => "---:"))}
${row(d.entry.map((n) => `${t.count(n)} (${Math.round(n / d.entry.reduce((a, b) => a + b, 0) * 100)}%)`))}

${t.stats.map(([n, p]) => `- **${n}** · ${p}`).join("\n")}

${t.unmeasured}

## ${t.screensH}

${row(t.shots.slice(0, 3).map((s) => s[0]))}
${row(["---", "---", "---"])}
${row(["expenses", "career", "calendar"].map((f, i) => `<img src="docs/img/${f}.webp" width="260" alt="${t.shots[i][2].replace(/"/g, "&quot;")}">`))}
${row(t.shots.slice(0, 3).map((s) => s[1]))}

${w.themes}

![${w.themesAlt}](docs/img/themes.webp)

<details>
<summary>${t.shots[4][0]}</summary>

<img src="docs/img/desktop.webp" width="720" alt="${t.shots[4][2].replace(/"/g, "&quot;")}">

</details>

## ${w.structure}

${img("flow", t.flowH)}

${row(w.tech)}
${row(["---", "---"])}
${w.stack.map(row).join("\n")}

### ${t.rulesH}

${t.rules.map(([h, p]) => `- **${h}** · ${p}`).join("\n")}

## ${t.casesH}

${t.cases.map((c, i) => `### ${i + 1}. ${c.h}

${c.dl.map((x, k) => `- **${t.dt[k]}:** ${x}`).join("\n")}${c.code ? `\n- **${w.code}:** [${c.code.split("/").pop()}](${c.code}) ([${w.test}](${tests[c.code]}))` : ""}`).join("\n\n")}

## ${t.work.h}

${t.work.p}

${row(t.work.roles.map((r) => r[0]))}
${row(["---", "---"])}
${t.work.roles[0][1].map((x, i) => row([x, t.work.roles[1][1][i]])).join("\n")}

<p>${[["commits", `${t.commits.title}. ${t.commits.note(d.commitTotals)}`], ["tests", `${t.tests.title}. ${t.tests.note}`]].map(([n, alt]) => `<img src="docs/img/${n}-${t.lang}.webp" width="49%" alt="${alt}">`).join(" ")}</p>

### ${t.checksH}

${t.checks.map(([n, p]) => `- **${n}** · ${p}`).join("\n")}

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
