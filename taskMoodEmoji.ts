/**
 * Mood is derived from completed vs pending counts (not ratio alone).
 *
 * - pending = total - completed
 * - raw = completed * wHappy - pending * wSad (defaults: both weights = 1)
 * - For fixed total: raw ranges from rawMin (all pending) to rawMax (all done).
 * - normalized = (raw - rawMin) / (rawMax - rawMin), clamped to [0, 1].
 *
 * The result maps to a discrete emoji ladder (sad → happy).
 */

const W_HAPPY = 1;
const W_SAD = 1;

/** Ordered from most stressed/sad to most happy (6 tiers). */
const MOOD_EMOJIS = ['😰', '😟', '😐', '🙂', '😄', '🤩'] as const;

export type TaskMoodInput = {
  completed: number;
  total: number;
};

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

/** Returns a value in [0, 1], or null if total is 0 (caller should not show a face). */
export function getTaskMoodNormalized(input: TaskMoodInput): number | null {
  const { completed, total } = input;
  if (total <= 0) return null;
  const safeCompleted = Math.min(Math.max(0, completed), total);
  const pending = total - safeCompleted;

  const raw = safeCompleted * W_HAPPY - pending * W_SAD;
  const rawMin = -total * W_SAD;
  const rawMax = total * W_HAPPY;
  const span = rawMax - rawMin;
  if (span === 0) return 0;
  return clamp01((raw - rawMin) / span);
}

export function getTaskMoodEmoji(input: TaskMoodInput): string {
  const normalized = getTaskMoodNormalized(input);
  if (normalized === null) return MOOD_EMOJIS[Math.floor(MOOD_EMOJIS.length / 2)];

  const idx = Math.min(
    MOOD_EMOJIS.length - 1,
    Math.floor(normalized * MOOD_EMOJIS.length),
  );
  return MOOD_EMOJIS[idx];
}

export function getTaskMoodAccessibilityLabel(input: TaskMoodInput): string {
  const { completed, total } = input;
  if (total <= 0) return 'No tasks yet';

  const pending = total - completed;
  const normalized = getTaskMoodNormalized(input);
  const tier =
    normalized === null
      ? 'neutral'
      : normalized < 0.17
        ? 'very stressed'
        : normalized < 0.34
          ? 'worried'
          : normalized < 0.5
            ? 'neutral'
            : normalized < 0.67
              ? 'okay'
              : normalized < 0.84
                ? 'happy'
                : 'very happy';

  return `Mood: ${tier}. ${completed} of ${total} tasks done, ${pending} remaining.`;
}
