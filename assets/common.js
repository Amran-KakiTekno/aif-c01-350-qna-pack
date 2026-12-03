// Shared helpers for the AIF-C01 practice pack (data files test1..7.js load first)
const STORAGE_KEY = "aif_c01_350_progress_v1";

function loadAllQuestions() {
  const all = [];
  for (let t = 1; t <= 7; t++) all.push(...window["QUIZ_DATA_T" + t]);
  return all;
}

function defaultState() {
  return { seen: {}, correct: {}, missed: {}, bookmarks: {}, streak: 0, bestStreak: 0, theme: "dark" };
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? Object.assign(defaultState(), JSON.parse(raw)) : defaultState();
  } catch { return defaultState(); }
}
function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function applyTheme(state) {
  document.documentElement.setAttribute("data-theme", state.theme);
  const btn = document.getElementById("themeToggle");
  if (btn) btn.textContent = state.theme === "dark" ? "☀️ Light" : "🌙 Dark";
}

function wireThemeToggle(state) {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  btn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState(state);
    applyTheme(state);
  });
}

function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Site navigation
function renderNav(active) {
  const nav = document.getElementById("siteNav");
  if (!nav) return;
  const links = [
    ["index.html", "🎯 Practice", "index"],
    ["revision.html", "📖 Open Book", "revision"],
    ["test.html", "🏁 Real Test", "test"]
  ];
  nav.innerHTML = links.map(([href, label, key]) =>
    `<a href="${href}"${key === active ? ' class="active"' : ""}>${label}</a>`
  ).join("");
}

// Explanations follow a fixed pattern: "A is correct. <reason> B is wrong: <reason> C is wrong: <reason>."
// Parse it into { correctLetters, correctReason, wrong: [{letter, reason}] }, or null when it does not fit.
function parseExplanation(q) {
  const exp = q.explanation || "";
  const opener = exp.match(/^\s*([A-Z](?:\s*(?:,|and)\s*[A-Z])*)\s+(?:is|are)\s+correct\./i);
  if (!opener) return null;
  const correctLetters = (opener[1].toUpperCase().match(/[A-Z]/g) || []);
  const rest = exp.slice(opener[0].length);
  const parts = rest.split(/\s+([A-Z])\s+is\s+wrong:\s*/);
  const correctReason = parts[0].trim();
  const wrong = [];
  for (let i = 1; i < parts.length; i += 2) {
    let reason = (parts[i + 1] || "").trim();
    reason = reason.charAt(0).toUpperCase() + reason.slice(1);
    wrong.push({ letter: parts[i].toUpperCase(), reason });
  }
  const expected = q.options.map(o => o.letter).filter(l => !q.answers.includes(l)).sort().join("");
  const got = wrong.map(w => w.letter).sort().join("");
  if (!correctReason || !wrong.length || got !== expected) return null;
  return { correctLetters, correctReason, wrong };
}

// Render an explanation as a readable table: green "why correct" block + one row per wrong option.
// Falls back to the plain escaped text when parsing fails.
function explanationTableHtml(q) {
  const p = parseExplanation(q);
  if (!p) return `<div class="exp-plain">${escapeHtml(q.explanation || "No explanation available for this question.")}</div>`;
  const optText = Object.fromEntries(q.options.map(o => [o.letter, o.text]));
  const correctLines = p.correctLetters.map(l => `<div class="exp-correct-opt"><span class="exp-pill exp-pill-correct">${l}</span> ${escapeHtml(optText[l] || "")}</div>`).join("");
  const rows = p.wrong.map(w => `
      <tr>
        <td class="exp-opt"><span class="exp-pill exp-pill-wrong">${w.letter}</span> ${escapeHtml(optText[w.letter] || "")}</td>
        <td class="exp-why">${escapeHtml(w.reason)}</td>
      </tr>`).join("");
  const correctLabel = p.correctLetters.length > 1 ? "answers" : "answer";
  return `
    <div class="exp-block">
      <div class="exp-correct">
        <div class="exp-correct-head">✓ Correct ${correctLabel}: ${p.correctLetters.join(", ")}</div>
        ${correctLines}
        <div class="exp-reason">${escapeHtml(p.correctReason)}</div>
      </div>
      <div class="exp-wrong-head">✗ Why the other options are wrong</div>
      <table class="exp-table">
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}
