# Native replay verifier (developer lab, version 1)

This standalone Node.js 24 tool reproduces an **authorized, local** Rogue Duelist replay corpus in the matching original OCGCore WASM runner. It is not part of the mod ZIP, does not alter YGORD, does not upload to YGORD or another service, and does not play/suggest a live move. It extracts a hash-pinned official web archive into a temporary directory, appends tiny export instrumentation to a *copy* of its loader, and invokes the game's actual card/script resolver, `DuelEngine.start` and `DuelEngine.respond`. It never chooses a substitute response. `RETRY`, core/script errors, premature finish, missing metadata, and incomplete records are excluded rather than counted as losses.

## Trust and inputs

Run in an isolated offline environment with `node` (24+) and `unzip` available. Obtain the exact official web archive separately from the original project's official release page; the verifier checks its SHA-256, game version, and native WASM SHA-256. No official game resources, card scripts, original replay files, or third-party assets are distributed here. The only approved AIO input in this lab is the exact locally audited AIO 3.1.0 card JSON and native Lua fixture with embedded known hash pins. To support a different mod version, separately audit and pin its exact data/Lua; *do not* edit a trust pin merely to make an unverified external file run.

The corpus is produced by a separate local mod-on intake adapter, schema `codex-private-replay-corpus` v1. The raw local generated passives required for deterministic replay contain Lua. Only use a locally authorized corpus with reviewed provenance and an independently known SHA-256; the lexical safety gate is a defense-in-depth check, not a general Lua sandbox. Do not execute arbitrary community uploads. All replay execution occurs through the hash-pinned native WASM engine. Network and browser replay persistence are disabled inside the process. Use an OS sandbox denying network and restricting files as an additional boundary. No file in the installed game directory is used as output. Existing report paths are not overwritten.

```
node verify-native-replays.mjs \
  --version 0.2.72 \
  --web /path/to/official-web-0.2.72.zip \
  --corpus /path/to/authorized-local-corpus.json.gz \
  --corpus-sha256 <independently-reviewed-sha256> \
  --aio-cards /path/to/authorized-AIO-3.1.0-cards.json \
  --aio-lua /path/to/authorized-AIO-3.1.0-audited-lua.json.gz \
  --out /path/to/private-verified-trace.json \
  --coach-out /path/to/private-visible-decisions.json
```

The optional `--coach-out` captures only own simple visible Idle/Battle/Chain decisions and the exact native legal candidate set at the prompt. Alternative multi-target or material-selection prompts are intentionally excluded from this sidecar instead of being reconstructed. `optionOrdinal` identifies a specific entry in the displayed choice list. Identical semantic card actions may still have distinct effects/locations; no best-move conclusion follows from the observation. Opponent hand/deck counts are allowed; opponent hidden card IDs are not exported. The sidecar is for explicit private analysis, not an automatic Coach policy.

`--compatibility-only` is required for 0.2.69/70/71, whose historical installed AIO version cannot be established by the native replay schema. Successful complete sequences under matching official game/core + audited 3.1.0 AIO are compatibility reconstructions only, not verified historical mod contexts. No Learn trace or Coach output is produced in this mode.

Even in 0.2.72, native replay v1 omits full active mod list, pilot identity, exact relic inventory and campaign constraints beyond deterministic embedded passive script and start rules. This verifier exports the known context and cryptographic digests; it does not invent that missing context. Importing the trace in a separate process is an external verification report, not a cryptographic attestation of an arbitrary JSON document. Do not convert observational wins into causal card-level scores or rank adjustments without controlled, matched evidence.

## Schemas

`codex-learn-verified-trace` v1 contains `provenance`, `coverage`, and `records[]`. Each record includes `sourceReplayDigest`, `inputDigest`, `scenarioDigest`, `verifier` (completed, legalReplay, expected/replayed responses, error count), `context` (ordered own deck and exact known native-start fields, passive digest), sanitized numeric `sourceSignal`, `result` (actual outcome and aggregate own native-message metrics), and `ownEvents` (summon confirmations, activation declarations, own draws, own grave→hand/monster-zone recovery, own chain negation/disable). Own events use only initially owned deck-member card IDs; aggregate metrics include other own cards. `responseIndex=-1` denotes opening events preceding recorded responses. An activation declaration is not proven effect resolution; grave movement is not necessarily a card's causal contribution. Damage includes the core's damage messages, not estimated lethal.

`codex-native-visible-decisions` v1 contains source replay digest, game/core, response-count verification and observations of each included own prompt. Snapshots expose only own hand/field/grave, both LP, public opposing board and counts; face-down opponent identities and opposing hand/deck contents are excluded. Legal options and chosen options are normalized action/cardId/optionOrdinal tuples. No raw action response arrays, hidden data, passive Lua, or raw user identifiers are exported.

`codex-native-compatibility-report` v1 exports coverage only in historical mode and has an empty `records` array. The policy excludes duplicates/unsupported shape or inputs, partial files, missing cards, script/core error and mismatches. Hashes identify inputs without reproducing opponents' hidden cards.

## Testing

```
node --test native-message-evidence.test.mjs
```

Three unit tests cover native-message aggregation, failed summon handling, and Coach legal-choice/hidden-state privacy. Real verification is meaningful only on authorized local corpora under exact hash-pinned assets; successful historical compatibility runs are not verified historical mod contexts. No sample corpus, user-run report, or third-party game file is included.
