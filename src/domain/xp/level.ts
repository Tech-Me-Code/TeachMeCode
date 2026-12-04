/**
 * Courbe de niveaux v1.
 *
 * Niveau 1 : 0–99 XP
 * Niveau 2 : 100–399 XP
 * Niveau 3 : 400–899 XP
 * Niveau n : (n - 1)^2 * 100 XP
 *
 * La courbe est volontairement simple et déterministe. Elle pourra être
 * remplacée par une table configurable sans changer les appelants.
 */
export const XP_PER_LEVEL_STEP = 100;

export function levelFromXp(xp: number): number {
  if (!Number.isFinite(xp) || xp < 0) {
    throw new RangeError("XP must be a non-negative finite number");
  }

  return Math.floor(Math.sqrt(xp / XP_PER_LEVEL_STEP)) + 1;
}

export function xpForLevel(level: number): number {
  if (!Number.isInteger(level) || level < 1) {
    throw new RangeError("Level must be an integer greater than or equal to 1");
  }

  return (level - 1) ** 2 * XP_PER_LEVEL_STEP;
}

export function xpProgressInLevel(xp: number): {
  level: number;
  current: number;
  required: number;
  ratio: number;
} {
  const level = levelFromXp(xp);
  const floor = xpForLevel(level);
  const ceiling = xpForLevel(level + 1);
  const required = ceiling - floor;
  const current = xp - floor;

  return {
    level,
    current,
    required,
    ratio: required === 0 ? 1 : current / required,
  };
}
