import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync(new URL('../app/_components/refill-impact-model.ts', import.meta.url), 'utf8');
const exports = {};
vm.runInNewContext(ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS}}).outputText, {exports});
const {refillImpact, impactDefaults} = exports;
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} should equal ${expected}`);

test('one litre a week uses 52 weeks and the published disposable bottle factors', () => {
  const result = refillImpact({...impactDefaults, litresPerWeek: 1});
  assert.equal(result.litres, 52);
  assert.equal(result.bottles, 104);
  close(result.plasticKg, 3.12);
  close(result.carbonKg, 7.28);
  close(result.savings, 34.2056);
});
test('new bottle costs are annualised and zero consumption can produce an extra cost', () => {
  close(refillImpact({...impactDefaults, litresPerWeek: 1, newBottle: true}).savings, 30.3056);
  close(refillImpact({...impactDefaults, litresPerWeek: 0, newBottle: true}).savings, -3.9);
  assert.equal(refillImpact({...impactDefaults, litresPerWeek: 0}).savings, 0);
});
test('adjusted prices and invalid inputs keep estimates finite and bounded', () => {
  close(refillImpact({...impactDefaults, litresPerWeek: 2, bottledPrice: 1, tapPrice: .01}).savings, 102.96);
  const invalid = refillImpact({litresPerWeek: Infinity, bottledPrice: NaN, tapPrice: -1, newBottle: true, bottlePrice: 10, lifespan: 0});
  assert.equal(invalid.bottles, 0);
  assert.equal(invalid.annualBottleCost, 10);
  assert.equal(invalid.savings, -10);
  assert.equal(refillImpact({...impactDefaults, litresPerWeek: 999}).litres, 1560);
});
