// Every figure on the page comes from here, so the three languages cannot drift apart.
// "db": counted in the app's database on 2026-12-21. "repo": counted from the private app repository at 0.4.40 (2026-12-12).
export const site = "https://wltjq007.github.io/Jiseop-Kim/";
export const repo = "https://github.com/wltjq007/Jiseop-Kim";

// db: ledger records added from 2026-10-08 to 2026-12-21, by how they came in [notification, told to AI, by hand]
export const weekly = [
  ["10/5", 18, 0, 0], ["10/12", 26, 0, 0], ["10/19", 35, 0, 0], ["10/26", 47, 0, 0], ["11/2", 30, 0, 0], ["11/9", 27, 0, 0],
  ["11/16", 18, 13, 0], ["11/23", 0, 19, 2], ["11/30", 24, 7, 10], ["12/7", 14, 13, 0], ["12/14", 7, 13, 0],
];
export const entry = [1, 2, 3].map((k) => weekly.reduce((n, row) => n + row[k], 0));
// db: the same entries by payment method [recorded by notification, all]; 11 paid in cash or other ways are left out
export const methods = [[215, 222], [31, 90]];
// db: currencies in the whole ledger
export const ledger = { all: 463, krw: 164 };
// db: database size before and after keeping only 7 days of job logs, MB
export const dbSize = [206, 120];

// repo: number of test files at the start of each Monday (the last one on 12/12)
export const testFiles = [
  ["10/5", 15], ["10/12", 50], ["10/19", 84], ["10/26", 100], ["11/2", 118], ["11/9", 122], ["11/16", 164], ["11/23", 183], ["11/30", 213], ["12/7", 214], ["12/12", 222],
];

// Contrast check of the app's own screens: measured [text, background] now, and the planned pair. WCAG AA asks for 4.5.
export const contrast = {
  brief: [["#e89473", "#a9b3c8"], ["#5c2608", "#a8b0c4"]],
  tab: [["#fffeff", "#d8c3ff"], ["#261b40", "#d8c3ff"]],
  change: [["#366458", "#202737"], ["#4ade80", "#202737"]],
};

// Supabase usage page, November 2026, GB; the free plan allows 5
export const egress = { used: 15.65, limit: 5 };
// refetches while a screen stays open for one hour, from the timers in the code before and after the fix
export const refetch = [60, 0];
// web package, MiB; ChatGPT Sites accepts at most 256
export const webPackage = { before: 355, after: 243, limit: 256 };
