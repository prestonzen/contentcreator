# contentcreator

A mobile-first field guide for filming travel and gaming content: shot checklist, LIVE checklist, spoken slate, gear guide, GoPro presets, hooks, a voice recording guide with a reading script, and content rules. It works offline after the first visit.

Live: https://contentcreator.prestonzen.com

## Edit

- **Pages:** `src/pages/*.html`. The first line is `<!--Title|tab|Description-->`.
- **Reading script:** `src/script.txt`. A block starts with `## Title | set | direction`, where `set` is `main`, `stream` or `whisper`.
- **Build:** `node build.mjs` (no dependencies). It writes `docs/`.
- **Deploy:** push to `main`. Cloudflare Pages publishes `docs/` automatically.

Commit both `src/` and `docs/`. This repo is public, so keep recordings, account details and private notes out of it.
