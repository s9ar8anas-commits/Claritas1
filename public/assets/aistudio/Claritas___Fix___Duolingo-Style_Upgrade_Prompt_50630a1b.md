# Claritas – Bug Fixes & Duolingo-Style Gamification Upgrade

*An engineering prompt to paste into the app builder (Gemini / AI Studio agent working on the Claritas codebase).*

---

## 0. Mission

You are working on **Claritas**, an existing Arabic-to-English learning app (Dashboard, Grammar, Vocabulary, Conversation Studio, My Mistakes, Settings). Your job in this pass has two parts:

1. **Fix the specific defects listed in Part 1** — these were found by manually testing the current build.
2. **Add the Duolingo-inspired gamification and engagement layer in Part 2**, so the app’s retention mechanics are at least as strong as Duolingo’s, while keeping Claritas’s own identity (Arabic-first explanations, CEFR structure, offline-first local database).

Do not replace working features with mockups. Preserve all existing routes, the local database, Arabic RTL/`<bdi>` rendering, theme settings, and backup/export logic. Test every route and both themes after each change.

---

## 1. Fix these existing bugs

1. **Contradictory exercise feedback.** In the lesson runner, the selected answer button is sometimes highlighted green (correct) while the feedback banner below simultaneously shows a red “Not quite” message — even when the Arabic explanation confirms that answer is correct. Audit the grading logic so the button color, the banner color, and the Arabic explanation always agree about whether the answer was right.
2. **Header counts ignore active filters.** On the Grammar screen (“X of 6 lessons completed”) and the Vocabulary screen (“X expressions · Y saved”), the header stat stays fixed at the global total even when the user filters by CEFR level (e.g. C2) or by category (e.g. Collocation), where the visible list only has one item. Recalculate these header stats from the currently filtered/visible set, not the global dataset.
3. **Progress values that overshoot their target with no cap.** On the Dashboard’s Achievements card, values like “Rule Mastered 2/1 lesson” or “Focused Start 26/20 min” are rendered raw, with the numerator exceeding the denominator. Once a goal is reached, cap the display at the target (or switch the row to a “Completed” state/badge) instead of printing an overshoot fraction.
4. **“My Mistakes” never auto-populates.** Answering an exercise incorrectly in Grammar/Vocabulary does not create an entry in My Mistakes — the only way in is the manual “Log Mistake” form. Wire the exercise grading logic so any wrong answer automatically creates a draft entry (incorrect phrase, corrected phrase, category, and the lesson’s Arabic explanation), which the user can then edit/confirm, in addition to keeping manual logging available.
5. **“Save Mistake” button looks enabled when the form is invalid.** The button renders in its full active color even before all three required fields are filled, and only on submit does a red “Complete all three fields” message appear. Make the button visually disabled (muted/grey, non-interactive) until the form is valid.
6. **Conversation Studio oversells unfinished functionality.** The screen’s own subtitle admits “Live turns launch in Phase 5,” meaning the live conversation feature doesn’t exist yet, but the cards are presented like a finished practice feature. Until the live feature ships, label each card clearly as “Preview / Coming soon” (or hide the screen from primary navigation) rather than presenting static phrase hints as if they were the real feature.
7. **Mixed Arabic/English (bidi) rendering needs a real audit.** The sample sentence under Settings → Appearance & Arabic reading mixes English words inside an Arabic sentence in a way that’s hard to parse. Review bidi handling for sentences that embed English terms/UI names inside RTL text, across all font sizes.

---

## 2. Add a Duolingo-grade engagement layer

Implement the following systems, reusing the existing local database and offline-first philosophy (these should work without a server; design any “social” feature so it degrades gracefully offline):

### Core loop

- **XP system**: award XP per completed exercise and per finished lesson; show a running daily/weekly XP total.
- **Streak system**: daily streak counter (already partially present) plus a **streak freeze** item the user can earn/spend to protect a missed day.
- **Hearts / lives**: a limited number of “attempts” per session that regenerate over time, to add light stakes to practice (keep an “unlimited hearts” toggle in Settings for users who find this frustrating, since offline/solo learners shouldn’t be hard-blocked).
- **Gems (soft currency)**: earned through lessons/streaks, spendable on streak freezes, heart refills, or cosmetic themes.

### Motivation & structure

- **Daily quests**: 2–3 small rotating goals (“finish 1 Grammar lesson,” “review 10 vocabulary words”) shown on the Dashboard.
- **Achievements/badges**: extend the existing Achievements card with more milestones (first week streak, first 100 XP, first full CEFR level, etc.), fixing the overshoot bug from Part 1.
- **Spaced repetition**: a “smart review” queue that resurfaces vocabulary/grammar points the user got wrong or hasn’t reviewed recently, instead of only linear lesson order.
- **Mascot / character**: a small recurring character (icon or illustration) that delivers encouraging micro-copy after lessons, streak milestones, or mistakes — gives the app warmth the way Duo the owl does for Duolingo.

### Content variety

- **Stories mode**: short illustrated Arabic/English bilingual mini-stories per CEFR level, with embedded comprehension questions, as a change of pace from drill exercises.
- **Sound & micro-animation feedback**: a short success/error sound and a small animation (confetti, shake) on each answer, not just color change.

### Social / competitive (optional, scope to effort available)

- **Leagues/leaderboard**: weekly ranking; if there’s no backend/multiplayer yet, start with a local-only version (rank against the user’s own past weeks) and flag real multiplayer leagues as a backend-dependent follow-up, not something to fake.
- **Friend challenges**: optional, same backend caveat as leagues.

### Make Conversation Studio real

- Prioritize finishing (or clearly scoping) the “live turns” conversation feature from the bug list above — this is Claritas’s equivalent of Duolingo Max’s AI conversation partner, and is currently the single biggest gap between what’s advertised and what’s shipped.

---

## 3. Quality bar

- Every new system above must work on mobile width, in both Light and Dark themes, with Arabic RTL content.
- Do not break any existing route, the local database schema, or backup/export.
- After implementing, test every route, run the exercise flow end-to-end (including a deliberately wrong answer) to confirm Part 1’s fixes hold, and confirm no build/runtime errors.
- Keep the result looking like a premium commercial product, not a prototype: consistent spacing, iconography, and copy tone across every new screen.
