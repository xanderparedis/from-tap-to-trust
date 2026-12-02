"use client";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { impactDefaults, refillImpact } from "./refill-impact-model";
import { WaterSurface } from "./water-surface";
import "./refill-impact.css";

const figure = (number: number, decimals = 1) => new Intl.NumberFormat("en-BE", { maximumFractionDigits: decimals }).format(number);
const euros = (number: number) => new Intl.NumberFormat("en-BE", { style: "currency", currency: "EUR" }).format(number);

export function RefillImpact() {
  const [choice, setInput] = useState({ litresPerWeek: impactDefaults.litresPerWeek, newBottle: false });
  const input = { ...impactDefaults, ...choice };
  const [showResult, setShowResult] = useState(false);
  const result = refillImpact(input);
  return <section className="refill-impact" aria-labelledby="impact-title">
    <header><p className="impact-eyebrow">A YEAR OF LITTLE REFILLS</p><h3 id="impact-title">Calculate your impact.</h3><p>How much bottled water could you swap for tap water?</p></header>
    <div className="impact-layout"><div className="impact-inputs">
      <label className="impact-range-label" htmlFor="impact-litres">Bottled water you drink each week</label>
      <div className="impact-quantity"><input id="impact-litres-number" aria-label="Litres of bottled water per week" type="number" min="0" max="30" step="0.1" value={input.litresPerWeek} onChange={event => setInput({ ...choice, litresPerWeek: Math.min(30, Math.max(0, Number(event.target.value))) })}/><span>litres / week</span></div>
      <div className="impact-liquid-range" style={{ "--impact-fill": (input.litresPerWeek / 30 * 100) + "%" } as CSSProperties}><span aria-hidden="true"><i/></span><input id="impact-litres" type="range" min="0" max="30" step="0.1" value={input.litresPerWeek} aria-valuetext={figure(input.litresPerWeek) + " litres per week"} onChange={event => setInput({ ...choice, litresPerWeek: Number(event.target.value) })}/></div>
      <div className="impact-range-ends" aria-hidden="true"><span>0 litres</span><span>30 litres</span></div>
      <fieldset className="impact-bottle-choice"><legend>Your refill companion</legend><label><input type="radio" name="impact-bottle" checked={!input.newBottle} onChange={() => setInput({ ...choice, newBottle: false })}/><span>A bottle I already own</span></label><label><input type="radio" name="impact-bottle" checked={input.newBottle} onChange={() => setInput({ ...choice, newBottle: true })}/><span>A new reusable bottle</span></label></fieldset>
      <details className="impact-method"><summary>Our calculation method</summary><p>An estimate over 52 weeks using fixed reference values, inspired by Dopper’s published method.</p><dl className="impact-settings"><div><dt>Bottled water</dt><dd>€0.66 / litre</dd></div><div><dt>Tap water</dt><dd>€0.0022 / litre</dd></div>{input.newBottle && <><div><dt>Reference bottle cost</dt><dd>{euros(impactDefaults.bottlePrice)}</dd></div><div><dt>Reference years of use</dt><dd>{impactDefaults.lifespan} years</dd></div></>}</dl><p>Two 500 ml single-use bottles per litre, 30 g plastic and 0.07 kg CO₂e per bottle. Water prices use Dopper’s mainly Dutch reference data. The reference bottle cost is a calculation assumption, separate from the shop prices.</p><p>CO₂ and plastic show avoided single-use bottles before making or washing a reusable bottle. The cost estimate deducts tap water and, if selected, the reference bottle cost spread over its years of use.</p><a href="https://help.dopper.com/en/how-do-you-calculate-my-potential-impact-and-financial-savings" target="_blank" rel="noreferrer">Read Dopper’s assumptions ↗</a></details>
      <button className="impact-open" aria-expanded={showResult} aria-controls="refill-impact-result" onClick={() => setShowResult(value => !value)}>{showResult ? "Hide my estimate" : "See my estimate"}<span aria-hidden="true">{showResult ? "−" : "↗"}</span></button>
    </div><div id="refill-impact-result" className={"impact-results" + (showResult ? " is-open" : "")}><p className="impact-results-label">YOUR YEAR, A LITTLE MORE REFILLED</p><div className="impact-water-vessel" aria-hidden="true" style={{ "--impact-depth": (input.litresPerWeek / 30 * 100) + "%" } as CSSProperties}><div className="impact-water-fill" data-empty={input.litresPerWeek === 0 || undefined}><WaterSurface/><i/><i/><i/></div><div className="impact-water-value"><strong>{figure(result.litres, 0)}<span>L</span></strong><span>refilled in a year</span></div><span className="impact-water-glint"/></div><p className="impact-bottle-count">About <strong>{figure(result.bottles, 0)}</strong> fewer 500 ml single-use bottles.</p><div className="impact-result-bars" aria-live="polite" aria-atomic="true"><div><span>Single-use plastic avoided</span><strong>≈ {figure(result.plasticKg)} <small>kg</small></strong></div><div><span>Single-use bottle CO₂e avoided</span><strong>≈ {figure(result.carbonKg)} <small>kg</small></strong></div><div><span>{result.savings < 0 ? "Estimated extra annual cost" : "Estimated annual savings"}</span><strong>{euros(Math.abs(result.savings))}</strong></div></div><p className="impact-footnote">Estimates based on the assumptions shown alongside. Reusable bottle production and washing are not included in the plastic and CO₂ comparison.</p><Link className="impact-shop-link" href="/webshop">Meet the refill collection ↗</Link></div></div>
  </section>;
}
