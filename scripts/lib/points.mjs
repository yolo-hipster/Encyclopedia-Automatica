// Leaderboard points per kind of contribution. One table, so the stats page that awards the
// points and the issue labels that advertise them can't drift apart. No dependencies.

export const POINTS = { entry: 3, demo: 3, translation: 1, image: 1 };

/** The issue label that advertises a number of points: "3 points", "1 point". */
export const pointsLabel = (n) => `${n} point${n === 1 ? '' : 's'}`;

/** Every points label in use, as { name: description }. */
export const POINTS_LABELS = Object.fromEntries(
  [...new Set(Object.values(POINTS))].sort((a, b) => b - a).map((n) => [pointsLabel(n), `Worth ${pointsLabel(n)} on the contributors leaderboard when merged`]),
);
