import type { FSRSParameters } from '../types';

/** FSRS-5 Standardgewichte (identisch mit ts-fsrs 4.x `default_w`). */
export const FSRS5_DEFAULT_W: readonly number[] = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605,
  2.2698, 0.2315, 2.9898, 0.51655, 0.6621,
];

/**
 * Lernschritte: Ein Skill, der in einer Sitzung scheitert, kommt nach 10 Min.
 * (= später in derselben Sitzung) erneut – keine Minutentakte wie bei Vokabeln.
 */
export const DEFAULT_FSRS_PARAMETERS: FSRSParameters = {
  w: FSRS5_DEFAULT_W,
  requestRetention: 0.9,
  maximumIntervalDays: 365,
  learningStepsMin: [10],
  relearningStepsMin: [10],
  enableFuzz: true,
};

export function validateParameters(p: FSRSParameters): string[] {
  const issues: string[] = [];
  if (p.w.length !== 19) issues.push(`FSRS-5 erwartet 19 Gewichte, erhalten: ${p.w.length}`);
  if (!(p.requestRetention > 0.7 && p.requestRetention < 0.99)) issues.push('requestRetention muss zwischen 0,7 und 0,99 liegen');
  if (p.maximumIntervalDays < 1) issues.push('maximumIntervalDays muss ≥ 1 sein');
  return issues;
}
