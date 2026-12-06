"use client";
import { useId, useState, type CSSProperties } from "react";
import Link from "next/link";
import { chlorineTerms, chlorineSummary, chlorineUncertainty, simulatedChlorineReadings, strengthLabels, impactLabels, type ChlorineReadings, type WaterExperience } from "../_data/chlorine-explanation";
import { sources } from "../_data/sources";
import "./chlorine-result.css";

// Add display padding without rounding or altering a supplied measurement.
const number = {format(value:number){const text=String(value);if(text.includes("e"))return text;const [whole,fraction=""]=text.split(".");return `${whole}.${fraction.padEnd(2,"0")}`;}};
const valid = (readings:ChlorineReadings|undefined):readings is ChlorineReadings => Boolean(readings && [readings.free,readings.total,readings.combined].every(value=>typeof value==="number"&&Number.isFinite(value)&&value>=0) && readings.total>=readings.free);

function Strength({label,value}:{label:string;value?:number|null}) {
  const answered=typeof value==="number"&&Number.isFinite(value)&&value>=1&&value<=5;
  const description=answered&&Number.isInteger(value)?strengthLabels[value-1]:"Recorded intensity";
  return <div className="chlorine-experience-item"><div><strong>{label}</strong><span>{answered?`${description} · ${value}/5`:"Not answered"}</span></div><div className="chlorine-intensity" aria-hidden="true">{[1,2,3,4,5].map(level=><span key={level} data-selected={answered&&value===level}>{level}</span>)}</div></div>;
}

export function ChlorineResult({readings,experience={},allowExample=false,mode="unverified",advice}: {
  readings?:ChlorineReadings;experience?:WaterExperience;allowExample?:boolean;mode?:"unverified"|"simulated";advice?:string;
}) {
  const [example,setExample]=useState(false);
  const id=useId();
  const current=example?simulatedChlorineReadings:readings;
  const hasReadings=valid(current);
  const simulated=example||mode==="simulated";
  const canChart=hasReadings&&current.total>0&&current.combined<=current.total;
  const impact=typeof experience.impact==="number" ? experience.impact : ["none","some","avoid"].indexOf(experience.impact??"");
  return <div className="chlorine-result">
    {allowExample && <div className="chlorine-view-switch" role="group" aria-label="Choose result view"><button type="button" aria-pressed={!example} onClick={()=>setExample(false)}>My test</button><button type="button" aria-pressed={example} onClick={()=>setExample(true)}>Simulated results</button></div>}
    <div className="chlorine-result-status" role="status" aria-live="polite"><span className="chlorine-status-pill">{simulated?"Simulated results":hasReadings?"Self-reported · unverified":"Awaiting analysis"}</span><p>{simulated?"Fixed example values to explain the result. These are not measurements of your water.":hasReadings?"Your saved readings, with the method and its limits kept in view.":"Your experience is available below. Chlorine values will appear when analysed readings are available."}</p></div>
    <dl className="chlorine-metrics">{chlorineTerms.map(term=><div key={term.key} className={`chlorine-metric chlorine-${term.key}`}><dt><span className="chlorine-step-label">{term.step}</span><strong>{term.label}</strong></dt><dd><span aria-label={hasReadings?undefined:"No reading available"}>{hasReadings?number.format(current[term.key]):"—"}</span><small>mg/L</small><p>{term.short}</p></dd></div>)}</dl>
    <section className="chlorine-composition" aria-labelledby={`${id}-composition`}>
      <header><span className="chlorine-section-label">READ THE RELATIONSHIP</span><h3 id={`${id}-composition`}>Two parts. One total.</h3></header>
      <figure><div className="chlorine-composition-bar" aria-hidden="true" data-empty={!hasReadings||current.total===0}>
        {canChart && <><span className="chlorine-free-part" style={{width:`${current.free/current.total*100}%`} as CSSProperties}/><span className="chlorine-combined-part" style={{width:`${current.combined/current.total*100}%`} as CSSProperties}/></>}
      </div><figcaption>{hasReadings?`Total ${number.format(current.total)} mg/L · free ${number.format(current.free)} · calculated combined ${number.format(current.combined)} mg/L.`:"Free + combined = total. No proportions are shown until readings are available."}</figcaption></figure>
      <div className="chlorine-chart-key"><span><i className="chlorine-key-free" aria-hidden="true"/>Free chlorine</span><span><i className="chlorine-key-combined" aria-hidden="true"/>Combined chlorine · striped</span></div>
      {hasReadings&&current.total===0&&<p>No positive chlorine reading is shown. Zero does not establish absence below the method’s detection limit.</p>}
      <p className="chlorine-scope">This is a chlorine overview, not an overall drinking-water safety assessment.</p>
      <details className="chlorine-details"><summary>What does each reading mean?</summary><dl>{chlorineTerms.map(term=><div key={term.key}><dt>{term.label}</dt><dd>{term.detail}</dd></div>)}</dl><p>{chlorineSummary}</p><a href={sources.chlorine} target="_blank" rel="noreferrer">Health Canada · chlorine chemistry and methods ↗</a></details>
    </section>
    <section className="chlorine-experience" aria-labelledby={`${id}-experience`}><span className="chlorine-section-label">YOUR UNTREATED WATER</span><h3 id={`${id}-experience`}>What you noticed.</h3><p>{simulated?"Your answers are shown separately from the simulated readings. They are not evidence of a link between the two.":"Taste and smell describe your experience. They do not prove which substance caused it."}</p><Strength label="Taste" value={experience.unusual?null:experience.taste}/><Strength label="Smell" value={experience.smell}/><div className="chlorine-behaviour"><strong>Drinking habits</strong><span>{Number.isInteger(impact)&&impact>=0&&impact<impactLabels.length?impactLabels[impact]:"Not answered"}</span></div>{experience.unusual&&<p>Unusual water reported. Tasting was skipped.</p>}
      <details className="chlorine-details"><summary>How do readings relate to taste and smell?</summary><p>People notice chlorine differently, and other water characteristics can affect taste and smell. These observations do not establish a cause.</p><p>{chlorineUncertainty}</p><a href={sources.chlorine} target="_blank" rel="noreferrer">Read the method background ↗</a></details>
    </section>
    <section className="chlorine-reference" aria-labelledby={`${id}-reference`}><div><span className="chlorine-section-label">FLEMISH REFERENCE · FREE CHLORINE ONLY</span><h3 id={`${id}-reference`}>0.25 <small>mg/L</small></h3></div><p>The indicator parameter is 250 µg/L, equivalent to 0.25 mg/L. It does not apply to the total or combined value, and is not an overall pass/fail verdict on water.</p><details className="chlorine-details"><summary>How should I use this reference?</summary><p>The decree lists this indicator for water treated with chlorine gas or hypochlorite. A home reading needs professional confirmation, including measurement uncertainty. An indicator exceedance does not automatically establish a health risk. Ask your water company to interpret a concern in its local context.</p><a href={sources.chlorineRequirements} target="_blank" rel="noreferrer">VMM · quality requirements, pp. 3–4 ↗</a><a href={sources.drinkingWaterDecree} target="_blank" rel="noreferrer">Flemish Drinking Water Decree · Annex I, part C ↗</a></details></section>
    <section className="chlorine-next"><h3>A useful next step.</h3><p>{simulated?"Use the example to understand the display. For advice about your own water, use your observations and confirmed measurements.":advice||"For a sudden or persistent change in your water, contact your water company. It can advise on a suitable follow-up."}</p><Link className="text-link" href="/contact#water-test">Find your water company ↗</Link><details className="chlorine-details"><summary>Sources behind this explanation</summary><ul><li><a href={sources.chlorine} target="_blank" rel="noreferrer">Health Canada · free, total and combined chlorine; analytical methods</a></li><li><a href={sources.chlorineRequirements} target="_blank" rel="noreferrer">VMM · drinking-water quality requirements (October 2024)</a></li><li><a href={sources.drinkingWaterDecree} target="_blank" rel="noreferrer">Flemish Drinking Water Decree · consolidated text</a></li></ul></details></section>
  </div>;
}
