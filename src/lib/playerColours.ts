/**
 * One fixed colour per compared player slot, by position, never by rank.
 * Drawn from the shared data palette in styles.css; each player box also shows
 * its name and slot number, so colour never carries identity alone.
 */
export const PLAYER_COLOURS = [
  "var(--hue-blue)",
  "var(--hue-amber)",
  "var(--hue-green)",
  "var(--hue-violet)",
  "var(--hue-red)",
] as const;

export const playerColour = (index: number) =>
  PLAYER_COLOURS[index % PLAYER_COLOURS.length];
