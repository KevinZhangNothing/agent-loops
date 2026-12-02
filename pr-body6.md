Repo-local links still pointed at `main`, which does not exist here (default branch is `master`) — 11 dead links in 8 files.

| file | link |
| --- | --- |
| `README.md`, `README.zh-CN.md` | LICENSE badge |
| `examples/openclaw/ci-sweeper.md`, `examples/opencode/ci-sweeper.md` | `loop-cost` (`tree/`, not `blob/`, for a directory) |
| `scripts/issue-bodies/cursor-daily-triage.md`, `.../windsurf-daily-triage.md` | relative `../blob/main/...` made absolute — these files are pasted into issue bodies, where a relative path cannot resolve |
| `tools/loop-sync/package.json`, `src/cli.ts`, `dist/cli.js` | homepage / docs URL |

Not touched: links into other repos (`nousresearch/hermes`, `loop-engineering`) and the `main` default in `loop-worktree`, which is a generic tool default, not a link.

## Verification

- `grep -rn 'agent-loops/(blob|tree)/main' ` → no matches left
- target paths checked with the contents API: `LICENSE`, `tools/loop-cost`, `examples/grok/daily-triage.md`, `tools/loop-sync` all 200
- `node --check tools/loop-sync/dist/cli.js`, `package.json` still valid JSON

## Found while verifying: `docs/primitives-matrix.md` does not exist

33 references across `examples/` and `scripts/issue-bodies/` point at it, but the file was deleted in `2712b4f` ("docs: complete documentation restructuring") and its content is not in `docs/primitives.md`. Those links stay dead regardless of branch — needs a decision (restore from history, or repoint/remove the refs), so it is not part of this PR.
