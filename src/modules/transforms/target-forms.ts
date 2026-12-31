/** Zielformen: fertig übersetzt nach s oder zurück nach t. */
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { variables } from '@core/math/ast';
import { hasLaplace } from '@core/math/laplace';
import { derivedTarget } from '../derivatives/target-forms';

const checker = (slug: string, label: string, other: string, still: string, wrongWorld: string): TargetFormChecker => {
  const formId = `nu/${slug}` as TargetFormId;
  const one = (message: string) => [{ formId, message }];
  return { id: formId, label, check(ast, ...rest) {
    if (hasLaplace(ast)) return one(still);
    if (variables(ast).has(other)) return one(wrongWorld);
    return derivedTarget.check(ast, ...rest).length ? one('Rechne die Zahlen noch zusammen und lass Überflüssiges wie mal 1 weg.') : [];
  } };
};
export const TF_TARGET_FORMS: readonly TargetFormChecker[] = [
  checker('image', 'übersetzt, nur noch s', 't', 'Es steht noch ein ℒ da. Übersetze auch diesen Teil mit der Tafel.', 'Hier steht noch ein t. In der s-Welt gibt es nur s.'),
  checker('original', 'zurückübersetzt, nur noch t', 's', 'Es steht noch ein ℒ⁻¹ da. Übersetze auch diesen Teil zurück.', 'Hier steht noch ein s. Am Ende soll nur t vorkommen.'),
];
