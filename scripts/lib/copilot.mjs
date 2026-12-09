// Copilot's review as the merge signal for content pull requests.
// No dependencies: the privileged auto-merge job imports it without npm install.
//
// The repository asks Copilot to review every pull request. Its review is a comment review
// from the bot account below, tied to a commit, that opens with a verdict heading and lists
// its open issues, each with a severity. Four headings have been seen: "Approval recommended",
// "Approved", "Changes recommended" and "Needs a closer look" (it has no open issue, but wants
// a person to judge something, often because it could not open the cited sources). The format
// is GitHub's and undocumented, so everything here fails closed: a review that can't be read
// is not a pass. test/fixtures/copilot/ holds real reviews, recorded as they were posted.

export const COPILOT_LOGINS = new Set(['copilot-pull-request-reviewer[bot]', 'Copilot']);
export const NIT = 'low'; // issues of this severity don't block

const VERDICTS = { 'approval recommended': 'approve', approved: 'approve', 'changes recommended': 'changes', 'needs a closer look': 'closer-look' };

/**
 * Read one review's text: { verdict: 'approve' | 'changes' | 'closer-look' | null,
 * count: open issues or null, severities: [...] of the open issues }. Only the first lines can
 * hold the verdict, and it must be a heading. Issues listed as resolved are not open issues.
 */
export function parseCopilotReview(body) {
  const text = String(body || '').replace(/\r\n?/g, '\n');
  const heading = /^\s{0,3}#{1,6}[ \t]+(?:[^\sA-Za-z]+[ \t]+)?(Approval recommended|Approved|Changes recommended|Needs a closer look)[ \t]*$/im.exec(text.slice(0, 600));
  const verdict = heading ? VERDICTS[heading[1].toLowerCase()] : null;
  const n = /(\d+)\s+open issues?\b/i.exec(text);
  const count = n ? Number(n[1]) : /\bNo open issues\b/i.test(text) ? 0 : null;
  // Severities are read from the "N open issues" block only: a review also lists what was
  // resolved since the last one, with the same icons, and those are not open.
  const open = n ? (/^([\s\S]*?)<\/details>/i.exec(text.slice(n.index)) || [])[1] : '';
  const severities = [...(open || '').matchAll(/alt="([A-Za-z]+) severity"/g)].map((m) => m[1].toLowerCase());
  return { verdict, count, severities };
}

/**
 * Copilot's verdict on exactly this commit: { state: 'pass' | 'changes' | 'missing', issues }.
 * - pass: "Approval recommended" or "Approved"; "Changes recommended" where every open issue
 *   is a nit; or "Needs a closer look" under the same rule, in which case the result also
 *   carries closerLook: true. Only the content lane asks, and content is low-risk enough
 *   that a closer look with nothing open does not hold it.
 * - changes: it found something above a nit.
 * - missing: no review of this commit by Copilot's bot account, or one that can't be read.
 * A review typed by a person, whatever it says, is not Copilot's.
 */
export function copilotVerdict(reviews, headSha) {
  const mine = (reviews || []).filter((r) => r.user && r.user.type === 'Bot' && COPILOT_LOGINS.has(r.user.login) && r.commit_id === headSha);
  const last = mine.at(-1); // the API lists reviews oldest first
  if (!last) return { state: 'missing', issues: null };
  const { verdict, count, severities } = parseCopilotReview(last.body);
  if (verdict === 'approve') return count === null || count === 0 ? { state: 'pass', issues: 0 } : { state: 'missing', issues: null };
  if (verdict === 'closer-look') {
    if (count === null) return { state: 'missing', issues: null };
    if (count === 0) return { state: 'pass', issues: 0, closerLook: true };
    if (severities.length !== count) return { state: 'changes', issues: count };
    return severities.every((s) => s === NIT) ? { state: 'pass', issues: count, closerLook: true } : { state: 'changes', issues: count };
  }
  if (verdict === 'changes') {
    // Every listed issue must be accounted for before calling them all nits.
    if (count === null || count < 1 || severities.length !== count) return { state: 'changes', issues: count };
    return severities.every((s) => s === NIT) ? { state: 'pass', issues: count } : { state: 'changes', issues: count };
  }
  return { state: 'missing', issues: null };
}
