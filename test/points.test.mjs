// Leaderboard points and the issue labels that advertise them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POINTS, POINTS_LABELS, pointsLabel } from '../scripts/lib/points.mjs';

test('points labels read naturally and cover every kind of contribution', () => {
  assert.equal(pointsLabel(3), '3 points');
  assert.equal(pointsLabel(1), '1 point');
  for (const n of Object.values(POINTS)) assert.ok(POINTS_LABELS[pointsLabel(n)]);
  assert.deepEqual(Object.keys(POINTS_LABELS), ['3 points', '1 point']);
});

test('the issue bot dry run still works with the points labels', async () => {
  const { execFile } = await import('node:child_process');
  const out = await new Promise((resolve, reject) =>
    execFile(process.execPath, ['scripts/issue-bot.mjs', '--dry-run'], { cwd: new URL('..', import.meta.url) }, (err, stdout) => (err ? reject(err) : resolve(stdout))),
  );
  assert.match(out, /tasks, \d+ not done/);
});
