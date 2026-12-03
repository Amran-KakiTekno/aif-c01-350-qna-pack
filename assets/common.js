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
