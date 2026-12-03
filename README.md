# AIF-C01 350 QnA Practice Pack

Interactive study pack for the **AWS Certified AI Practitioner (AIF-C01)** exam — 350 questions across 7 practice tests, served as a static site (Cloudflare Pages).

## Pages

| Page | Purpose |
|---|---|
| [index.html](index.html) | **Practice** — random sessions (unseen-first, no-repeat), accuracy, streaks, bookmarks, missed-question drills, and full-text search over all 350 questions. Progress is saved in your browser. |
| [revision.html](revision.html) | **Open Book** — trial runs where the notes stay open: the full explanation is visible while you answer, instant self-check, no timer. |
| [test.html](test.html) | **Real Test** — exam simulation: 65 questions / 90 minutes (or quick 20 / marathon 100), countdown timer, flag & navigate, and a graded review with explanations after you submit. |

## Structure

```
index.html        Practice mode
revision.html     Open-book revision mode
test.html         Timed exam simulation
assets/
  styles.css      Shared styling (dark/light theme)
  common.js       Shared helpers (state, shuffle, theme, data loader)
data/
  test1.js … test7.js   Question bank: 7 × 50 questions
```

Each question record: `{ id, test, qnum, question, options[{letter,text}], answers[], explanation }`.

## Data provenance & revisions (2026-12-03)

- Source bank: original 350-question dataset (7 practice tests).
- **148 explanations rewritten** to full form: why the correct answer is right and why each distractor is wrong.
- **10 questions repaired** where source text was truncated or garbled: #25, #56, #69, #157, #182, #193, #201, #207, #239, #273 (missing option/question endings reconstructed; flagged with `repaired: true` in the data files).

## Deployment

Static site — deploy the folder as-is to Cloudflare Pages (no build step):

```
npx wrangler pages deploy . --project-name=aif-c01-350-qna-pack
```

Live: https://aif-c01-350-qna-pack.pages.dev/

Progress, streaks, and bookmarks live in `localStorage` (key `aif_c01_350_progress_v1`); nothing is sent to a server.
