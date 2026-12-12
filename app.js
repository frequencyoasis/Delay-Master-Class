// Frequency Oasis — Delay Masterclass. App shell: router, views, install + update handling.
import { LESSONS, QUIZ, CHEATSHEET, GLOSSARY, MISTAKES } from "./content.js";
import { Delay, TYPES, syncMs } from "./audio.js";
import { startViz } from "./viz.js";

const $ = (s) => document.querySelector(s);
const buzz = (n = 8) => navigator.vibrate?.(n);
function h(tag, p, ...kids) {
  const [name, ...cls] = tag.split("."), e = document.createElement(name || "div");
  if (cls.length) e.className = cls.join(" ");
  if (p && (p.nodeType || Array.isArray(p) || typeof p !== "object")) { kids.unshift(p); p = null; }
  for (const [k, v] of Object.entries(p || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "html") e.innerHTML = v; else e.setAttribute(k, v);
  }
  e.append(...kids.flat(3).filter((x) => x != null && x !== false));
  return e;
}
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const K_PROG = "fo-delay-progress-v1", K_QUIZ = "fo-delay-quiz-best-v1";
const toast = (msg) => { $(".toast")?.remove(); const t = h("div.toast", { role: "status" }, msg); document.body.append(t); setTimeout(() => t.remove(), 2200); };

const rev = new Delay();
const PASS = Math.ceil(QUIZ.length * 0.8);
const viz = startViz($("#bg"), rev);

// ---------- views ----------
const ui = { lesson: 0, picks: {}, answers: {} };

function learn() {
  const done = new Set(store.get(K_PROG, [])), L = LESSONS[ui.lesson], pct = Math.round((done.size / LESSONS.length) * 100), best = store.get(K_QUIZ, null);
  const pick = ui.picks[L.id], redraw = () => draw();
  const ring = h("div.ring", { html: `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="f" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="${pct} 100"/></svg><b>${pct}%</b>` });
  return h("div.stack",
    h("section.card.progress", ring, h("div", h("strong", `${done.size} / ${LESSONS.length} lessons`), h("p.muted", best != null ? `Best quiz: ${best}/${QUIZ.length}` : `Finish lessons, then take the quiz (${PASS}/${QUIZ.length} passes).`)),
      done.size === LESSONS.length && h("p.win", "Course complete. Now go make records.")),
    h("nav.chips.scroll", { "aria-label": "Lessons" }, LESSONS.map((l, i) =>
      h(`button.chip${i === ui.lesson ? ".on" : ""}${done.has(l.id) ? ".done" : ""}`, { onclick: () => { ui.lesson = i; buzz(); draw(true); } }, l.title.replace(/^(\d+)\. /, "$1 · ")))),
    h("article.card.lesson",
      h("p.eyebrow", `${L.level} · ~${L.mins} min`), h("h2", L.title.replace(/^\d+\. /, "")), h("p.essence", L.essence),
      L.body.map((p) => h("p", p)),
      L.table && h("div.tablewrap", h("table", h("thead", h("tr", L.table.head.map((c) => h("th", c)))), h("tbody", L.table.rows.map((r) => h("tr", r.map((c) => h("td", c))))))),
      L.keyPoints && [h("h3", "Key points"), h("ul.keys", L.keyPoints.map((k) => h("li", k)))],
      L.callout && h("div.callout", h("strong", L.callout.title), h("p", L.callout.text)),
      h("div.callout.try", h("strong", "Try it now"), h("p", L.tryIt)),
      h("div.check", h("strong", "Check yourself"), h("p.q", L.check.q),
        L.check.options.map((o, i) => h(`button.opt${pick == null ? "" : i === L.check.answer ? ".right" : i === pick ? ".wrong" : ".dim"}`, { onclick: () => { ui.picks[L.id] = i; buzz(); redraw(); } }, o)),
        pick != null && h(`p.why${pick === L.check.answer ? ".ok" : ".bad"}`, (pick === L.check.answer ? "Correct. " : "Not quite. ") + L.check.why)),
      h("div.navrow",
        h("button.btn.ghost", { disabled: ui.lesson === 0, onclick: () => { ui.lesson--; draw(true); } }, "← Prev"),
        h("button.btn", { onclick: () => { buzz(12); const l = store.get(K_PROG, []); store.set(K_PROG, l.includes(L.id) ? l.filter((x) => x !== L.id) : [...l, L.id]); if (!l.includes(L.id)) toast("Lesson complete ✓"); draw(); } }, done.has(L.id) ? "Mark incomplete" : "Mark complete"),
        h("button.btn.ghost", { disabled: ui.lesson === LESSONS.length - 1, onclick: () => { ui.lesson++; draw(true); } }, "Next →"))));
}

function play() {
  const s = rev.s, desc = h("p.muted.desc"), readout = h("div.readout");
  const chips = {}, mk = (k, label, on) => (chips[k] = h(`button.chip${on() ? ".on" : ""}`, { onclick: () => on(true) }, label));
  const sliders = {};
  const setSl = (key, v) => { const [inp, out, fmt, paint] = sliders[key]; inp.value = v; out.textContent = fmt(+v); paint(inp); };
  const label = () => { const hit = ["¼", "⅛", "⅛.", "1/16"].find((d) => Math.abs(syncMs(d) - s.time) < 4); return `${Math.round(s.time)} ms${hit ? " (" + hit + ")" : ""}`; };
  const sync = () => {
    for (const [k, b] of Object.entries(chips)) b.classList.toggle("on", k === "t" + s.type || k === "s" + s.src || (k === "duck" && s.duck) || (k === "byp" && s.bypass) || (k.startsWith("d") && k.slice(1) === ["¼", "⅛", "⅛.", "1/16"].find((d) => Math.abs(syncMs(d) - s.time) < 4)));
    desc.textContent = TYPES[s.type].note;
    readout.replaceChildren(...[TYPES[s.type].n, label(), s.fb >= 90 ? "∞ self-osc" : `fb ${Math.round(s.fb)}%`, `${Math.round(s.wet)}% wet${s.duck ? " · ducked" : ""}${s.bypass ? " · BYPASS" : ""}`].map((t) => h("span", t)));
    play.textContent = rev.playing ? "■" : "▶"; play.classList.toggle("on", rev.playing);
  };
  const slider = (lab, key, min, max, step, fmt) => {
    const out = h("output", fmt(s[key])), paint = (i) => i.style.setProperty("--p", ((i.value - min) / (max - min)) * 100 + "%");
    const inp = h("input", { type: "range", min, max, step, value: s[key], "aria-label": lab, oninput: () => { rev.set({ [key]: +inp.value }); out.textContent = fmt(+inp.value); paint(inp); sync(); } });
    paint(inp); sliders[key] = [inp, out, fmt, paint];
    return h("label.slider", h("span", lab), inp, out);
  };
  const play = h("button.fab", { "aria-label": "Play or stop", onclick: () => { buzz(14); if (rev.playing) rev.stop(); else rev.start(); sync(); } });
  const typeChips = Object.entries(TYPES).map(([id, T]) => mk("t" + id, T.n, (v) => {
    if (v !== true) return s.type === id;
    buzz(); rev.set({ type: id, time: T.t, fb: T.fb, damp: T.damp, wob: T.wob });
    ["time", "fb", "damp", "wob"].forEach((k) => setSl(k, s[k])); sync();
  }));
  const syncChips = ["¼", "⅛", "⅛.", "1/16"].map((d) => mk("d" + d, d, (v) => { if (v !== true) return false; buzz(); rev.set({ time: Math.round(syncMs(d)) }); setSl("time", s.time); sync(); }));
  const srcChips = [["sparse", "Sparse"], ["melody", "Melody"], ["drums", "Drums"]].map(([id, l]) => mk("s" + id, l, (v) => { if (v !== true) return s.src === id; buzz(); rev.set({ src: id }); sync(); }));
  const duck = mk("duck", "Ducking", (v) => { if (v !== true) return s.duck; buzz(); rev.set({ duck: !s.duck }); sync(); });
  const byp = mk("byp", "Bypass", (v) => { if (v !== true) return s.bypass; buzz(); rev.set({ bypass: !s.bypass }); sync(); });
  const node = h("div.stack",
    h("section.card.scopecard", h("canvas.scope", { "aria-label": "Echo visualizer. Tap to play a single hit." }), h("div.scopebar", readout, play), h("p.hint", "Tap the visual for a single hit · one ring per repeat, each softer and darker · ping-pong bounces sideways")),
    h("section.card", h("h3", "Type"), h("div.chips.scroll", typeChips), desc, h("h3", "Sync to 112 BPM"), h("div.chips", syncChips), h("h3", "Source"), h("div.chips", srcChips, duck, byp),
      h("div.sliders",
        slider("Time", "time", 20, 1200, 1, (v) => Math.round(v) + " ms"),
        slider("Feedback", "fb", 0, 95, 1, (v) => Math.round(v) + "%"),
        slider("Wet level", "wet", 0, 80, 1, (v) => Math.round(v) + "%"),
        slider("Damping (higher = darker repeats)", "damp", 0, 1, 0.05, (v) => Math.round(v * 100) + "%"),
        slider("Wobble", "wob", 0, 100, 1, (v) => Math.round(v) + "%"))));
  sync();
  return node;
}

function quiz() {
  let score = 0, n = 0;
  const items = QUIZ.map((q, i) => {
    const p = ui.answers[i]; if (p != null) { n++; if (p === q.answer) score++; }
    return h("section.card", h("p.q", `${i + 1}. ${q.q}`),
      q.options.map((o, oi) => h(`button.opt${p == null ? "" : oi === q.answer ? ".right" : oi === p ? ".wrong" : ".dim"}`, { onclick: () => { ui.answers[i] = oi; buzz(); draw(); } }, o)),
      p != null && h(`p.why${p === q.answer ? ".ok" : ".bad"}`, (p === q.answer ? "Correct. " : `Answer: ${q.options[q.answer]}. `) + q.why));
  });
  if (n === QUIZ.length && score > store.get(K_QUIZ, -1)) store.set(K_QUIZ, score);
  return h("div.stack", ...items, h("section.card.score", h("strong", `${score} / ${QUIZ.length} correct`), h("span.muted", `${n} answered`),
    n === QUIZ.length && h("p", score >= PASS ? "Pass. You can choose a delay under pressure." : `Below pass (${PASS}). Revisit the lessons you missed, then retry.`),
    h("button.btn.ghost", { onclick: () => { ui.answers = {}; draw(); } }, "Reset quiz")));
}

const cheat = () => h("div.stack", h("p.muted", "Starting points get you 80% there in 30 seconds. Time it to the tempo, count your repeats, and darken the loop."),
  h("div.cards", CHEATSHEET.map((c) => h("section.card", h("h3", c.title), h("dl", c.rows.map(([k, v]) => h("div", h("dt", k), h("dd", v))))))));

function ref() {
  return h("div.stack",
    h("section.card", h("h3", "Glossary"), h("dl.gloss", GLOSSARY.map(([t, d]) => h("div", h("dt", t), h("dd", d))))),
    h("section.card", h("h3", "Tempo maths"), h("div.tablewrap", h("table", h("thead", h("tr", ["BPM", "1/4", "1/8", "Dotted 1/8", "1/16"].map((c) => h("th", c)))),
      h("tbody", [90, 100, 120, 140, 160].map((b) => { const m = 60000 / b; return h("tr", [b, Math.round(m) + " ms", Math.round(m / 2) + " ms", Math.round(m * 0.75) + " ms", Math.round(m / 4) + " ms"].map((c) => h("td", String(c)))); })))),
      h("p.muted", "ms per beat = 60000 ÷ BPM. Dotted eighth lands between the beats and creates motion. Nudge a few ms short if synced repeats feel like they drag.")),
    h("section.card", h("h3", "The mistakes behind most bad delays"), h("ol.keys", MISTAKES.map((m) => h("li", m))),
      h("div.callout", h("strong", "60-second pre-flight"), h("p", "1) Rhythm, width or space? 2) Time in tempo? 3) Repeats counted (2–4)? 4) Loop filtered, return high-passed? 5) Words clear? 6) Mono check passed?"))));
}

// ---------- router ----------
const ROUTES = [
  ["learn", "Learn", "Delay, start to finish", "8 lessons. Work top to bottom once, then use the Cheat Sheet and Playground on every mix.", learn, "M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10"],
  ["play", "Play", "Hear every echo", "A real feedback loop, generated live. Pick a type, then break the settings on purpose.", play, "M13 3L5 14h6l-1 7 8-11h-6z"],
  ["quiz", "Quiz", "Can you choose?", "10 scenario questions. Decisions, not definitions. 8/10 to pass.", quiz, "M5 12.5l4.5 4.5L19 7.5"],
  ["cheat", "Cheat", "Cheat sheet", "Starting points, not rules. Get close, then listen in context.", cheat, "M6 4h9l4 4v12H6zM14 4v5h5M9 13h6M9 17h4"],
  ["ref", "Ref", "Reference", "Glossary, tempo maths and the mistakes behind most bad delays.", ref, "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4"],
];
$("#nav").replaceChildren(...ROUTES.map(([id, label, , , , d]) => h("a", { href: `#/${id}`, "data-id": id, onclick: () => buzz(6) }, h("span.pill", { html: `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>` }), h("span", label))));

let cur = "";
function draw(top) {
  const id = location.hash.slice(2), R = ROUTES.find((r) => r[0] === id) || ROUTES[0], y = scrollY;
  if (cur === "play" && R[0] !== "play") { rev.stop(); viz.unmount(); }
  const first = cur !== R[0]; cur = R[0];
  $("#view").replaceChildren(h("header.hero", h("p.eyebrow", "Frequency Oasis"), h("h1", R[2]), h("p.tagline", R[3])), R[4]());
  document.querySelectorAll("#nav a").forEach((a) => a.toggleAttribute("aria-current", a.dataset.id === R[0]));
  if (R[0] === "play" && first) requestAnimationFrame(() => viz.mount($("canvas.scope")));
  scrollTo(0, first || top ? 0 : y);
  $(".chip.on")?.scrollIntoView({ inline: "center", block: "nearest" });
}
addEventListener("hashchange", () => draw());
draw();

// ---------- PWA: install button + service worker with update prompt ----------
let ip;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ip = e; $("#install").hidden = false; });
$("#install").onclick = async () => { if (!ip) return; ip.prompt(); await ip.userChoice; ip = null; $("#install").hidden = true; };
addEventListener("appinstalled", () => { $("#install").hidden = true; toast("Installed"); });
if ("serviceWorker" in navigator) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").then((reg) => {
    reg.addEventListener("updatefound", () => reg.installing?.addEventListener("statechange", function () { if (this.state === "installed" && navigator.serviceWorker.controller) toast("Updated — reopen for the latest"); }));
  }).catch(() => {}));
}
$("#splash")?.classList.add("gone"); setTimeout(() => $("#splash")?.remove(), 500);
