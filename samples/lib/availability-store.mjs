// 2026-12-10: one shared "지원 가능한 공고" list per workspace + JST day (see components/useRecruitmentAvailability.ts).
// Pure scheduling logic, no Supabase import, so it runs under node --test. Fetches happen only when:
//  - the list for (workspace, day) was never loaded or the last load failed (ensure / retry),
//  - a posting changed (changed, debounced) or a decision was made (decided),
//  - the career entries changed (noteCareer), or the app returns after `staleMs` without a refresh (retry).

const EMPTY = Object.freeze({ postings: Object.freeze([]), error: "", loaded: false });

export function availabilityStore({ fetchPostings, fetchDismissed, message = "공고를 불러오지 못했습니다.", debounceMs = 3000, staleMs = 6 * 3600000, now = () => Date.now(), setTimer = setTimeout, clearTimer = clearTimeout }) {
  const entries = new Map(), inflight = new Map(), again = new Set(), listeners = new Set();
  const latestDay = new Map(), career = new Map(), attached = new Map(), timers = new Map();
  const emit = () => { for (const f of [...listeners]) f(); };
  const put = (key, raw, error, dismissed, at) => {
    const postings = dismissed?.size ? raw.filter((p) => !dismissed.has(p.id)) : raw;
    entries.set(key, { raw, dismissed, at, view: { postings, error, loaded: true } });
  };

  function load(w, day) {
    const key = w + "|" + day;
    if (inflight.has(key)) { again.add(key); return inflight.get(key); }
    const run = (async () => {
      const prev = entries.get(key);
      try {
        const [r, d] = await Promise.all([fetchPostings(w, day), Promise.resolve().then(() => fetchDismissed(w)).catch(() => null)]);
        if (r?.error) put(key, prev?.raw || [], message, prev?.dismissed || null, prev?.at || 0);
        else put(key, r?.data || [], "", d || prev?.dismissed || null, now());
      } catch {
        put(key, prev?.raw || [], message, prev?.dismissed || null, prev?.at || 0);
      }
      for (const k of [...entries.keys()]) if (k.startsWith(w + "|") && k !== key) entries.delete(k);
      emit();
    })().finally(() => {
      inflight.delete(key);
      if (again.delete(key)) void load(w, day);
    });
    inflight.set(key, run);
    return run;
  }

  const current = (w) => { const day = latestDay.get(w); return day === undefined ? null : { day, key: w + "|" + day }; };

  return {
    read: (key) => entries.get(key)?.view || EMPTY,
    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
    ensure(w, day) {
      latestDay.set(w, day);
      const key = w + "|" + day, e = entries.get(key);
      if (inflight.has(key)) return inflight.get(key); // a second caller joins the running fetch
      return e && !e.view.error ? Promise.resolve() : load(w, day);
    },
    /** A posting row changed (realtime). Bursts (e.g. the weekly enrichment run) collapse into one fetch. */
    changed(w) {
      const c = current(w); if (!c) return;
      if (timers.has(w)) clearTimer(timers.get(w));
      timers.set(w, setTimer(() => { timers.delete(w); const n = current(w); if (n) void load(w, n.day); }, debounceMs));
    },
    /** 「일정에 넣기」/「삭제」 from the new-posting prompt: hide a dismissed posting at once, then confirm with one fetch. */
    decided(w, detail) {
      const c = current(w); if (!c) return;
      const e = entries.get(c.key);
      if (e && detail?.decision === "dismiss" && typeof detail.postingId === "string") {
        put(c.key, e.raw, e.view.error, new Set([...(e.dismissed || []), detail.postingId]), e.at);
        emit();
      }
      this.changed(w);
    },
    /** App came back / went online: refetch only after a failure or when the list is older than staleMs. */
    retry(w) {
      const c = current(w); if (!c) return;
      const e = entries.get(c.key);
      if (!e || e.view.error || now() - e.at >= staleMs) void load(w, c.day);
    },
    noteCareer(w, day, sig) {
      const key = w + "|" + day, prev = career.get(key);
      career.set(key, sig);
      if (prev !== undefined && prev !== sig) this.changed(w);
    },
    /** Run `setup` once per workspace while at least one caller is mounted. */
    attach(w, setup) {
      const a = attached.get(w);
      if (a) a.count++;
      else attached.set(w, { count: 1, detach: setup() });
      return () => {
        const b = attached.get(w); if (!b) return;
        if (--b.count === 0) { attached.delete(w); b.detach?.(); }
      };
    },
  };
}
