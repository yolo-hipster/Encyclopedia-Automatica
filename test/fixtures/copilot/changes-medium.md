<!-- ccr-overview-v2 -->

### 🟡 Changes recommended

The exploration path bypasses the subject-streak guard, allowing a third consecutive card from one subject while another subject remains unread.

<details open>
<summary><strong>1 open issue</strong></summary>

- <picture><source media="(prefers-color-scheme: dark)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-dark.svg"><source media="(prefers-color-scheme: light)" srcset="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.svg"><img src="https://github.githubassets.com/static/images/icons/copilot-code-review/medium-v2-light.png" alt="Medium severity" width="62" height="18" align="texttop"></picture> [Exploration cards bypass the consecutive-subject streak limit](https://github.com/yolo-hipster/Encyclopedia-Automatica/pull/223#discussion_r4850728822) · New
</details>

<details>
<summary><strong>What changed in this PR</strong></summary>

Addresses #188 by strengthening subject diversity in the feed’s standard ranking path.

**Changes:**
- Replaces the soft same-subject penalty with a hard eligibility check.
- Adds a regression test for readers with history.
- Updates the feed design documentation.

| File | Description |
| ---- | ----------- |
| test/​feed.test.mjs | Tests subject diversity with reading history across 20 seeds. |
| site/​feed-rank.js | Blocks third consecutive same-subject picks in `takeBest()` when alternatives remain. |
| docs/​design/​feed.md | Documents the new ranking constraint. |
</details>

<sub>Review effort: Balanced</sub>
