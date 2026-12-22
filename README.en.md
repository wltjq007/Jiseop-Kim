![I hated filling in my budget, so I made an app](docs/img/cover-en.webp)

[한국어](README.md) / [日本語](README.ja.md) / **English**

# I hated filling in my budget, so I made an app

Hi, I’m Jiseop Kim. I live in Japan and I’m looking for a job here.

Life Hub reads my payment notifications and keeps the budget for me. It also reminds me when applications are due. I’ve used it every day since October 2026, and I keep fixing it as I go.

**[See the website](https://wltjq007.github.io/Jiseop-Kim/en/)**. You can switch themes and look up the numbers in each chart.

> This repository is an introduction. It has the screens, the structure and some of the code; the full code is private. The app is in Korean, and every company, amount and date on the screens is made up.

## The 30-second version

|  |  |
| --- | --- |
| **Problem** | I had to open each card and payment app separately, and copy recruiters’ emails into Excel. |
| **What I did** | I planned it alone: what to build, what each screen shows first, and what to fix after using it. AI wrote the code. |
| **Result** | In two and a half months, 311 of 323 budget entries (96%) came in through a notification or ChatGPT. |

## Screens

| Can I still spend this month? | Which application is most urgent? | Job deadlines and my interviews, on one calendar |
| --- | --- | --- |
| <img src="docs/img/expenses.webp" width="220" alt="Spending screen in the Your Name theme: 88,280 yen spent this month, 31,720 yen left, and a pie chart by category"> | <img src="docs/img/career.webp" width="220" alt="Career screen in the Yorushika theme, with tomorrow’s online test shown as the thing to do now"> | <img src="docs/img/calendar.webp" width="220" alt="Calendar screen in the Oregairu theme, with a week of deadlines and tests listed by day"> |

I copied every email from recruiters into Excel. Now I tell ChatGPT, it goes into the app, and the one thing that can’t wait moves to the top.

My application essays and interview answers are in here too. There are 99 of them so far.

Of the 463 entries in my budget, 164 are in Korean won. An app that only handles yen would miss all of those. Mine keeps won as won and converts only the total to yen.

![Home screens in six themes](docs/img/themes-strip.webp)

Pick a theme and the colours and art change together. These are six of the eight.

## 323 entries in two and a half months

Each dot is one entry. 311 came in through a notification or ChatGPT, and 12 came in some other way.

![No notifications from 20 to 30 November](docs/img/dots-en.webp)

The median time from paying to being recorded was 83 seconds. The app skipped 132 notifications as duplicates. I haven’t measured how much time it saves me or how often the categories are right.

## Why ChatGPT entries went up in November

In mid-November I switched from my Korean card to PayPay. But PayPay didn’t always send a notification when I paid, and without one the app has nothing to read.

So I made a home screen widget that lets me record a payment from a picture of the payment screen.

1. **Take a screenshot** PayPay’s “payment complete” screen is enough
2. **Send it from the home screen widget** No waiting for a PayPay notification
3. **It goes straight into the budget** No copying out the shop or the amount

| Recorded by a notification alone |  |
| --- | --- |
| Korean card | 97% (215 of 222) |
| PayPay | 34% (31 of 90) |

The 90 PayPay entries include payments from the 11 days when no notifications came at all, and single payments I split between food and another category.

A notification can still turn up after I’ve sent the picture. If the same amount was already recorded that day within 30 minutes, the late one is left out of the total.

## Copy the notifications as they are, and the budget is wrong

One payment can send two notifications, and topping up a balance isn’t spending. Here is what the app does with four of them.

![Copy the notifications as they are, and the budget is wrong](docs/img/demo-en.webp)

When two notifications arrive, the app keeps the one with the shop’s name. It doesn’t matter which came first.

Convenience stores and online shops stay “uncategorised”, because there’s no way to know what I bought. Fixing a wrong category turned out to be more work than typing it in.

## What I changed after using it

- **Unclear entries waited until I pressed confirm**<br>Unconfirmed ones kept being left behind, so since 17 November everything is saved straight away. I fix mistakes later.
- **There was a widget for interview prep**<br>The text was so long that even I stopped reading it. I took it out.
- **Interview rehearsals and statistics for each hiring stage were on the list**<br>I didn’t think I’d use them, so I didn’t build them. Instead, my answers are grouped under 12 topics that come up often in interviews.

## I measured the screens again and found text that’s hard to read

The web accessibility standard (WCAG AA) asks for a contrast of at least 4.5:1 between text and background. Three places in the app fall short. On the right is how I plan to fix them; the app doesn’t have these changes yet.

|  | Now | Planned |
| --- | --- | --- |
| Morning briefing title | 1.1:1 | 5.6:1 |
| Selected tab | 1.6:1 | 10.0:1 |
| Compared with last month | 2.2:1 | 8.6:1 |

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

### How it changed in two and a half months

- 10/7 Payment notifications saved to the budget
- 11/4 Alerts for new openings and deadlines
- 11/16 Interview answers by topic, monthly bills set up automatically
- 11/17 Entries saved without pressing confirm
- 11/21 Quick entry from the home screen, by text or photo
- 11/24 Payments recorded by both a notification and ChatGPT counted once
- 12/11 A rebuilt search for openings

Before putting version 0.4.40 on the web, I ran 2,121 unit tests and opened 192 screen combinations at phone and computer widths to look for anything cut off or overlapping.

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

Figures for the budget, openings and server jobs were counted in the app’s database on 21 December 2026. Transfers and top-ups count as entries. Payment times arrive to the minute, so 83 seconds is slightly longer than the real figure. Shares by payment method use the same 323 entries, minus 11 paid in cash or other ways. Dates of changes are when they reached the database. Tests were counted in the private repository at version 0.4.40, 12 December 2026.

## Rights

The characters and works in the themes belong to their respective owners. This app is for my own use and has no connection with them. Please ask me before using the code or screens.
