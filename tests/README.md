# Tests

Playwright scripts that drive the game in Chrome. **Start with `node tests/check.mjs`** (the one-command check; add
`--compare` for changes that must leave the game the same). Everything about the tests, and which test covers what,
is in [../docs/testing.md](../docs/testing.md).

Single tests need the repo served first: `python3 -m http.server 8765` in the repo folder, then `node tests/<name>.mjs`.
Paths to Playwright and Chrome come from `tests/pw.mjs` (set `PLAYWRIGHT` / `CHROME` on another machine).
