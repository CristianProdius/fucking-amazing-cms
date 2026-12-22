# Fork rules for Claude (AudiViz fork of Payload)

Read `AGENTS.md` first; it is upstream's guide and applies unchanged. This file adds the fork-specific rules; longer guidance is in `docs/audiviz/`.

- Branches: `main` is a pristine mirror of upstream; all work lands on `audiviz/main` (default branch). Sync procedure: `docs/audiviz/UPSTREAM-SYNC.md`. Releases: `docs/audiviz/RELEASING.md`. Dev loop and test suite: `docs/audiviz/DEV-LOOP.md`, `test/audiviz/`. Admin customisation map: `docs/audiviz/ADMIN-MAP.md`. Design brief: `docs/audiviz/DESIGN-BRIEF.md`.
- Keep fork changes inside `packages/ui`, `packages/next`, `packages/translations`, `docs/audiviz`, `tools/audiviz`, `test/audiviz` and `.github/workflows/audiviz-release.yml`; everything else follows upstream so merges stay cheap.
- Node 24 and pnpm 11 (`.tool-versions`). Never `git push --tags`; releases are created by the workflow from the tip of `audiviz/main`.
- Several projects share this machine: never stop containers or reuse ports you did not start; check with `lsof -nP -iTCP:<port> -sTCP:LISTEN`.
- Run the tests for what you changed, once; the relevant suite once at the end. Don't re-run passing tests or benchmark unless asked. For risky changes (release tooling, migrations) check as much as you need.
- Do what was asked; list other worthwhile work at the end and leave it alone. Verify claims from other agents against the source. End reviews with what is still weak or unchecked; two review rounds max unless asked.
- Commit messages end with `Co-Authored-By: Claude Mythos 5.1 <noreply@anthropic.com>`; stage only named files.
