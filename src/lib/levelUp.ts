import type { PlayerEvent } from "./playerTypes.ts";

export interface LevelUp {
  skill: string;
  level?: number;
}

export function levelUp(event: PlayerEvent): LevelUp | undefined {
  if (!event.type.startsWith("rs_plog_levelup")) return undefined;
  const skill = /^Levell?ed up (.+?)\.?$/i.exec(event.text.trim())?.[1];
  if (!skill) return undefined;
  const level = Number(/\blevel (\d+)/i.exec(event.details)?.[1]);
  return { skill, level: level > 0 ? level : undefined };
}
