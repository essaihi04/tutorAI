// Aide aux tests (non publiée) : rejoue la démonstration en temps simulé, même si l'onglet est caché.
// Usage dans la console : await (await import("/test-demo.js?x")).run(maxVirtualSeconds)
export async function run(maxS = 3000) {
  const l = window.__lab, ST = l.ST, errs = [], steps = [];
  const oe = console.error; console.error = (...a) => { errs.push(a.map(String).join(" ").slice(0, 300)); oe(...a); };
  addEventListener("error", (e) => errs.push("onerror " + e.message));
  addEventListener("unhandledrejection", (e) => errs.push("rej " + (e.reason && (e.reason.stack || e.reason))).slice(0, 300));
  let vt = performance.now(); const realNow = performance.now.bind(performance); performance.now = () => vt;
  const timers = []; let tid = 1e6; const rST = window.setTimeout, rCT = window.clearTimeout;
  window.setTimeout = (f, ms = 0, ...a) => { const id = ++tid; timers.push({ id, at: vt + (ms || 0), f, a }); return id; };
  window.clearTimeout = (id) => { const i = timers.findIndex((t) => t.id === id); if (i >= 0) timers.splice(i, 1); else rCT(id); };
  const flush = async () => { for (let i = 0; i < 30; i++) await Promise.resolve(); };
  const btn = document.getElementById("startDemo") || document.getElementById("btnDemo");
  btn.click(); await flush();
  const mul = () => (ST.demoFF ? 12 : ST.demoSpeed || 1);
  let lastN = "", lastChange = 0, t0 = vt, stuck = null;
  const dn = () => { const d = document.getElementById("demo"); return d ? (d.querySelector(".n") || {}).textContent + " " + (d.querySelector(".k") || {}).textContent : ""; };
  while (ST.demo && vt - t0 < maxS * 1000) {
    vt += 50;
    try { l.tick(0.05 * (ST.demo ? mul() : 1)); } catch (e) { errs.push("tick " + (e.stack || e).toString().slice(0, 300)); break; }
    for (;;) { timers.sort((a, b) => a.at - b.at); if (!timers.length || timers[0].at > vt) break; const t = timers.shift(); try { t.f(...t.a); } catch (e) { errs.push("timer " + (e.stack || e).toString().slice(0, 300)); } await flush(); }
    await flush();
    const n = dn(); if (n !== lastN) { steps.push(((vt - t0) / 1000).toFixed(0) + "s " + n); lastN = n; lastChange = vt; }
    if (vt - lastChange > 240000) { stuck = n + " | q=" + ST.q.length + " busy=" + ST.busy; break; }
  }
  const done = !ST.demo;
  if (ST.demo) { ST.demo = false; }
  for (let i = 0; i < 40; i++) { vt += 50; try { l.tick(0.05); } catch (e) {} for (;;) { timers.sort((a, b) => a.at - b.at); if (!timers.length || timers[0].at > vt) break; const t = timers.shift(); try { t.f(...t.a); } catch (e) {} await flush(); } }
  window.setTimeout = rST; window.clearTimeout = rCT; performance.now = realNow; console.error = oe;
  return { done, stuck, secs: ((vt - t0) / 1000).toFixed(0), steps, errs: [...new Set(errs)], fini: ST.fini, bilan: [...document.querySelectorAll("div[id]")].filter((d) => !d.hidden && /bilan/i.test((d.innerText || "").slice(0, 40))).map((d) => d.id + ": " + d.innerText.replace(/\s+/g, " ").slice(0, 600)) };
}
