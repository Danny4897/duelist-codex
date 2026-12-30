# Duelist Codex

A lightweight, deterministic companion mod for **Yu-Gi-Oh! Rogue Duelist**. Build with purpose instead of chasing individual card scores.

**Current public version: 1.4.0 · Target game: 0.2.72**

![Duelist Codex overview](src/codex/assets/news/release-140-overview.png)

[What's new](CHANGELOG.md) · [Installation](#installation) · [Development and privacy](DEVELOPMENT.md)

## Build and evolve your deck

- **Live Build Guide:** Main and Extra Deck suggestions refresh separately, using owned physical copies, exact printed material requirements and selected resource paths. Compact controls keep your collection in view; sort and filter through the native editor.
- **Deck Evolution:** review before/after changes or bounded 2–3-card packages. The model checks material availability, access, recovery, typed resource cycles and complementary roles, and rejects unsupported hard prerequisites. Click **Accept** only to apply the displayed edit through native controls. Manual favorites and avoidance marks remain yours.
- **Local semantic catalogue:** every loaded card and relic is indexed; precise typed effects and material/resource conditions are separated from unresolved or structural-only effects. Builder and Coach use the same conditional resource reasoning, not a generic bonus for a shared name. Unknown effects remain explicitly unassessed.
- **Full Deck Strategy (experimental):** compare complete plans from your owned cards and follow one step at a time. Opening-category and resource-coverage metrics are structural, not actual brick rates or win rates.
- **Native affinity:** read-only access to the game's original weights, automatic refresh after editing by default (optional). Used only to break ties between already coherent candidates; neither strategic score nor original affinity predicts pulls or wins.

![Resource-path illustration](src/codex/assets/news/release-140-builder.png)

## Shop, routes and Forge

Inspect contextual card, booster and relic advice. Compact markers sit beside visible rewards and shop relics, with timing, costs and conditional fit. Unknown conditions stay unknown. Optional Forge review is read-only and protects selected, favorite and useful copies; it never purchases or trades. Route advice evaluates visible rewards and curses without choosing a route.

| Marker | Meaning |
| --- | --- |
| ★ | Player favorite / best displayed route |
| ✦ | Codex suggestion |
| ◇ | Conditional candidate or tied route |
| ✕ | Player exclusion |

## Coach, Practice, Review and Learn

- **Optional solo Coach:** press Coach during campaign duels; review the visible board, legal controls displayed by the game and conditional options. Enabled own-card actions can show typed Builder resource links and nominal payoffs; matching external prior observations annotate but do not rank actions. No autoplay, opposing hidden information or inferred once-per-turn state.
- **Practice:** six deterministic exercises based on the deck; not a replay of your current game.
- **Review:** explicit local file import and optional read-only Run Chronicles. Native replay metadata and actual UI observations are distinguished from uncertain outcomes.
- **Learn:** local, opt-in evidence imports and retention. A conservative, explicitly enabled paired-report tie-break can prioritize already-valid static alternatives in the matching context. No automatic modifications, remote AI, uploads or claim of improved human win rate. Community contribution currently means explicit local anonymized export; no central receiver is available. See [privacy and limitations](DEVELOPMENT.md).

![Review boundaries](src/codex/assets/news/release-140-review.png)

All recommendations are **conditional/static hypotheses**, not guaranteed legal combos or optimal play. The game remains authoritative. Illustrations are original schematic diagrams, not game screenshots.

## Installation

Download the installable ZIP from [Releases](https://github.com/Danny4897/duelist-codex/releases), import it into the Mod Manager, and review the code-mod permission prompt. Start on a separate save to check compatibility. Back up your normal save before switching to it. Disable or uninstall the mod through the Mod Manager to remove its UI.

Target **YGORD 0.2.72**. All-in-One is optional; the CI uses official 0.2.72 and AIO 3.1.0 fixtures. Compatibility with older builds is not guaranteed by this release. Native automatic updates are optional; published ZIPs use this repository as their update source. Changed code requires renewed trust.

The home-screen **Codex Patch Notes** page explains each feature. No recurring news panel inside a run.

## Development and feedback

See [DEVELOPMENT.md](DEVELOPMENT.md) for the public source layout, test and package checks, privacy, and known limitations.

Report bugs or suggestions via [Issues](https://github.com/Danny4897/duelist-codex/issues). Include game and mod versions, other enabled mods and a concise reproduction. Never post personal saves, raw replays, sensitive logs or private run context.

## References

- [Yu-Gi-Oh! Rogue Duelist](https://github.com/Thronior/ygo-rogue-duelist)
- [Official 0.2.72 modding documentation](https://github.com/Thronior/ygo-rogue-duelist/blob/v0.2.72/docs/modding/MODDING.md)
- [Rogue Duelist All-in-One](https://github.com/tKwNw/Rogue-Duelist-All-In-One)

An independent fan-made mod, not affiliated with Konami or the game's developers.
