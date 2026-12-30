![I hated filling in my budget, so I made an app](docs/img/cover-en.webp)

[한국어](README.md) / [日本語](README.ja.md) / **English**

# I hated filling in my budget, so I made an app

Hi, I’m Jiseop Kim. I live in Japan and I’m looking for a job here.

Life Hub reads my payment notifications and keeps the budget for me. It also reminds me when applications are due. I’ve used it every day since October 2026, and I keep fixing it as I go.

**[See the website](https://wltjq007.github.io/Jiseop-Kim/en/)**. You can see each theme’s screen up close.

> This repository is an introduction. It has the screens, the structure and some of the code; the full code is private. The app is in Korean, and every company, shop, amount and date on the screens is made up.

## The 30-second version

|  |  |
| --- | --- |
| **Problem** | I had to open each card and payment app separately, and copy recruiters’ emails into Excel. |
| **What I did** | I planned it alone: what to build, what each screen shows first, and what to fix. AI wrote the code. |
| **Result** | In 12 weeks, 335 of 347 budget entries (97%) came in through a notification or ChatGPT. |

## Screens

The app has four themes and three designs to mix. Here I picked one design for each theme.

| Spending | Job hunting | Schedule | Interviews and study |
| --- | --- | --- | --- |
| <img src="docs/img/money.webp" width="200" alt="Spending screen in the Re:Zero theme. A sheet on the wall shows 51,395 yen spent, 38,605 yen left, a line chart against the budget and a pie chart by category"> | <img src="docs/img/job.webp" width="200" alt="Job hunting screen in the Oregairu theme. A large comic panel shows the company due in two days, and four other companies sit in smaller panels"> | <img src="docs/img/plan.webp" width="200" alt="Schedule screen in the Your Name theme. Below the calendar, the plans for 29 December are listed by importance"> | <img src="docs/img/talk.webp" width="200" alt="Interview screen in the fourth theme. With no artwork, a marble wall holds today’s question and a list of prepared answers"> |
| Re:Zero theme<br>Paper on the wall | Oregairu theme<br>Comic | Your Name theme<br>Notebook | The fourth theme<br>Paper on the wall |

## Automatic entries stopped for 11 days

From 20 to 30 November not a single payment notification arrived, and the app didn’t tell me it had stopped. I told ChatGPT what I spent and it went in that way. Notifications came back on 1 December.

Each small block is one entry. 335 came in through a notification or ChatGPT, and 12 came in some other way.

![No notifications from 20 to 30 November](docs/img/dots-en.webp)

## Copy the notifications as they are, and the budget is wrong

One payment can send two notifications, and topping up a balance isn’t spending.

![Copy the notifications as they are, and the budget is wrong](docs/img/demo-en.webp)

## Where I got stuck

### The free plan covers 5GB. I used 15.65GB

The server was rereading 5,350 rows of job history every two minutes, and the app was downloading every opening again each minute. Now the server checks only unfinished jobs, every ten minutes, and the app downloads the list once a day and when an opening changes. I’m still measuring a full month.

Code: [availability-store.mjs](samples/lib/availability-store.mjs), [test](samples/tests/availability-store.test.mjs)

### There was no backup at all

The free plan has no automatic backups, so two and a half months of records existed on one server and nowhere else. Now a copy is taken and encrypted every night at nine. It’s restored into a temporary database first, and kept only if the contents match. Another copy goes to Google Drive.

### Alerts had stopped, and I didn’t notice for days

My phone’s registration for alerts had expired while the app said everything was fine. Now the app registers again by itself when I open it, and my phone tells me if it’s refused. My PC also checks the expiry date and the last backup every three hours.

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

I studied economics. AI wrote the screens, the server code and the tests, and helped me track down errors.

I decided what to build and how far the automation goes. Using it every day, finding what’s wrong and deciding how it should be fixed is my part too.

For version 0.4.48 I ran 2,220 tests. A script also pressed the real buttons to check 360 things and opened screens 138 times.

## What I changed after using it

- **Unclear entries waited until I pressed confirm**<br>Unconfirmed ones kept being left behind, so now everything is saved straight away and I fix mistakes later.
- **Every plan for the day was listed**<br>The important ones got lost, so it shows a few and folds away the rest.
- **There was a widget for interview prep**<br>The text was so long that even I stopped reading it. I took it out.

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
