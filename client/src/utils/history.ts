// Undo and redo for any value. Changes that belong together, such as the letters
// typed into one box, become one step.

export type History<T> = {
  past: T[];
  present: T;
  future: T[];
  // What the last change was about and when it happened.
  last?: { field: string; at: number };
};

const MAX_STEPS = 100;
const SAME_STEP_MS = 1000;

export const startHistory = <T>(present: T): History<T> => ({ past: [], present, future: [] });

export function change<T>(history: History<T>, present: T, field?: string, at = Date.now()): History<T> {
  const { last, past } = history;
  const sameStep = field !== undefined && last?.field === field && at - last.at < SAME_STEP_MS;
  return {
    past: sameStep ? past : [...past, history.present].slice(-MAX_STEPS),
    present,
    future: [],
    last: field === undefined ? undefined : { field, at },
  };
}

export function undo<T>({ past, present, future }: History<T>): History<T> {
  if (past.length === 0) return { past, present, future };
  return { past: past.slice(0, -1), present: past.at(-1)!, future: [present, ...future] };
}

export function redo<T>({ past, present, future }: History<T>): History<T> {
  if (future.length === 0) return { past, present, future };
  return { past: [...past, present], present: future[0], future: future.slice(1) };
}
