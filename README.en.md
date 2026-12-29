![I hated filling in my budget, so I made an app](docs/img/cover-en.webp)

[한국어](README.md) / [日本語](README.ja.md) / **English**

# I hated filling in my budget, so I made an app

Hi, I’m Jiseop Kim. I live in Japan and I’m looking for a job here.

Life Hub reads my payment notifications and keeps the budget for me. It also reminds me when applications are due. I’ve used it every day since October 2026, and I keep fixing it as I go.

**[See the website](https://wltjq007.github.io/Jiseop-Kim/en/)**. You can look up the numbers in each chart and see each theme’s screens up close.

> This repository is an introduction. It has the screens, the structure and some of the code; the full code is private. The app is in Korean, and every company, shop, amount and date on the screens is made up.

## The 30-second version

|  |  |
| --- | --- |
| **Problem** | I had to open each card and payment app separately, and copy recruiters’ emails into Excel. |
| **What I did** | I planned it alone: what to build, what each screen shows first, and what to fix after using it. AI wrote the code. |
| **Result** | In 12 weeks, 335 of 347 budget entries (97%) came in through a notification or ChatGPT. |

## Screens

The app has four themes and three designs to mix. Here I picked one design for each theme.

| Spending | Job hunting | Schedule | Interviews and study |
| --- | --- | --- | --- |
| <img src="docs/img/money.webp" width="200" alt="Spending screen in the Re:Zero theme. A sheet on the wall shows 51,395 yen spent, 38,605 yen left, a line chart against the budget and a pie chart by category"> | <img src="docs/img/job.webp" width="200" alt="Job hunting screen in the Oregairu theme. A large comic panel shows the company due in two days, and four other companies sit in smaller panels"> | <img src="docs/img/plan.webp" width="200" alt="Schedule screen in the Your Name theme. Below the calendar, the plans for 29 December are listed by importance"> | <img src="docs/img/talk.webp" width="200" alt="Interview screen in the fourth theme. With no artwork, a marble wall holds today’s question and a list of prepared answers"> |
| Re:Zero theme<br>Paper on the wall | Oregairu theme<br>Comic | Your Name theme<br>Notebook | The fourth theme<br>Paper on the wall |

**Can I still spend this month?**<br>I used to open my Korean card app, my Japanese card app and my mobile payment app, then add it all up in my head. Now I only look at this screen.

**Which application is most urgent?**<br>I copied every email from recruiters into Excel. Now I tell ChatGPT, it goes into the app, and the one thing that can’t wait moves to the top.

**Job deadlines and my interviews, on one calendar**<br>Every night the app goes through companies’ official recruiting pages and looks for new openings. Right now it holds 385 openings from 257 companies. On a crowded day it shows only the few that matter most. The rest open with a tap.

**Interview answers and vocabulary, a little every day**<br>My answers are grouped under 12 topics that come up often in interviews. With my application essays, there are 99 so far. The art in this theme shows a real actor, so I don’t publish it. I took these pictures with the app’s “hide pictures” setting on.

Of the 502 entries in my budget, 169 are in Korean won. An app that only handles yen would miss all of those. Mine keeps won as won and converts only the total to yen.

## 347 entries in 12 weeks

Each small block is one entry. 335 came in through a notification or ChatGPT, and 12 came in some other way.

![No notifications from 20 to 30 November](docs/img/dots-en.webp)

The median time from paying to being recorded was 81 seconds. The app skipped 133 notifications as duplicates. I haven’t measured how much time it saves me or how often the categories are right.

## Why ChatGPT entries went up in November

In mid-November I switched from my Korean card to PayPay. But PayPay didn’t always send a notification when I paid, and without one the app has nothing to read.

So I made a home screen widget that lets me record a payment from a picture of the payment screen.

1. **Take a screenshot** PayPay’s “payment complete” screen is enough
2. **Send it from the home screen widget** No waiting for a PayPay notification
3. **It goes straight into the budget** No copying out the shop or the amount

| Recorded by a notification alone |  |
| --- | --- |
| Korean card | 97% (217 of 224) |
| PayPay | 40% (42 of 105) |

The 105 PayPay entries include payments from the 11 days when no notifications came at all, and single payments I split between food and another category.

A notification can still turn up after I’ve sent the picture. If the same amount was already recorded that day within 30 minutes, the late one is left out of the total.

## Copy the notifications as they are, and the budget is wrong

One payment can send two notifications, and topping up a balance isn’t spending.

![Copy the notifications as they are, and the budget is wrong](docs/img/demo-en.webp)

When two notifications arrive, the app keeps the one with the shop’s name. It doesn’t matter which came first.

Convenience stores and online shops stay “uncategorised”, because there’s no way to know what I bought. Fixing a wrong category turned out to be more work than typing it in.

## What I changed after using it

- **Unclear entries waited until I pressed confirm**<br>Unconfirmed ones kept being left behind, so since 17 November everything is saved straight away. On 29 December I did the same for notes and emails that ChatGPT sums up. I fix mistakes later.
- **Every plan for the day was listed, and the important ones got lost**<br>It now shows the few that matter most and folds away the rest. I can also sort by time or company name.
- **There was a widget for interview prep**<br>The text was so long that even I stopped reading it. I took it out.
- **Interview rehearsals and statistics for each hiring stage were on the list**<br>I didn’t think I’d use them, so I didn’t build them. Instead, my answers are grouped under 12 topics that come up often in interviews.

## I measured the screens and found things to fix

I made a script that measures text size, alignment and the space between buttons. It went through all 36 detail pages in all four themes, and I looked at the pictures too. Here are three of the fixes from 30 December.

|  | Before | After |
| --- | --- | --- |
| **Bottom menu**<br>With seven slots it was easy to hit the one next door. I kept the four I use most and moved the rest under “more”. Each slot went from 55px to 76px wide. | <img src="docs/img/fix-nav-0.webp" width="220" alt="Bottom menu"> | <img src="docs/img/fix-nav-1.webp" width="220" alt="Bottom menu"> |
| **New openings**<br>Company names broke in the middle. The name now stays on one line, and if there’s no room the closing time moves down. | <img src="docs/img/fix-list-0.webp" width="220" alt="New openings"> | <img src="docs/img/fix-list-1.webp" width="220" alt="New openings"> |
| **All entries**<br>Amounts and buttons sat in different places, so each entry was tall. Lining them up made a month’s page 15% shorter. | <img src="docs/img/fix-rows-0.webp" width="220" alt="All entries"> | <img src="docs/img/fix-rows-1.webp" width="220" alt="All entries"> |

## Where I got stuck

### The free plan covers 5GB. I used 15.65GB

Every two minutes the server was reading 5,350 rows of job history from the beginning. The app was also downloading the whole list of openings again every minute.

Now the server checks only unfinished jobs, every ten minutes. The app downloads the list once a day, and again if an opening changes. Tests confirm that the app makes fewer requests, but I’m still measuring a full month.

Code: [availability-store.mjs](samples/lib/availability-store.mjs), [test](samples/tests/availability-store.test.mjs)

### Automatic entries stopped for 11 days

From 20 to 30 November not a single payment notification reached the server. The app didn’t tell me it had stopped.

I told ChatGPT what I spent and it went in that way. Notifications came back on 1 December. I still haven’t built the part that warns me when payment notifications go quiet for a few days.

### There was no backup at all

On 26 December I found out that the free plan has no automatic backups. Two and a half months of records existed on one server and nowhere else.

Now a copy is taken and encrypted every night at nine. It’s restored into a temporary database first, and kept only if every table has the same rows and contents. Another copy goes to Google Drive. I haven’t yet tried restoring everything to a brand-new server.

### Alerts had stopped, and I didn’t notice for days

On 22 December my phone’s registration for alerts expired. The server kept refusing it while the app said everything was fine. Nothing in the app or on the server was looking at the expiry date.

Now the app registers again by itself when I open it, and my phone tells me if it’s refused. My PC also checks the expiry date, stalled jobs, the database size and the last backup every three hours.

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

### How it changed in 12 weeks

- 10/7 Payment notifications saved to the budget
- 11/4 Alerts for new openings and deadlines
- 11/16 Interview answers by topic, monthly bills set up automatically
- 11/17 Entries saved without pressing confirm
- 11/21 Quick entry from the home screen, by text or photo
- 11/24 Payments recorded by both a notification and ChatGPT counted once
- 12/11 A rebuilt search for openings
- 12/26 Daily automatic backups and a health check
- 12/29 All screens rebuilt with four themes and three designs
- 12/30 Text and spacing fixed after measuring the screens

For version 0.4.48 I ran 2,220 tests. A script pressed the real buttons and checked 360 things, and opened screens 138 times to look for anything cut off or overlapping.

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
- Restoring a full backup to a brand-new server
- Measuring how often the categories are right and how much time it saves

## Running the code

```sh
npm test
```

With Node 22.18 or later there’s nothing to install. `npm run build` rebuilds the web pages and READMEs from the text and numbers in `site/`.

## How I counted

Figures for the budget, openings and server jobs were counted in the app’s database on 30 December 2026; the budget covers entries up to 29 December. Transfers and top-ups count as entries. Payment times arrive to the minute, so 81 seconds is slightly longer than the real figure. Shares by payment method use the same 347 entries, minus 18 paid in cash or other ways. Dates of changes are when they reached the database or the app. Tests were counted in the private repository at version 0.4.48, 30 December 2026.

## Rights

The characters and works in the themes belong to their respective owners. This app is for my own use and has no connection with them. Please ask me before using the code or screens.
