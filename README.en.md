![Jiseop Life Hub](docs/img/cover-en.webp)

[한국어](README.md) · [日本語](README.ja.md) · **English**

# About 90 seconds after I pay, the ledger is already written

Life Hub is a personal app that keeps my spending and my job search in one place and removes the typing. It began with my own trouble: living in Japan, looking for a job, and paying in two currencies. I use it every day and keep fixing it.

**[See it on the website](https://wltjq007.github.io/Jiseop-Kim/en/)** · Switch themes and look up each figure in the charts.

| Form | Period | My part | Built with |
| --- | --- | --- | --- |
| Android app, web app, five home screen widgets | In daily use since October 2026 | Planning, requirements, screen structure, testing, operation (solo) | Generative AI, Next.js, Supabase, Capacitor |

> This repository is a showcase. It holds screens, structure and sample code; the full code is private. The app’s interface is in Korean, and every company, amount and event on the screens is made up.

## 311 of 323 records never needed the input screen

These are all the records added to the ledger between October 8, 2026, when automatic recording began, and December 21, split by how they came in.

![Records added to the ledger each week](docs/img/weekly-en.webp)

| Automatic, from notifications | Told to the AI in text or photos | Typed in, and other |
| ---: | ---: | ---: |
| 246 records (76%) | 65 records (20%) | 12 records (4%) |

- **83 seconds** · Median time from payment to record
- **132** · Notifications recognised as the same payment and not counted twice
- **565** · Postings collected from the official pages of 377 companies
- **99** · Application and interview answers saved for reuse

I have not measured the time saved, how often the category is right, or how other people would find the app.

## Each screen answers one question

| How much more can I spend this month? | What should I do first? | What’s on this week? |
| --- | --- | --- |
| <img src="docs/img/expenses.webp" width="260" alt="Spending screen in the Your Name theme. 88,280 yen spent this month, 31,720 yen left, with a donut chart by category"> | <img src="docs/img/career.webp" width="260" alt="Career screen in the Yorushika theme. Tomorrow's web test is shown as the thing to do now"> | <img src="docs/img/calendar.webp" width="260" alt="Calendar screen in the Oregairu theme. A week of deadlines and tests, day by day"> |
| It leads with the share of the budget used and what is left, then breaks spending down by category. | It picks the single most urgent item across all my applications and puts it on top. | Posting deadlines sit alongside my own interviews and tests. Each posting shows whether it was confirmed on the official page. |

There are eight themes, each with its own colours and art. Six are shown here.

![Home screens in six themes](docs/img/themes.webp)

<details>
<summary>The same screens on a computer</summary>

<img src="docs/img/desktop.webp" width="720" alt="Home screen in the Your Name theme at desktop width, with a city at dusk on both sides">

</details>

## Structure

![Records travel along four paths](docs/img/flow-en.webp)

| Part | Built with |
| --- | --- |
| Screens | Next.js 15, React 19, TypeScript |
| Android | Capacitor 8, Java (five widgets, payment notifications, push) |
| Server | Supabase: PostgreSQL, row-level security, 12 Edge Functions, Cron |
| ChatGPT | MCP server on a Worker, 6 tools |
| Tests | Node’s built-in test runner, Playwright, PGlite |

### Rules the automation follows

- **The surer notification wins, not the first** · One payment can trigger two notifications. The approval notice that names the shop takes priority, whatever the order.
- **Moving money is not spending** · Top-ups, transfers and currency exchange are recorded separately from spending.
- **Unknown stays unknown** · Convenience stores and online malls sell everything, so they stay “uncategorised”. A wrong guess takes more work than typing.

## Five problems that stopped me

### 1. I used 15.65GB in a month on a 5GB free plan

- **Cause:** Every two minutes, a server job reread all 5,350 rows of its own processing history. The app also downloaded the whole posting list again every 60 seconds and on every return to the screen.
- **Fix:** The server job now reads only unfinished work, every 10 minutes. The app downloads the list once a day, shares it between screens, and fetches again only when a posting changes.
- **Result:** A test that simulates the passing of time confirmed the app’s request count. A full month of real usage after the fix is still being measured.
- **Code:** [availability-store.mjs](samples/lib/availability-store.mjs) ([test](samples/tests/availability-store.test.mjs))

### 2. Automatic recording stopped for 11 days, and I didn’t notice right away

- **Cause:** From November 20 to 30, not one payment notification reached the server. The app gave no sign of it.
- **Fix:** I kept recording by telling the AI, and automatic recording resumed on December 1.
- **Result:** Having more than one way in paid off. An alert for “nothing is arriving” is on my list of next steps.

### 3. The web package was over the size limit

- **Cause:** Old theme art and duplicate fonts that nothing used were still in the web package.
- **Fix:** I traced the code to find 1,182 files no web screen asks for, and left them out of the web package only. The originals were kept.
- **Result:** It went live at 243MiB. Opening screens 328 times across the themes showed no missing image.

### 4. Over 40% of the database was job logs

- **Cause:** Every run of a scheduled job left a log entry, and nothing removed them.
- **Fix:** Only the last seven days are kept now, with a daily automatic cleanup.
- **Result:** The database went from 206MB to 120MB. The free space was expected to run out in about 4 months; now it is about 13.

### 5. The email link didn’t sign me in on the web

- **Cause:** The site sits behind a ChatGPT sign-in. When the mail app opened the link in another browser, the sign-in details in the address were lost on the way through.
- **Fix:** I added a field for pasting the link into the browser already in use. It refuses addresses from other services and other kinds of links.
- **Result:** All 11 sign-in and offline checks passed on a mock server.
- **Code:** [web-login-link.ts](samples/lib/web-login-link.ts) ([test](samples/tests/web-login-link.test.mjs))

## AI writes the code. I make the decisions

I majored in economics, not programming. So I put my time into deciding what to solve and what counts as done.

| What I did | What generative AI did |
| --- | --- |
| Turned everyday trouble into requirements | Wrote the code for screens and processing |
| Chose what each screen shows, and in what order | Connected the database and notifications |
| Drew the line between what to automate and what not to | Investigated possible causes of errors |
| Used it with real data, found errors and set the conditions for fixing them | Wrote the automated tests |

<p><img src="docs/img/commits-en.webp" width="49%" alt="Commits per week. 349 in total: Codex 189, Claude Code 157, myself 3"> <img src="docs/img/tests-en.webp" width="49%" alt="Number of test files. From 15 to 222 in a little over two months"></p>

### Checked before release

- **2,121** · Unit tests, all passed
- **192** · Screen combinations with no overflow, overlap or errors: 6 screens, phone and desktop widths, 8 themes, signed in and out
- **328** · Screen openings with no missing image
- **11** · Sign-in and offline checks, all passed (mock server)

## Run the sample code

```sh
npm test
```

With Node 22.18 or later there is nothing to install. `npm run build` regenerates the web pages and READMEs from the text and figures in `site/`.

## How the figures were counted

Ledger, posting and job figures were counted in the app’s database on December 21, 2026. Record counts include transfers and top-ups. Payment times arrive by the minute, so 83 seconds is slightly longer than the real figure. Commits, test files and lines of code were counted in the private repository at version 0.4.40 (December 12, 2026).

## Rights

The characters and works in the themes belong to their respective owners. This is a personal project with no connection to them. Please ask before reusing the code or screens.
