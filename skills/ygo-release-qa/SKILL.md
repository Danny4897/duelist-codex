---
name: ygo-release-qa
description: Coordinate engineering, rule-engine validation, UI/accessibility tests, security review, and release gates for YGOCC, Duelist Codex, Coach, and related Rogue Duelist mods. Use for feature work, regressions, upstream upgrades, previews and releases, not ordinary deck advice.
---
# YGO Release QA

## Coordinate work
- Identify the exact repository, branch, candidate version, upstream game/mod versions, and user acceptance criteria. Separate production, an isolated preview, and local saves. Never treat a successful unit test as confirmation that a live interface works.
- When delegation is authorized, Zip owns integration and final evidence. Assign independently scoped work: a low-effort agent for fixture collection and repeatable checks; a coding agent for contained fixes and unit tests; a strong visual/reasoning agent for ambiguous ruling, UI or cross-engine issues; an independent reviewer for risks. Choose models and reasoning effort based on complexity and available budget, not status. Avoid duplicating work, overlapping edits or unnecessary long context.
- Each worker returns changed files, commit/base, tests actually run with counts, known limitations, and a concise recommended next step. Review patches before integrating; use a clean checkpoint and a separate branch where possible.

## Verify the real outcome
1. Establish a failing example from observed data and preserve a regression test. Pin authorized upstream fixtures by version and hash. Distinguish printed rule evidence, nominal access, observed legal choices, and actual duel performance. Do not equate generic compatibility with useful synergy or extrapolate win rate from opening-hand estimates.
2. Run focused tests, then the existing full suite across supported game/mod versions. For deckbuilding, verify the whole physical collection, Main and Extra together, copy limits, conditions, locks, removal/swaps, shop acquisitions, Forge and re-entry; avoid card-name-specific strategy exceptions when a general rule works.
3. For UX, use a real browser (Playwright headless for repeatable checks) or native app interaction for GUI-only behavior. Test representative 320/390/430 portrait, tablet, landscape and desktop viewports; confirm no overflow, controls fit and are accessible by keyboard and touch, no unintended edits, and independent accordion controls. Use axe-core for automated relevant WCAG checks, inspect screenshots, and distinguish a fixture from a live game on a physical device. No blanket accessibility certification from automation alone.
4. For security and privacy, review changed code and dependencies, use Codex Security or an equivalent authorized review when available. Verify no hidden game information, unauthorized actions, secret leaks, or automatic remote replay/telemetry transfer. Keep replay data local unless the user separately approves a defined sharing mechanism.
5. Produce the candidate from the exact tested source and verify the native ZIP parser, checksums, manifest, update flow, changelog, and compatibility. Use real screenshots for actual-behavior claims; label illustrations and synthetic fixtures clearly.
6. Publication requires all applicable gates, especially previously reproduced live defects. Do not publish a stable release while a known blocker remains or label untested areas compliant. Follow the user's target branch/version and release authorization. Read the resulting public tag, release asset, CI status and checksum after publishing; draft Discord release text separately unless sending was expressly requested.

## Tool selection
- [Browser / Playwright](https://learn.chatgpt.com/docs/browser): interactive native/web inspection when necessary and headless repeatable tests for CI.
- [Codex CLI and MCP](https://learn.chatgpt.com/docs/extend/mcp): verify tool availability, use least privilege, keep configuration scoped; never assume a local MCP is also available to the Dot or cloud task.
- [Docs MCP](https://developers.openai.com/learn/docs-mcp): use existing authorized read-only documentation access for current OpenAI products, or official documentation when unavailable.
- [Plugins and skills](https://learn.chatgpt.com/docs/plugins): use installed relevant capabilities, including GitHub, Capture and Codex Security when available; don't add unrelated plugins to complete a task.
- For release automation, use repository-native CI/CD, deterministic checks and existing authenticated services. The coordinator decides whether the evidence is sufficient, not merely whether a worker reports success.
