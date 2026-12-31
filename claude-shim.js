(function () {
  const KEY = "wb-db-fresh-v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  const store = load();
  const path = "data/users/local/progress";
  // Fork once. The previous database and the export remain untouched.
  if (!store[path]) {
    const old = JSON.parse(localStorage.getItem("wb-db-v1") || "{}");
    if (old[path]) {
      store[path] = {...old[path],words:{},split1:true};
      store.__seeded = true;
      localStorage.setItem(KEY,JSON.stringify(store));
    }
  }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  const merge = (a, b) => { const o = { ...(a || {}) }; for (const [k, v] of Object.entries(b)) o[k] = isObj(v) && isObj(o[k]) ? merge(o[k], v) : v; return o; };
  const subs = {};
  const snap = p => ({ exists: p in store, data: () => structuredClone(store[p]) });
  const emit = p => (subs[p] || []).forEach(f => { try { f(snap(p)); } catch (e) { console.error(e); } });

  const seeded = Promise.resolve();
  const doc = p => ({
    async get() { await seeded; return snap(p); },
    async set(d) { store[p] = structuredClone(d); persist(); emit(p); },
    async update(d) { store[p] = merge(store[p], d); persist(); emit(p); },
    onSnapshot(cb) { (subs[p] ||= []).push(cb); seeded.then(() => cb(snap(p))); return () => { subs[p] = subs[p].filter(f => f !== cb); }; },
  });

  const sample = { async json(){throw Error("Tutor unavailable on static hosting")} };
  const user = { id: async () => "local", isOwner: async () => true };

  window.claude = { use: async name => ({ db: { doc }, sample, user })[name] ?? null };
})();
