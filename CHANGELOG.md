# Changelog

## 1.3.0 — Build with purpose · 29 December 2026

![Duelist Codex 1.3.0](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.3.0/mod/assets/news/release-13-public-hero.png)

### ✦ Deckbuilding

- **Live Build Guide:** your next card and suggested quantities refresh as the deck changes. Sort by Codex to find the most useful cards first; hover or tap a name for details.
- **Effect-aware synergies:** recommendations now consider real targets, costs, materials, level/rank changes, recovery, and summon restrictions instead of only shared archetypes.
- **Deck Evolution:** compare individual replacements and linked packages. Click **Accept** to apply a proposed change using the game's own deck editor.
- **Full Deck Strategy (experimental):** compare complete plans from your owned cards and follow your chosen build, one card at a time. This is optional and still being evaluated against different pilots.

![Builder illustration](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.3.0/mod/assets/news/release-20-builder.png)

### 🧭 Shop, Routes & Forge

- Relic suggestions explain visible requirements, costs and compatibility with your current deck.
- Route advice weighs visible rewards, boosters, relics and curses.
- Optional Forge advice protects selected cards and useful copies; no automatic trades or purchases.

### ⚔️ Coach & Codex Lab

- **Coach** offers optional hints during solo campaign duels, based on the visible board and available game controls.
- Six practice scenarios and **Review** help you revisit your decisions.
- Local replay metadata and feedback exports distinguish observations from outcomes; nothing is uploaded automatically.

![Coach illustration](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.3.0/mod/assets/news/release-21-live.png)

### 🛠️ Fixes & stability

- Conditional cards with missing targets no longer receive unconditional recommendations.
- Improved copy counts, recovery priorities and Extra Deck material checks.
- Stale swap suggestions are rejected; unsuccessful native edits attempt rollback.
- Your existing favorite/avoidance marks remain yours. No autoplay, automatic deck edits or hidden opponent information.

### 📦 Installation & updates

- Compatible with **YGORD 0.2.70–0.2.71**; All-in-One is optional. Engine and DOM fixtures were tested with AIO 3.0.39 and 3.1.0.
- Existing public 1.2.0 users: open **Mods** and check for updates. Enable **Update automatically** if desired.
- New users: download **Duelist-Codex-1.3.0.zip** below and import it in Mods. GitHub release updates are included.
- Review the game's code trust prompt after updating. A separate save is recommended for the first test.
- The strategy engine provides hypotheses, not guaranteed combos or win rates. Illustrations are schematic, not screenshots.

Feedback: [report a bug or suggest a feature](https://github.com/Danny4897/duelist-codex/issues).

## 1.2.0 experimental
- Static conditional relic graph with 18 pinned rules, cost / target / lock evidence and fused recipe metadata.
- Preserve 1.1.1 runtime attribution and no-Fusion-target gate.

## 1.1.0
- Added opt-in native Codex ordering: positive player marks, suggestions, conditional candidates, neutral cards, then player exclusions. Score orders cards within each group. Restore previous sorting without changing deck or filters.
- Added compact route guidance based only on native visible shop boosts, guaranteed pack offers, available relic offers and displayed curses. No opponent secrets or win probabilities. Local evidence export.
- Prepared optional native updates via a dedicated real GitHub release repository. Manual ZIP remains supported.

## 1.0.0
- Read-only shop and deck marks, contextual suggestions, pack catalog hints and surplus Forge hints.
- Local JSON evidence export separating actual player marks from static hypotheses.
