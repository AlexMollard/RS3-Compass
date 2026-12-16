/**
 * One fixed colour per compared player slot, by position, never by rank.
 * Drawn from the shared data palette in styles.css; each player box also shows
 * its name and slot number, so colour never carries identity alone.
 * Amber comes last: it sits too close to the gold that marks a leader.
 */
export const PLAYER_COLOURS = [
  "var(--hue-blue)",
  "var(--hue-violet)",
  "var(--hue-green)",
  "var(--hue-red)",
  "var(--hue-amber)",
] as const;

export const playerColour = (index: number) =>
  PLAYER_COLOURS[index % PLAYER_COLOURS.length];
