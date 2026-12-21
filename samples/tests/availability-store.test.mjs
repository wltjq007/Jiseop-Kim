// 2026-12-10 egress fix: the shared posting list is fetched once per (workspace, JST day), not every 60 s.
import test from "node:test";
import assert from "node:assert/strict";
import { availabilityStore } from "../lib/availability-store.mjs";

function harness({ fail = false } = {}) {
  let clock = 1_000_000, timers = [];
  const calls = { postings: 0, dismissed: 0 };
  const state = { fail, dismissed: new Set() };
  const store = availabilityStore({
    fetchPostings: async () => { calls.postings++; return state.fail ? { error: { message: "x" } } : { data: [{ id: "a" }, { id: "b" }, { id: "c" }] }; },
    fetchDismissed: async () => { calls.dismissed++; return new Set(state.dismissed); },
    debounceMs: 3000, staleMs: 6 * 3600000, now: () => clock,
    setTimer: (f) => { const t = { f }; timers.push(t); return t; }, clearTimer: (t) => { timers = timers.filter((x) => x !== t); },
  });
  const flush = async () => { const due = timers; timers = []; for (const t of due) t.f(); await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0)); };
  return { store, calls, state, flush, tick: (ms) => { clock += ms; }, pending: () => timers.length };
}
const ids = (v) => v.postings.map((p) => p.id);

test("two callers share one fetch; remounts and visibility do not refetch", async () => {
  const h = harness();
  await Promise.all([h.store.ensure("w", "2026-12-10"), h.store.ensure("w", "2026-12-10")]);
  await h.store.ensure("w", "2026-12-10");
  h.tick(60_000); h.store.retry("w"); h.tick(3600_000); h.store.retry("w");
  await h.flush();
  assert.equal(h.calls.postings, 1);
  assert.deepEqual(ids(h.store.read("w|2026-12-10")), ["a", "b", "c"]);
  assert.equal(h.store.read("w|2026-12-10").loaded, true);
});

test("a new JST day fetches once more; the stale guard refetches after 6 h away", async () => {
  const h = harness();
  await h.store.ensure("w", "2026-12-10");
  await h.store.ensure("w", "2026-12-11");
  assert.equal(h.calls.postings, 2);
  assert.equal(h.store.read("w|2026-12-10").loaded, false, "the previous day is dropped");
  h.tick(6 * 3600000); h.store.retry("w"); await h.flush();
  assert.equal(h.calls.postings, 3);
});

test("realtime bursts collapse into one debounced fetch", async () => {
  const h = harness();
  await h.store.ensure("w", "d");
  for (let i = 0; i < 40; i++) h.store.changed("w");
  assert.equal(h.pending(), 1);
  await h.flush();
  assert.equal(h.calls.postings, 2);
});

test("「삭제」 hides the posting at once and stays hidden after the confirming fetch", async () => {
  const h = harness();
  await h.store.ensure("w", "d");
  h.store.decided("w", { postingId: "b", decision: "dismiss" });
  assert.deepEqual(ids(h.store.read("w|d")), ["a", "c"]);
  h.state.dismissed.add("b");
  await h.flush();
  assert.deepEqual(ids(h.store.read("w|d")), ["a", "c"]);
  assert.equal(h.calls.postings, 2);
  h.store.decided("w", { postingId: "a", decision: "schedule" });
  assert.deepEqual(ids(h.store.read("w|d")), ["a", "c"], "「일정에 넣기」 keeps the posting");
});

test("dismissed rows saved earlier are hidden on the first load", async () => {
  const h = harness();
  h.state.dismissed.add("c");
  await h.store.ensure("w", "d");
  assert.deepEqual(ids(h.store.read("w|d")), ["a", "b"]);
});

test("a failed load shows the error and is retried on return; a decision read failure still shows postings", async () => {
  const h = harness({ fail: true });
  await h.store.ensure("w", "d");
  assert.equal(h.store.read("w|d").error, "공고를 불러오지 못했습니다.");
  h.state.fail = false; h.store.retry("w"); await h.flush();
  assert.equal(h.store.read("w|d").error, "");
  assert.equal(h.calls.postings, 2);

  const g = availabilityStore({ fetchPostings: async () => ({ data: [{ id: "x" }] }), fetchDismissed: async () => { throw Error("blocked"); } });
  await g.ensure("w", "d");
  assert.deepEqual(ids(g.read("w|d")), ["x"]);
});

test("career entry changes refetch; the first signature does not", async () => {
  const h = harness();
  await h.store.ensure("w", "d");
  h.store.noteCareer("w", "d", "1:a");
  h.store.noteCareer("w", "d", "1:a");
  assert.equal(h.pending(), 0);
  h.store.noteCareer("w", "d", "1:b");
  await h.flush();
  assert.equal(h.calls.postings, 2);
});

test("listeners and the realtime channel are set up once per workspace", () => {
  const h = harness();
  let setups = 0, teardowns = 0;
  const setup = () => { setups++; return () => { teardowns++; }; };
  const a = h.store.attach("w", setup), b = h.store.attach("w", setup);
  assert.equal(setups, 1);
  a(); assert.equal(teardowns, 0);
  b(); assert.equal(teardowns, 1);
});
