![I hated filling in my budget, so I made an app](docs/img/cover-en.webp)

[한국어](README.md) / [日本語](README.ja.md) / **English**

# Jiseop Kim

**I hated filling in my budget, so I made an app**

I studied economics, and I’m now looking for a job in Japan.

My app, Life Hub, reads my payment notifications and keeps the budget for me. It also reminds me when applications are due. I’ve used it every day since October 2026, and I keep fixing it as I go.

**[See the website](https://wltjq007.github.io/Jiseop-Kim/en/)**. You can see each theme’s screen up close.

> This repository is an introduction. It has the screens, the structure and some of the code; the full code is private. The app is in Korean, and every company, shop, amount and date on the screens is made up.

## What I use Life Hub for

| Spending | Job hunting | Schedule | Interviews and study |
| --- | --- | --- | --- |
| <a href="https://wltjq007.github.io/Jiseop-Kim/en/life-hub/#money"><img src="docs/img/money.webp" width="200" alt="Spending screen in the Re:Zero theme. A sheet on the wall shows 51,395 yen spent, 38,605 yen left, a line chart against the budget and a pie chart by category"></a> | <a href="https://wltjq007.github.io/Jiseop-Kim/en/life-hub/#job"><img src="docs/img/job.webp" width="200" alt="Job hunting screen in the Oregairu theme. A large comic panel shows the company due in two days, and four other companies sit in smaller panels"></a> | <a href="https://wltjq007.github.io/Jiseop-Kim/en/life-hub/#plan"><img src="docs/img/plan.webp" width="200" alt="Schedule screen in the Your Name theme. Below the calendar, the plans for 29 December are listed by importance"></a> | <a href="https://wltjq007.github.io/Jiseop-Kim/en/life-hub/#talk"><img src="docs/img/talk.webp" width="200" alt="Interview screen in the fourth theme. With no artwork, a marble wall holds today’s question and a list of prepared answers"></a> |
| Payment alerts become budget entries | The most urgent company moves to the top | Job deadlines and my interviews share one calendar | I practise answers and vocabulary bit by bit |

## In numbers

|  |  |
| --- | --- |
| Entries from a notification or ChatGPT | **335 of 347** (in 12 weeks) |
| From paying to being in the budget | **81 seconds** (median) |
| Duplicate notifications skipped | **133** |
| Openings with deadlines collected | **385** (from 257 companies) |
| Tests run on the latest version | **2,220** (version 0.4.48) |

## Where I got stuck

- **[Automatic entries stopped for 11 days](https://wltjq007.github.io/Jiseop-Kim/en/life-hub/#gap)**<br>The app didn’t tell me it had stopped. I told ChatGPT what I spent and it went in that way.
- **[Copy the notifications as they are, and the budget is wrong](https://wltjq007.github.io/Jiseop-Kim/en/life-hub/#notes)**<br>One payment sent two notifications, and top-ups were mixed in too.
- **[The free plan covers 5GB. I used 15.65GB](https://wltjq007.github.io/Jiseop-Kim/en/life-hub/#egress)**<br>The server and the app kept rereading lists that hadn’t changed.
- **[There was no backup at all](https://wltjq007.github.io/Jiseop-Kim/en/life-hub/#backup)**<br>Now every nightly copy is restored as a test, and kept only if the contents match.
- **[Alerts had stopped, and I didn’t notice for days](https://wltjq007.github.io/Jiseop-Kim/en/life-hub/#expire)**<br>My phone’s registration had expired, but the app said everything was fine.

## Why it’s built this way, and what it costs

|  | Good | Cost |
| --- | --- | --- |
| **Read payment notifications on the phone, not the bank** | Cards and mobile payments come in the same way. | No notification means no entry. That happened with PayPay, so I added entry by photo. |
| **Catch late duplicate notifications in the database** | Whether I use the app or ChatGPT, the check happens in one place. Skipped entries are kept, so a mistake can be undone. | It only compares entries from the same date, so a pair on either side of midnight gets through. The tests list this as a known limit. [Code](samples/sql/ledger-twin.sql), [test](samples/sql/ledger-twin.test.sql) |
| **One codebase for the app and the website** | Fix a screen once and both change. | Reading notifications and the widgets had to be built separately for Android, and the web package once went over its size limit. |
| **Download the job list only when it changes** | A screen left open went from 60 downloads an hour to 0. | If a change signal is missed, the list can be out of date. So it downloads again when I come back after more than six hours. [Code](samples/lib/availability-store.mjs), [test](samples/tests/availability-store.test.mjs) |

## How it fits together

![Supabase. 12 Edge Functions read the amount and shop and remove duplicates. Entries are stored in PostgreSQL, where only I can read mine (RLS).](docs/img/flow-en.webp)

| Built with |  |
| --- | --- |
| Screens | Next.js 15, React 19, TypeScript |
| Android | Capacitor 8, Java |
| Server | Supabase (PostgreSQL, RLS, 12 Edge Functions, Cron) |
| ChatGPT | MCP server on a Worker |
| Tests | Node’s built-in test runner, Playwright, PGlite |

## I wrote the code with AI

AI wrote the screens, the server code and the tests. I decided what to build, what each screen shows first and how far the automation goes. Using it every day, finding what’s wrong and deciding how to fix it is my part too.

For version 0.4.48 I ran 2,220 tests. A script also pressed the real buttons to check 360 things and opened screens 138 times.

## What’s still missing

- A warning from the app when payment notifications stop for a few days
- Restoring a full backup to a brand-new server
- Measuring how often the categories are right and how much time it saves

## Running the code

```sh
npm test
```

With Node 22.18 or later there’s nothing to install. `npm run build` rebuilds the web pages and READMEs from the text and numbers in `site/`.

- [ledger-twin.sql](samples/sql/ledger-twin.sql): Catching late duplicate notifications ([test](samples/sql/ledger-twin.test.sql))
- [availability-store.mjs](samples/lib/availability-store.mjs): Downloading the job list only when it changes ([test](samples/tests/availability-store.test.mjs))
- [web-login-link.ts](samples/lib/web-login-link.ts): Signing in by pasting the link from the email ([test](samples/tests/web-login-link.test.mjs))

## How I counted

Figures for the budget and openings were counted in the app’s database on 30 December 2026; the budget covers entries up to 29 December. Transfers and top-ups count as entries. Payment times arrive to the minute, so 81 seconds is slightly longer than the real figure. Tests were counted in the private repository at version 0.4.48, the same day.

## Rights

The characters and works in the themes belong to their respective owners. This app is for my own use and has no connection with them. Please ask me before using the code or screens.
