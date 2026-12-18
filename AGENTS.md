# Vạn Kiếp Tu Tiên: Codex Coordinator

- The primary agent owns the plan, integration, validation and handoff. Start from the assigned branch and inspect the repository, nearby guidance, affected mod and release workflow before editing.
- For independent work, delegate bounded tasks and wait for results. Use `tutien_research` for evidence, `tutien_dev` for the patch, `tutien_qa` for tests and `tutien_review` for independent review. Give each writer exclusive files or a separate worktree. If named roles are unavailable, use native subagents with the same scope. If delegation is unavailable, say so; never simulate a subagent result.
- Work on a separate branch. Do not push to `main`, merge, dispatch publishing workflows, publish releases or tags, or force-push. Open a draft PR only within the user's approved scope and after inspecting its triggers. Report a blocker before doing anything that would publish.
- Read `PHAT-HANH.md` for build conventions. V8 source is `tools/htt_v8/`; `mods/ho_tro_tan_thu_tm_v8/main.js` is generated. V7 is separate. Do not hand-edit generated V8 output or alter versions, publish manifests or release ZIPs as collateral to unrelated work.
- Verify changed behavior. Prefer Playwright with a fresh browser context and disposable test data. Do not use real saves, accounts or sessions for CI. Only use desktop or cloud Computer Use on explicit request. Keep credentials, game bundles, saves and private screenshots out of commits and artifacts. Do not call a Chromium pass an iPhone Safari pass.
- Hand off the branch or draft PR, exact commands and results, baseline game/mod versions, remaining risks and what was not verified. Do not declare hosted Codex Cloud ready without evidence from that service.

See [Codex Coordinator](docs/codex-coordinator.md).
