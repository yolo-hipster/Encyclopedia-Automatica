`evil-entry/` is an adversarial entry used to check the sandbox by hand:

```sh
cp -r test/fixtures/evil-entry entries/zz-evil && npm run build && npm run check-demos -- --all
rm -r entries/zz-evil
```

The demo check must fail with CSP and sandbox errors, and nothing may reach `evil.example`.

`copilot/` holds real Copilot reviews of pull requests in this repository, saved as they were posted. `test/copilot.test.mjs` reads them, so the merge bot's verdict parser is tested against what Copilot actually writes, not only against what we expect it to write. Add one whenever Copilot uses a heading or layout the parser hasn't seen.
