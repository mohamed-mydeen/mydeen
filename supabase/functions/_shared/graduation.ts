export const GRADUATION_MONTH = 'April 2027';

// May 1 at midnight in India (April 30, 18:30 UTC).
export const GRADUATION_CUTOFF_MS = Date.parse('2027-05-01T00:00:00+05:30');

export function isGraduated(now: number = Date.now()): boolean {
  return now >= GRADUATION_CUTOFF_MS;
}
