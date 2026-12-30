# Changelog

## 1.4.0 — Every card has a purpose · 30 December 2026

![Codex 1.4.0 overview](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.4.0/src/codex/assets/news/release-140-overview.png)

### 📱 A cleaner experience, desktop and mobile

**Desktop — more room for the collection**

![Desktop — more room for the collection](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.4.0/docs/release-1.4.0/01-Deckbuilding-PC.png)

**Mobile — compact advice and larger touch targets**

![Mobile — compact advice and larger touch targets](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.4.0/docs/release-1.4.0/02-Deckbuilding-Mobile.png)

**Tap or hover for card details**

Card details stay open and keyboard focus stays on the selected card when Deck Evolution finishes comparing swaps.

![Tap or hover for card details](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.4.0/docs/release-1.4.0/03-Dettaglio-carta.png)

**Shop and route markers next to rewards**

![Shop and route markers next to rewards](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.4.0/docs/release-1.4.0/04-Shop-e-percorsi.png)

**Coach in landscape and portrait**

![Coach in landscape and portrait](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.4.0/docs/release-1.4.0/05-Coach.png)

*Screenshots from the candidate build rendered in controlled Chromium fixtures with YGORD 0.2.72 styling. Not screenshots of a live Android or Electron run.*

## ✦ Build connected decks

- Main and Extra Deck recommendations continue independently, based on owned physical copies and printed material requirements. No more treating an unrelated Fusion Monster as a valid target for a Fusion spell. Conditional typed GY revival paths show selected nominal Synchro, Xyz or Fusion payoffs, and exact contact-banish or named LV progression is modeled separately.
- Deck Evolution compares the actual before/after selection, including typed Deck-to-Graveyard links, recoverable resources, Token material paths and complementary hand placement. It protects supported lines rather than simply chasing stronger individual cards.
- Above-minimum decks can receive a cautious trim, with paired opening access and body-risk estimates shown separately. The compact header names both outgoing and incoming cards; meeting the minimum never means the deck is optimized. Shop badges check explicit family tribute availability and thin conditional recruiter lines. Coach excludes native controls outside the viewport.
- Collection re-entry after card edits, shop purchases and Forge exchanges is checked against an independent fresh snapshot, including spent copies. Xyz access models empty-field placement plus family hand extenders, conditional named GY recovery and no-Normal vs Normal-consuming pairs; generic material bodies are not treated as engine pieces.
- Draft and Shop now agree on printed summon classes when native Extra Deck flags overlap: an exact versioned catalogue match can recover the printed method without changing the game data; an unresolved conflict remains unverified.
- Xyz recipes handle line wrapping, harmless inline markup and exact catalogue-verified omitted material headers. Low-Rank placement routes are prioritized over nominal high-Rank materials. The local export explains why each available Extra card was accepted or omitted.
- Native collection affinity refreshes after edits and breaks ties between already useful candidates. It is not a draw probability, shop guarantee or strategic override.

![Resource-path illustration](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.4.0/src/codex/assets/news/release-140-builder.png)

**Local card semantics:** every loaded card gets a versioned metadata record. Recognized resource moves, trigger causes (discard by cost versus by effect), target classes, named/qualified materials, temporary banishment and conditional recovery are kept separate from unresolved operations and structural script references. Builder and Coach share the same cause-qualified resource graph. Unknown means unassessed, never automatically useless. This is not a full rules interpreter or a proof that a combo is executable.


## 🧭 Shop and route advice

- Contextual relic guidance understands more real prerequisites: Synchro Guard, Junkyard Tuning Fork, Satellite Parts Bin, Spare Tire, Tuning Gauge and Reserve Tachometer. Trigger timing, conditions and costs stay visible; unknown effects remain unverified.
- Better acquisition advice for exact named material recruitment and temporary interaction windows, including Righty/Lefty Driver and Giant Trunade.
- Compact markers appear beside visible relic rewards and native route choices. The original acquisition weights remain separate from strategic fit. Shop and route now use identical strategic points. Typed effects distinguish reachable Xyz material recovery, actual return-from-banish triggers, and Level 7+ protection (not Rank 7+).
- Versioned relic definitions retain the Nordic non-Token tribute and Iron Chain search/burn branches introduced in All-in-One 3.1.3.
- Pure DEF boosts are not ranked as offensive engine improvements without a selected defensive payoff; defensive attack strategies can still benefit.
- Every loaded relic is indexed; complete rules, partial clauses and unassessed definitions are clearly distinguished. Unknown is not a negative recommendation. No All-in-One dependency. The native weighted-slot factor is displayed separately from strategic value, and unaffordable useful relics can be retained using the native lock.

![Relic and route illustration](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.4.0/src/codex/assets/news/release-140-relics.png)

## ◇ Interface and reliability

- Cross-engine validation tightens named Ritual tribute Levels, Synchro partner locks, family-qualified Xyz materials and Fusion activation requirements. A later Xyz detach cannot supply that same summon’s GY trigger, and partially understood relic effects no longer receive a speculative bonus.
- Coach distinguishes Normal and Special Summons from idle activation, suppresses ambiguous or blocked native actions, and only matches decision-specific history when the visible context agrees. Broad historical counts are not current action evidence.
- Local exports omit arbitrary version strings; Coach deck, relic and character context is excluded unless explicitly requested. The offline intake preserves an explicit native modded flag and leaves missing flags unknown.


- Compact, independently expandable advice controls, bounded to approximately one-third of the viewport, with larger touch targets, keyboard focus and reduced-motion support; native collection filtering and sorting stay where players expect them. Gold highlights incoming Main copies, teal compatible Extra, and dashed red proposed removals. Explicit **Accept** applies a reviewed edit via the native editor.
- Shop and route markers open compact explanations on tap or keyboard where native hit targets permit; otherwise they remain passive. Coach restores focus, closes with Escape, yields to native dialogs and uses a compact side rail in short landscape layouts.
- A deterministic build identifier is included in local diagnostics to distinguish preview packages sharing the same public version.
- Native draft data is reconciled with the catalogue only when the physical card index/ID and selected deck are consistent. Metadata changes invalidate stale advice; unknown printed values remain unknown.
- An optional illustrated **Codex Patch Notes** page is on the home screen rather than repeatedly interrupting the run.

## Coach and Review

Coach remains an optional visible-state assistant for solo campaign duels, not an autoplay system. It links an enabled native own-card action to the same typed Builder graph, including possible downstream nominal payoffs. Matching imported external observations can annotate an action, never reorder it or verify present legality. Review keeps observations, advice and uncertain results distinct. It does not infer a legal sequence from an unknown replay response or inspect opposing hidden cards. **Learn** adds optional local evidence imports, explicit local retention, and a conservative opt-in paired-report ordering signal for already-valid swap alternatives in the matching context. Native replay metadata and reported complete tests remain distinct; no automatic upload or replay execution.

![Review boundaries](https://raw.githubusercontent.com/Danny4897/duelist-codex/v1.4.0/src/codex/assets/news/release-140-review.png)

## Install or update

**Target game version: YGORD 0.2.72.** All-in-One is optional; AIO 3.1.0 and 3.1.3 catalogues are included in compatibility testing, not distributed with the mod. Existing 1.3.0 users can check for updates in Mods after this release becomes available. New users can install `Duelist-Codex-1.4.0.zip`. Review changed code before renewing trust and try a separate save first.

All recommendations are static or explicitly conditional hypotheses, not certified legal moves or win-rate claims. The resource diagrams are explanatory illustrations; the UI comparisons are controlled Chromium screenshots, not live device captures. Codex does not upload data automatically, change rules/RNG, purchase items, choose routes or edit decks without a deliberate choice.

Feedback: [report a bug or suggest a feature](https://github.com/Danny4897/duelist-codex/issues).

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
