// Reading Copilot's review as the merge signal. Everything here must fail closed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { copilotVerdict, parseCopilotReview } from '../scripts/lib/copilot.mjs';

// Real reviews, recorded as Copilot posted them on this repository.
const recorded = (name) => readFileSync(new URL(`./fixtures/copilot/${name}.md`, import.meta.url), 'utf8');

const BOT = { login: 'copilot-pull-request-reviewer[bot]', type: 'Bot' };
const icon = (v) => `<picture><source srcset="a.svg"><source srcset="b.svg"><img src="c.png" alt="${v} severity" width="62" height="18"></picture>`;
const ok = '<!-- ccr-overview-v2 -->\n\n### 🟢 Approval recommended\n\nNo active review issues are recorded.\n\n**No open issues** 🎉\n\n<details>\n<summary><strong>What changed in this PR</strong></summary>\nText.\n</details>';
const changes = (...sev) => `<!-- ccr-overview-v2 -->\n\n### 🟡 Changes recommended\n\nSummary.\n\n<details open>\n<summary><strong>${sev.length} open issue${sev.length === 1 ? '' : 's'}</strong></summary>\n\n${sev.map((v) => `- ${icon(v)} [Something](https://example.org) · New`).join('\n')}\n</details>`;
const by = (body, extra = {}) => ({ user: BOT, state: 'COMMENTED', commit_id: 'abc', body, ...extra });
const state = (reviews, sha = 'abc') => copilotVerdict(reviews, sha).state;

test('the verdict, the count and the severities are read from the review', () => {
  assert.deepEqual(parseCopilotReview(ok), { verdict: 'approve', count: 0, severities: [] });
  assert.deepEqual(parseCopilotReview(changes('Low', 'High')), { verdict: 'changes', count: 2, severities: ['low', 'high'] });
  assert.equal(parseCopilotReview('Approval recommended, I think.').verdict, null, 'the verdict must be a heading');
  assert.equal(parseCopilotReview(`${'filler\n'.repeat(200)}### Approval recommended`).verdict, null, 'and near the top');
});

test('approval passes; nits pass; anything above a nit does not', () => {
  assert.deepEqual(copilotVerdict([by(ok)], 'abc'), { state: 'pass', issues: 0 });
  assert.deepEqual(copilotVerdict([by(changes('Low'))], 'abc'), { state: 'pass', issues: 1 });
  assert.equal(state([by(changes('Low', 'Low', 'Low'))]), 'pass');
  assert.equal(state([by(changes('Medium'))]), 'changes');
  assert.equal(state([by(changes('Low', 'High'))]), 'changes');
  assert.equal(state([by(changes('Critical'))]), 'changes', 'an unknown severity is not a nit');
});

test('anything unclear is not a pass', () => {
  assert.equal(state([]), 'missing');
  assert.equal(state([by('Looks good to me!')]), 'missing');
  assert.equal(state([by(ok, { commit_id: 'older' })]), 'missing', 'a review of another commit');
  assert.equal(state([by(ok, { user: { login: 'copilot-pull-request-reviewer[bot]', type: 'User' } })]), 'missing', 'not a bot account');
  assert.equal(state([by(ok, { user: { login: 'helpful-bot[bot]', type: 'Bot' } })]), 'missing', 'another bot');
  assert.equal(state([by(ok, { user: { login: 'mallory', type: 'User' } })]), 'missing', "a person pasting Copilot's words");
  assert.equal(state([by(changes('Low', 'Low').replace('2 open issues', '3 open issues'))]), 'changes', 'an issue without a readable severity');
  assert.equal(state([by(changes('Low').replace(/alt="Low severity"/, 'alt=""'))]), 'changes');
  assert.equal(state([by(ok.replace('**No open issues** 🎉', '<strong>2 open issues</strong>'))]), 'missing', 'a verdict that contradicts its own count');
});

test('the latest review of the commit is the one that counts', () => {
  assert.equal(state([by(changes('High')), by(ok)]), 'pass');
  assert.equal(state([by(ok), by(changes('High'))]), 'changes');
  assert.equal(state([by(ok, { commit_id: 'older' }), by(changes('High'))]), 'changes');
});

test('real recorded reviews: every verdict Copilot has used here is read', () => {
  assert.deepEqual(parseCopilotReview(recorded('approved')), { verdict: 'approve', count: 0, severities: [] });
  assert.deepEqual(copilotVerdict([by(recorded('approved'))], 'abc'), { state: 'pass', issues: 0 });
  assert.deepEqual(parseCopilotReview(recorded('changes-medium')), { verdict: 'changes', count: 1, severities: ['medium'] });
  assert.equal(state([by(recorded('changes-medium'))]), 'changes');
  assert.deepEqual(parseCopilotReview(recorded('closer-look')), { verdict: 'closer-look', count: 0, severities: [] });
});

test('"Needs a closer look" with nothing open passes, and says so', () => {
  assert.deepEqual(copilotVerdict([by(recorded('closer-look'))], 'abc'), { state: 'pass', issues: 0, closerLook: true });
  // This one lists four medium issues as resolved since the last review: they are not open.
  assert.deepEqual(parseCopilotReview(recorded('closer-look-resolved')), { verdict: 'closer-look', count: 0, severities: [] });
  assert.deepEqual(copilotVerdict([by(recorded('closer-look-resolved'))], 'abc'), { state: 'pass', issues: 0, closerLook: true });
});

test('"Needs a closer look" with open issues follows the same rule as changes', () => {
  const closer = (...sev) => changes(...sev).replace('🟡 Changes recommended', '🔵 Needs a closer look');
  assert.deepEqual(copilotVerdict([by(closer('Low'))], 'abc'), { state: 'pass', issues: 1, closerLook: true });
  assert.equal(state([by(closer('Medium'))]), 'changes');
  assert.equal(state([by(closer('Low', 'High'))]), 'changes');
  assert.equal(state([by('### 🔵 Needs a closer look\n\nNo count anywhere.')]), 'missing', 'no readable count');
});

test('issues listed as resolved do not count against a review whose open issues are all nits', () => {
  const body = `${changes('Low')}\n\n<details>\n<summary><strong>2 resolved since last review</strong></summary>\n\n- ${icon('High')} [Old](https://example.org)\n- ${icon('Medium')} [Older](https://example.org)\n</details>`;
  assert.deepEqual(parseCopilotReview(body), { verdict: 'changes', count: 1, severities: ['low'] });
  assert.equal(state([by(body)]), 'pass');
});
