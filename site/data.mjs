// Every figure on the page comes from here, so the three languages cannot drift apart.
// "db": counted in the app's database on 2026-12-30. "repo": counted from the private app repository at 0.4.48 (2026-12-30).
export const site = "https://wltjq007.github.io/Jiseop-Kim/";
export const repo = "https://github.com/wltjq007/Jiseop-Kim";

// db: ledger records added from 2026-10-08 to 2026-12-29, by how they came in [notification, told to AI, by hand]
export const weekly = [
  ["10/5", 18, 0, 0], ["10/12", 26, 0, 0], ["10/19", 35, 0, 0], ["10/26", 47, 0, 0], ["11/2", 30, 0, 0], ["11/9", 27, 0, 0],
  ["11/16", 18, 13, 0], ["11/23", 0, 19, 2], ["11/30", 24, 7, 10], ["12/7", 14, 13, 0], ["12/14", 7, 13, 0], ["12/21", 10, 9, 0], ["12/28", 3, 2, 0],
];
// db: the same entries day by day; no notification reached the server from 11/20 to 11/30
export const daily = [
  ["10/8", 1, 0, 0], ["10/9", 7, 0, 0], ["10/10", 6, 0, 0], ["10/11", 4, 0, 0], ["10/12", 4, 0, 0], ["10/13", 5, 0, 0], ["10/14", 2, 0, 0], ["10/15", 6, 0, 0],
  ["10/16", 2, 0, 0], ["10/17", 2, 0, 0], ["10/18", 5, 0, 0], ["10/19", 4, 0, 0], ["10/20", 4, 0, 0], ["10/21", 12, 0, 0], ["10/22", 7, 0, 0], ["10/23", 4, 0, 0],
  ["10/24", 0, 0, 0], ["10/25", 4, 0, 0], ["10/26", 3, 0, 0], ["10/27", 10, 0, 0], ["10/28", 5, 0, 0], ["10/29", 2, 0, 0], ["10/30", 4, 0, 0], ["10/31", 20, 0, 0],
  ["11/1", 3, 0, 0], ["11/2", 8, 0, 0], ["11/3", 2, 0, 0], ["11/4", 3, 0, 0], ["11/5", 7, 0, 0], ["11/6", 3, 0, 0], ["11/7", 4, 0, 0], ["11/8", 3, 0, 0],
  ["11/9", 3, 0, 0], ["11/10", 0, 0, 0], ["11/11", 5, 0, 0], ["11/12", 0, 0, 0], ["11/13", 7, 0, 0], ["11/14", 7, 0, 0], ["11/15", 5, 0, 0], ["11/16", 4, 1, 0],
  ["11/17", 8, 8, 0], ["11/18", 3, 0, 0], ["11/19", 3, 1, 0], ["11/20", 0, 0, 0], ["11/21", 0, 0, 0], ["11/22", 0, 3, 0], ["11/23", 0, 3, 0], ["11/24", 0, 1, 1],
  ["11/25", 0, 1, 0], ["11/26", 0, 3, 0], ["11/27", 0, 0, 0], ["11/28", 0, 7, 0], ["11/29", 0, 4, 1], ["11/30", 0, 0, 0], ["12/1", 2, 3, 0], ["12/2", 2, 2, 0],
  ["12/3", 0, 0, 3], ["12/4", 2, 0, 1], ["12/5", 16, 2, 0], ["12/6", 2, 0, 6], ["12/7", 1, 5, 0], ["12/8", 1, 1, 0], ["12/9", 2, 0, 0], ["12/10", 1, 0, 0],
  ["12/11", 3, 3, 0], ["12/12", 4, 1, 0], ["12/13", 2, 3, 0], ["12/14", 1, 2, 0], ["12/15", 2, 0, 0], ["12/16", 0, 4, 0], ["12/17", 2, 3, 0], ["12/18", 1, 1, 0],
  ["12/19", 0, 2, 0], ["12/20", 1, 1, 0], ["12/21", 0, 2, 0], ["12/22", 3, 0, 0], ["12/23", 0, 1, 0], ["12/24", 2, 0, 0], ["12/25", 3, 4, 0], ["12/26", 0, 2, 0],
  ["12/27", 2, 0, 0], ["12/28", 2, 0, 0], ["12/29", 1, 2, 0],
];
export const silent = ["11/20", "11/30"];
export const entry = [1, 2, 3].map((k) => weekly.reduce((n, row) => n + row[k], 0));
// db: the same entries by payment method [recorded by notification, all]; 18 paid in cash or other ways are left out
export const methods = [[217, 224], [42, 105]];
// db: currencies in the whole ledger
export const ledger = { all: 502, krw: 169 };
// db: database size before and after keeping only 7 days of job logs, MB
export const dbSize = [206, 120];

// repo: number of test files at the start of each Monday (the last one on 12/30)
export const testFiles = [
  ["10/5", 15], ["10/12", 50], ["10/19", 84], ["10/26", 100], ["11/2", 118], ["11/9", 122], ["11/16", 164], ["11/23", 183], ["11/30", 213], ["12/7", 214], ["12/14", 222], ["12/21", 222], ["12/28", 225], ["12/30", 238],
];

// Height of the ledger page with the same 30 entries before and after the fix of 2026-12-30, px
export const rows = { before: 5719, after: 4883 };

// Supabase usage page, November 2026, GB; the free plan allows 5
export const egress = { used: 15.65, limit: 5 };
// refetches while a screen stays open for one hour, from the timers in the code before and after the fix
export const refetch = [60, 0];
// web package, MiB; ChatGPT Sites accepts at most 256
export const webPackage = { before: 355, after: 243, limit: 256 };

// The four sections of the page: [id, theme and design, height of the three numbers on the screenshot in %]
export const worlds = [["money", "rz", [9.5, 17, 35]], ["job", "og", [33, 42, 65]], ["plan", "yn", [54, 63, 77]], ["talk", "st", [11, 25, 43]]];
