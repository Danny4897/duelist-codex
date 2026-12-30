# Development and privacy

## Source of truth

- `src/codex/common.js` contains the validated consolidated deterministic model, within named sections for relic/effect graphs, material requirements, balance/copy guidance, strategies, evolution, shop/Forge and visible UI. Its structural Lua facts are compact flags only, **not raw game scripts**. Keep the sections cohesive; source extraction/refactors require byte-identical entry or behavioral verification before release.
- `src/codex/learn.js` and `coach-learn.js`: optional local evidence import, retention, guarded paired-report ordering, and typed visible-action explanations; prior observations never rank actions in a duel.
- `src/codex/main.js`, `deck-builder.js`, `opponent-select.js`, `route-advisor.js`: native adapters and explicit visible-state interactions. Physical native deck views are validated before reconciling catalogue metadata; unknown generated stats remain unknown.
- `src/codex/python/commands.py`: narrowly scoped read-only native affinity command. Does not mutate game weights, RNG, save files, or player marks.
- `src/codex/mod.json`, `menus.json`, `i18n`, CSS and original assets: native package metadata/presentation.
- `regression/`: synthetic or official publicly obtained fixture tests. No user run fixtures, installed game assets, raw replay corpus or private notes.
- `build.cjs` / `build.mjs`: deterministic assembly from the validated source. `mod/` and `dist/` are generated layouts; do not hand-edit compiled entries. Previous release source modules are deliberately not maintained in parallel.

Use Node.js 24 and Python 3. Tests use Linkedom for isolated DOM callbacks.

```sh
npm ci --prefix testdeps --no-audit --no-fund
node build.mjs
node regression/prepare.mjs
# Set both to the official hash-verified assets used by CI:
export YGORD_FIXTURE_DIR=/path/to/extracted-official-fixture
export YGORD_AIO_FIXTURE_ZIP=/path/to/All-In-One-3.1.0.zip
node --test regression/*.test.mjs
```

The fixture directory must contain `game/content.json` from YGORD 0.2.72. CI fetches the official game Web ZIP and AIO 3.1.0 ZIP over HTTPS and verifies SHA-256 before use. The third-party game/AIO archives are never distributed. Fixture tests verify deterministic logic and DOM integration; native desktop acceptance and update-path testing are separate checks. Compatibility with older versions and arbitrary mod combinations is not certified.

The public release workflow validates before building the whitelisted installable ZIP. Its manifest ID must remain `duelist-codex`, version must match the stable `vX.Y.Z` Git tag, and exactly one installable mod ZIP plus SHA-256 checksum is attached to each release. The native updater reads GitHub's latest stable release and checks the published digest. Do not tag/publish before all validation and review gates pass. Changed code requires the player's renewed consent.

## Learn, Review and data boundaries

Learn is deliberately opt-in. It accepts user-selected local supported records; optional native archive reading depends on installed compatible APIs. Native replay metadata is not the same thing as legally decoded action traces. External complete reports are reported observations, not re-executed replays. Learn may use an explicitly enabled, exact-context paired comparison with at least four pairs, at least three better and no worse, capped at a modest ordering bonus among **already valid** static alternatives. This is not a general win-rate model, nor does it override compatibility gates or apply edits. Choose local persistence explicitly; otherwise session data stay in memory. Summary export is deliberate and anonymized by default; optional deck IDs are user-controlled. No remote telemetry, upload, hosted AI or hidden opponent data. Never commit or distribute real replay files or private run fixtures.

Coach uses only visible interface evidence and on-demand advice. It cannot certify every effect, interruption, target, remaining summon, once-per-turn restriction or optimal sequence. Recommendations remain nominal/conditional; not validated win-rate guarantees. Native updater authorization, game code trust, and player-confirmed native deck actions remain separate.

### Optional local corpus intake CLI

`node tools/codex-replay-intake.cjs INPUT_FOLDER OUTPUT.json.gz` reads only regular `.json` replay files in an explicitly specified directory. Output must be a new path outside the input directory; there is no overwrite or network access. The tool removes original filenames and selected metadata, uses pseudonymous run groups, scans retained passive-script text for possible identifiers, and rejects unsupported formats, hidden/risky fields and duplicate records. The resulting corpus still contains replay setup, response and passive-script data for local review: **keep it private**, do not publish or upload it. The adapter does not execute Lua or replay the game. Learn supports explicit local import of the resulting archive. Synthetic self-test: `node tools/codex-replay-intake-test.cjs`.

Coach can import a linked external visible-decision report with exact complete reported trace identity and a compatible visible snapshot/action. Only coarse own visible action categories and public counts are retained; no hidden zones, opponent card identities or raw options. Reports with incomplete run context are labeled incomplete. Prior observations annotate — never certify a legal state or change action priority. The contribution export is local/anonymized; there is no community server endpoint yet.

### Optional native replay verifier (developer-only)

`tools/replay-verifier/` contains source and synthetic tests for an offline, hash-pinned native WASM verification tool. It is not part of the mod ZIP. The operator must supply authorized local input and audited exact official/AIO assets; no such assets or replay data are bundled. Do not execute arbitrary community Lua/replay uploads; read the tool README and use an isolated offline OS sandbox. Historical reconstructions remain compatibility-only, not evidence of actual past installed context.

## Local semantic layer and reproducible audits

`src/codex/card-semantics.js` compiles the loaded card metadata and printed clauses into a versioned local record. Level, Rank and Link rating are distinct. Precise typed clauses, provider/payoff pairs, recipe slots, operation-only observations and structural references are represented separately; the latter two do not grant strategic points on their own. The generator does not execute Lua, infer hidden zones or solve all legal sequences. Existing structural features may describe an older/reference script and never establish current runtime legality. The cache uses card object identity plus a metadata/text fingerprint so native reconciled records invalidate it. `src/codex/relic-semantics.js` uses the same conservative principle for relics; the current native weighted-slot factor is displayed separately from strategic value.

The full catalogue audit accepts base and optional AIO data from the operator's authorized local fixture. No raw third-party cards, scripts, private run data or replay inputs are packaged. After `node regression/prepare.mjs`, the optional `tools/card-semantic-sweep.mjs` accepts explicit local native content JSON, draft-fixture JSON, optional-content ZIP, compiled API path and sample range; it writes static composition measurements to stdout. The companion `tools/relic-sweep.mjs` checks conditional relic assessments for the supplied physical selections. Pass `--exact-selected` after the optional AIO ZIP to prevent the audit from adding extra owned cards; use this when validating a completed Builder selection. These are fixture and static planning checks, not CPU duel victories or actual brick rates. Keep generated selections and real play inputs private.
