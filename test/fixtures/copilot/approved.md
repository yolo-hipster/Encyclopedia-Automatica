<!-- ccr-overview-v2 -->

### 🟢 Approved

No active review issues were identified for the skill front-matter fix and added regression coverage.

**No open issues** 🎉

<details>
<summary><strong>What changed in this PR</strong></summary>

Fixes invalid YAML front matter so tools can load the `confirm-entry-bug` skill, addressing #200.

**Changes:**
- Quotes the skill description without changing its text.
- Adds regression coverage for all skills’ YAML parsing, folder-name matching, and nonempty descriptions.

| File | Description |
| ---- | ----------- |
| `test/​skills.test.mjs` | Adds front-matter validation for every skill. |
| `.agents/​skills/​confirm-entry-bug/​SKILL.md` | Quotes the description to make its YAML valid. |
</details>

<sub>Review effort: Balanced</sub>
