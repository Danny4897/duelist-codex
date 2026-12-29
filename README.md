# Duelist Codex

A lightweight, deterministic companion mod for **Yu-Gi-Oh! Rogue Duelist**. Discover cards that fit your current deck, character loadout and relics before spending your resources.

**Current development version: 1.2.0 candidate.** Engine and DOM-fixture tests cover Rogue Duelist 0.2.70 / All-in-One 3.0.39 and 0.2.71 / All-in-One 3.1.0. Live in-game UI validation for 1.2.0 is still pending. All-in-One is optional.

## Features

- **Shop:** see your actual favorite and avoidance marks, contextual suggestions, and possible booster candidates without claiming pull probabilities.
- **Deck builder:** optional sorting and filtering by Codex recommendation; no changes to deck contents or player marks.
- **Route advisor:** compare visible shop rewards, relic offers and curses, with conditional explanations.
- **Forge:** identify surplus copies while respecting protected cards and known constraints.
- **Relic Graph:** 18 audited relic rules in 1.2.0, with target, cost, resource and lock prerequisites. Unsupported or changed rule text is not guessed.
- **Local export:** optional JSON evidence for further analysis, distinguishing actual player marks from static hypotheses. No telemetry or remote AI.

| Marker | Meaning |
| --- | --- |
| ★ | Player favorite |
| ✦ | Codex suggestion |
| ◇ | Conditional candidate |
| ✕ | Player exclusion |

Suggestions are hypotheses about synergy, **not win rates or guaranteed legal combos**. Codex never plays a duel, buys cards, chooses a route, alters the deck, or writes save files.

## Installation

Once an installable release is available, download its single mod ZIP from [Releases](https://github.com/Danny4897/duelist-codex/releases), import it into the game's Mod Manager, and review the code-mod permission prompt. Start on a separate save to check compatibility. To use your existing favorites, back up your normal save before switching to it. Disable or uninstall the mod through the Mod Manager to remove its UI.

Native automatic updates are optional. Published ZIPs include this repository as their update source; code updates may require renewed permission.

## Development

- `src/engine.js` and `src/relic-graph.js`: deterministic card and relic rules.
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

The latest local candidate passed 25/25 tests on 0.2.71 / AIO 3.1.0 and 24 passed plus one expected skip on 0.2.70 / AIO 3.0.39. These are fixture-based checks, not a live Electron test.

## Feedback

Please use [Issues](https://github.com/Danny4897/duelist-codex/issues) for bugs and suggestions. Include the game version, mod version, other enabled mods and a concise reproduction. Do not upload personal saves or sensitive logs.

## References

- [Yu-Gi-Oh! Rogue Duelist](https://github.com/Thronior/ygo-rogue-duelist)
- [Official modding documentation](https://github.com/Thronior/ygo-rogue-duelist/blob/v0.2.71/docs/modding/MODDING.md)
- [Rogue Duelist All-in-One](https://github.com/tKwNw/Rogue-Duelist-All-In-One)

An independent fan-made mod, not affiliated with Konami or the game's developers.
