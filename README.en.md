![I hated filling in my budget, so I made an app](docs/img/cover-en.webp)

[한국어](README.md) / [日本語](README.ja.md) / **English**

# I hated filling in my budget, so I made an app

Hi, I’m Jiseop Kim. I live in Japan and I’m looking for a job here.

Life Hub reads my payment notifications and keeps the budget for me. It also reminds me when applications are due. I’ve used it every day since October 2026, and I keep fixing it as I go.

**[See the website](https://wltjq007.github.io/Jiseop-Kim/en/)**. You can switch themes and look up the numbers in each chart.

> This repository is an introduction. It has the screens, the structure and some of the code; the full code is private. The app is in Korean, and every company, amount and date on the screens is made up.

## Screens

| Can I still spend this month? | Which application is most urgent? | Job deadlines and my interviews, on one calendar | What changed since last month? |
| --- | --- | --- | --- |
| <img src="docs/img/expenses.webp" width="220" alt="Spending screen in the Your Name theme: 88,280 yen spent this month, 31,720 yen left, and a pie chart by category"> | <img src="docs/img/career.webp" width="220" alt="Career screen in the Yorushika theme, with tomorrow’s online test shown as the thing to do now"> | <img src="docs/img/calendar.webp" width="220" alt="Calendar screen in the Oregairu theme, with a week of deadlines and tests listed by day"> | <img src="docs/img/analysis.webp" width="220" alt="Income and spending screen in the Re:Zero theme, with monthly bars and a breakdown by category"> |

I copied every email from recruiters into Excel. Now I tell ChatGPT, it goes into the app, and the one thing that can’t wait moves to the top.

My application essays and interview answers are in here too. There are 99 of them so far.

Of the 463 entries in my budget, 164 are in Korean won. An app that only handles yen would miss all of those. Mine keeps won as won and converts only the total to yen.

![Home screens in six themes](docs/img/themes-strip.webp)

Pick a theme and the colours and art change together. These are six of the eight.

## 323 entries in two and a half months

Each dot is one entry. 311 came in through a notification or ChatGPT, and 12 came in some other way.

![No notifications from 20 to 30 November](docs/img/dots-en.webp)

The median time from paying to being recorded was 83 seconds. The app skipped 132 notifications as duplicates. I haven’t measured how much time it saves me or how often the categories are right.

## Copy the notifications as they are, and the budget is wrong

One payment can send two notifications, and topping up a balance isn’t spending. Here is what the app does with four of them.

![Copy the notifications as they are, and the budget is wrong](docs/img/demo-en.webp)

When two notifications arrive, the app keeps the one with the shop’s name. It doesn’t matter which came first.

Convenience stores and online shops stay “uncategorised”, because there’s no way to know what I bought. Fixing a wrong category turned out to be more work than typing it in.

## Where I got stuck

### The free plan covers 5GB. I used 15.65GB

Every two minutes the server was reading 5,350 rows of job history from the beginning. The app was also downloading the whole list of openings again every minute.

Now the server checks only unfinished jobs, every ten minutes. The app downloads the list once a day, and again if an opening changes. Tests confirm that the app makes fewer requests, but I’m still measuring a full month.

Code: [availability-store.mjs](samples/lib/availability-store.mjs), [test](samples/tests/availability-store.test.mjs)

### Automatic entries stopped for 11 days

From 20 to 30 November not a single payment notification reached the server. The app didn’t tell me it had stopped.

I told ChatGPT what I spent and it went in that way. Notifications came back on 1 December. I still haven’t built the part that warns me when they go quiet for a few days.

### The website was too big to publish

Old theme art and fonts I no longer used were still in the web package. I found 1,182 files that no web screen asks for and left them out of the web version only. The originals are still there.

Afterwards I opened screens in each theme 328 times. No pictures were missing.

### Over 40% of the database was job logs

Every server job leaves a log when it runs, and nothing was deleting them. Now only seven days are kept, and older ones go every day.

The free storage should now last about 13 months. Before that it was about four.

### The link in the email didn’t sign me in

The website sits behind a ChatGPT sign-in. If the mail app opened my link in a different browser, the sign-in details in the address got lost on the way.

So I added a box where I can paste the link into the browser I was already using. It refuses addresses from other sites. I checked 11 sign-in and offline items against a mock server.

Code: [web-login-link.ts](samples/lib/web-login-link.ts), [test](samples/tests/web-login-link.test.mjs)

## I wrote the code with AI

I studied economics, not programming. AI wrote the screens, the server code and the tests, and helped me track down errors.

I decided what to build, what each screen shows first and how far the automation goes. Using it every day, finding what’s wrong and deciding how it should be fixed is my part too.

![All 349 commits, in order](docs/img/commits-en.webp)

Before putting version 0.4.40 on the web, I ran 2,121 unit tests and opened 192 screen combinations at phone and computer widths to look for anything cut off or overlapping.

## How it fits together

![Supabase. 12 Edge Functions read the amount and shop and remove duplicates. Entries are stored in PostgreSQL, where only I can read mine (RLS).](docs/img/flow-en.webp)

| Built with |  |
| --- | --- |
| Screens | Next.js 15, React 19, TypeScript |
| Android | Capacitor 8, Java |
| Server | Supabase (PostgreSQL, RLS, 12 Edge Functions, Cron) |
| ChatGPT | MCP server on a Worker |
| Tests | Node’s built-in test runner, Playwright, PGlite |

## What’s still missing

- A warning from the app when payment notifications stop for a few days
- Watching someone else use it for the first time, to see where they get lost
- Measuring how often the categories are right and how much time it saves

## Running the code

```sh
npm test
```

With Node 22.18 or later there’s nothing to install. `npm run build` rebuilds the web pages and READMEs from the text and numbers in `site/`.

## How I counted

Figures for the budget, openings and server jobs were counted in the app’s database on 21 December 2026. Transfers and top-ups count as entries. Payment times arrive to the minute, so 83 seconds is slightly longer than the real figure. Commits, tests and lines of code were counted in the private repository at version 0.4.40, 12 December 2026.

## Rights

The characters and works in the themes belong to their respective owners. This app is for my own use and has no connection with them. Please ask me before using the code or screens.
