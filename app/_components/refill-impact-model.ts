export type ImpactInput = { litresPerWeek: number; bottledPrice: number; tapPrice: number; newBottle: boolean; bottlePrice: number; lifespan: number };
export const impactDefaults: ImpactInput = { litresPerWeek: 5, bottledPrice: .66, tapPrice: .0022, newBottle: false, bottlePrice: 19.5, lifespan: 5 };
const bounded = (value: number, min: number, max: number) => Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
export function refillImpact(input: ImpactInput) {
  const litres = bounded(input.litresPerWeek, 0, 30) * 52;
  const bottles = litres * 2;
  const annualBottleCost = input.newBottle ? bounded(input.bottlePrice, 0, 1000) / bounded(input.lifespan, 1, 20) : 0;
  return {
    litres, bottles, plasticKg: bottles * .03, carbonKg: bottles * .07,
    annualBottleCost, savings: litres * (bounded(input.bottledPrice, 0, 20) - bounded(input.tapPrice, 0, 1)) - annualBottleCost,
  };
}
