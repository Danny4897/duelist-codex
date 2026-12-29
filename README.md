# Duelist Codex

A lightweight, deterministic companion mod for **Yu-Gi-Oh! Rogue Duelist**. Discover cards that fit your current deck, character loadout and relics before spending your resources.

**Current public version: 1.3.0.** Adds selected-deck Xyz/Rank-Up paths, conditional effect gates and role-aware guide priority. The Codex Lab combines Builder, Coach Practice, local Review and an optional in-duel visible-state Coach for solo campaign runs. Native legal-action access is still limited to controls shown by the game. A displayed action is not a verified outcome or optimal action. All-in-One is optional.

![Duelist Codex Live](mod/assets/news/release-13-public-hero.png)

Read [What’s new](CHANGELOG.md), or open the illustrated notes from the in-game deck builder or shop.

## Features

- **Coach in duel:** during a solo campaign run, press Coach next to Options. An on-demand panel reads visible own hand, visible field, LP, phase, relic status and displayed native action controls. It offers context-aware target/engine/attack guidance or abstains. No opposing hidden cards, no raw engine methods, and no automated action. Open the native card-action menu to make more legal options visible.
- **Feedback:** a consulted hint can be marked helpful/not helpful; a subsequent native choice click (while that exact hint remains current) is an observation of UI intent, not execution or resolution. Export from Lab → Review. Session-local and separated by deck composition; never changes ratings automatically.

- **Codex Lab:** open from the main menu, deck builder or shop. Builder uses the current effect-aware engine; Practice prioritizes six native-tested exercise scenarios based on the selected deck (not the current duel).
- **Review:** explicit local import of solo .ygoreplay metadata or Run Chronicles JSON, optional read-only archive access for installed Run Chronicles 1.1.0. No script execution, hidden opposing cards, or remote transfer. An exact native setup can associate a replay with one matching observation; a replay isn't simulated by the importer. Context matching distinguishes current-run deck/relic/version records from other versions or missing setup. Observations prompt investigation; no automatic mutations or claims of pilot mistakes.

- **Shop:** see your actual favorite and avoidance marks, contextual suggestions, possible booster candidates without pull probabilities, and separate useful/conditional relic badges with visible cost and prerequisites.
- **Deck builder:** optional sorting and filtering by Codex recommendation; explicit Accept modifies selected deck copies using the native editor. No automatic edits or changes to player marks.
- **Route advisor:** compare visible shop rewards, relic offers and curses, with conditional explanations.
- **Forge:** optional acquisition advice for verified Rogue Ascension Community Edition 1.1.0; read its actual visible catalog and cost on request, protect selected/favorite/signature/forged and potentially useful copies, distinguish manual review from covered payment. Unsupported versions never claim availability or price.
- **Full Deck Strategy (experimental):** discover coherent families and compatible cross-engine material routes from owned copies, compare complete 20/30/40-card lists, choose Follow, and review each Add or Accept. The displayed opening metrics are structural, not duels; generic and guided pilot outcomes may differ.
- **Deck Evolution:** review up to three independent owned-card replacements or surplus trims, plus bounded 2–3-card packages evaluated as one final deck. Protect favorites, named materials, access and recovery; no automatic changes.
- **Lua reference index:** structural flags for 13,609 exact script IDs, including all 9,691 non-normal cards in the combined installed catalogue. Native/AIO definitions override the MDPro4 reference. No script execution or legal-activation guarantee.
- **Effect Graph:** directed printed target/access links, conditional payoffs, optional branches, anti-synergies and actual response costs. Static evidence, not a fully general rules interpreter.
- **Deck Balance:** inspect playable bodies, broadly useful responses, tutors, draw and recovery; prioritize missing roles and review a possible swap using cards already owned. The opening-body statistic is not a brick-rate or win-rate estimate. Optional Codex (Deck balance) sort leaves native favorites unchanged.
- **Relic Graph:** 18 audited relic rules in 1.2.0, with target, cost, resource and lock prerequisites. Unsupported or changed rule text is not guessed.
- **Local export:** optional JSON evidence for further analysis, distinguishing actual player marks from static hypotheses. No telemetry or remote AI.

| Marker | Meaning |
| --- | --- |
| ★ | Player favorite |
| ✦ | Codex suggestion |
| ◇ | Conditional candidate |
| ✕ | Player exclusion |

Suggestions are hypotheses about synergy, **not win rates or guaranteed legal combos**. Codex never plays a duel, buys cards, chooses a route, changes your deck without explicit approval, or directly writes save files.

## Live deckbuilding guide
Click **Sort Codex** or select **Codex (Build guide)** to put the current next card first. Hover or tap the underlined card name to see its printed details; the response panel adapts to the available viewport. Counts are selected / recommended, not legal limits. The compact next-card heading expands into starter, connected engine/material, nominal Extra Deck, response and recovery priorities; unrelated body fillers are explicitly separated. It refreshes on selection and considers remaining physical copies. Synchro material routes are catalog hypotheses, not validated duel actions. Manual stars and the player’s deck remain untouched. Local JSON exports include the guide and suggested copy counts as static evidence.

## Installation

Download the installable mod ZIP from [Releases](https://github.com/Danny4897/duelist-codex/releases), import it into the game's Mod Manager, and review the code-mod permission prompt. Start on a separate save to check compatibility. To use your existing favorites, back up your normal save before switching to it. Disable or uninstall the mod through the Mod Manager to remove its UI.

Native automatic updates are optional. Published ZIPs include this repository as their update source; code updates may require renewed permission.

## Development

- `src/balance.js`: read-only composition and marginal role guidance.
- `src/build-plan.js`: live role sequencing and conservative two-card nominal Synchro routes.
- `src/copy-guide.js`: marginal physical-copy targets and diversity guidance.
- `src/engine.js` and `src/relic-graph.js`: deterministic card and relic rules.
- `src/effect-graph.js`: directed explicit effects, payoff access, restrictions, and conditional response gates.
- `src/forge-advice.js`: version-pinned read-only Forge adapter and protected sacrifice review.
- `src/resource-fit.js`: explicit typed-resource relationships with printed restrictions.
- `src/evolution.js`: bounded marginal swap/trim comparisons.
- `src/shop-relics.js`: visible, affordable relic advice and pinned mechanical prerequisites.
- `src/route-engine.js`: visible route reward and risk scoring.
- `src/ui.js`: scoped DOM presentation.
- `src/main.js`, `src/deck-builder.js`, `src/opponent-select.js`: game API adapters.
- `mod/`: installable package layout.
- `test/`: engine and DOM integration tests.

Build with Node.js 24 and Python 3:

```sh
node build.mjs
python package.py
```

The CI workflow downloads hash-pinned official game and All-in-One test fixtures, builds the mod and runs the engine/DOM suite against both versions. Third-party assets are not included in the repository or release ZIP. To reproduce locally, set `YGORD_FIXTURE_DIR` to a directory with `game/content.json` extracted from the official Web ZIP, and `YGORD_AIO_FIXTURE_ZIP` to the corresponding All-in-One archive:

```sh
npm ci --prefix testdeps --no-audit --no-fund
node build.mjs
node --test test/*.test.mjs
```

The latest local candidate passed 105 tests (2 optional evidence skips) on 0.2.71 / AIO 3.1.0 and 104 passed (3 skips) on 0.2.70 / AIO 3.0.39. These are fixture-based checks, not a live Electron test.

## Feedback

Please use [Issues](https://github.com/Danny4897/duelist-codex/issues) for bugs and suggestions. Include the game version, mod version, other enabled mods and a concise reproduction. Do not upload personal saves or sensitive logs.

## References

- [Yu-Gi-Oh! Rogue Duelist](https://github.com/Thronior/ygo-rogue-duelist)
- [Official modding documentation](https://github.com/Thronior/ygo-rogue-duelist/blob/v0.2.71/docs/modding/MODDING.md)
- [Rogue Duelist All-in-One](https://github.com/tKwNw/Rogue-Duelist-All-In-One)

An independent fan-made mod, not affiliated with Konami or the game's developers.
