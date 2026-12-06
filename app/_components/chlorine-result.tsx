"use client";
import { useId, useState, type CSSProperties } from "react";
import Link from "next/link";
import { chlorineTerms, chlorineSummary, chlorineUncertainty, strengthLabels, impactLabels, type ChlorineReadings, type WaterExperience } from "../_data/chlorine-explanation";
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

export function ChlorineResult({readings,experience={},mode="unverified",advice}: {
  readings?:ChlorineReadings;experience?:WaterExperience;mode?:"unverified"|"simulated";advice?:string;
}) {
  const [selected,setSelected]=useState(0);
  const id=useId();
  const current=readings;
  const hasReadings=valid(current);
  const simulated=mode==="simulated";
  const term=chlorineTerms[selected];
  const above=hasReadings&&current.free>0.25;
  const zone=above?"Above the reference zone":"Within the reference zone";
  const canChart=hasReadings&&current.total>0&&current.combined<=current.total;
  const impact=typeof experience.impact==="number" ? experience.impact : ["none","some","avoid"].indexOf(experience.impact??"");
  return <div className="chlorine-result">
    <div className="chlorine-result-status"><span className="chlorine-status-pill">{simulated?"Simulated results":hasReadings?"Self-reported · unverified":"Awaiting analysis"}</span><p>{simulated?"Illustrative values, not measurements of your water.":hasReadings?"Your saved readings, with a little explanation.":"Your experience is available below. Readings are not available yet."}</p></div>
    <div className="chlorine-playground"><span className="chlorine-watermark" aria-hidden="true">Chlorine</span><p className="chlorine-tap-hint">Three readings. Tap a bubble to explore.</p>
    <dl className="chlorine-metrics">{chlorineTerms.map((item,index)=><div key={item.key} className={`chlorine-metric chlorine-${item.key}`}><dt className="sr-only">{item.label}</dt><dd><button type="button" aria-pressed={selected===index} aria-controls={`${id}-bubble-info`} onClick={()=>setSelected(index)}><span className="chlorine-step-label">{item.step}</span><strong>{item.label}</strong><span className="chlorine-number" aria-label={hasReadings?undefined:"No reading available"}>{hasReadings?number.format(current[item.key]):"—"}</span><small>mg/L</small><span className="chlorine-bubble-cue" aria-hidden="true">{selected===index?"−":"+"}</span></button></dd></div>)}</dl>
    <div id={`${id}-bubble-info`} className="chlorine-bubble-info" aria-live="polite"><strong>{term.label}, simply put.</strong><p>{term.short} {term.detail}</p></div></div>
    <section className="chlorine-plain" aria-labelledby={`${id}-plain`}><span className="chlorine-section-label">IN EVERYDAY WORDS</span><h3 id={`${id}-plain`}>{hasReadings?(above?"A little higher. Worth a closer look.":"A small amount, within the reference."):"A little context for your reading."}</h3><p>{hasReadings?`The ${simulated?"example":"recorded"} free-chlorine value is ${number.format(current.free)} mg/L. ${above?"That is above the Flemish indicator value of 0.25 mg/L. A real reading like this needs confirmation by your water company.":"That is at or below the Flemish indicator value of 0.25 mg/L. It describes the chlorine level, not everything in your water."}`:"Once readings are available, this shows where free chlorine sits against the Flemish reference."}</p>
      <div className="chlorine-zone" data-above={above}><strong>{hasReadings?zone:"No zone without a reading"}</strong><span>FREE CHLORINE ONLY · mg/L</span><div className="chlorine-zone-track" aria-hidden="true"><i/><i/>{hasReadings&&<b style={{left:`${Math.min(98,Math.max(2,current.free/0.5*100))}%`}}>▼</b>}</div><div className="chlorine-zone-labels"><span>0</span><span>0.25 · reference</span><span>0.50+</span></div><div className="chlorine-zone-key"><span>0–0.25 · within reference</span><span>Above 0.25 · follow up</span></div></div>
      <p className="chlorine-scope">This is a chlorine overview, not an overall drinking-water safety assessment.</p>
    </section>
    <details className="chlorine-deeper"><summary>How do the three readings fit together?</summary>
    <section className="chlorine-composition" aria-labelledby={`${id}-composition`}>
      <header><span className="chlorine-section-label">READ THE RELATIONSHIP</span><h3 id={`${id}-composition`}>Two parts. One total.</h3></header>
      <figure><div className="chlorine-composition-bar" aria-hidden="true" data-empty={!hasReadings||current.total===0}>
        {canChart && <><span className="chlorine-free-part" style={{width:`${current.free/current.total*100}%`} as CSSProperties}/><span className="chlorine-combined-part" style={{width:`${current.combined/current.total*100}%`} as CSSProperties}/></>}
      </div><figcaption>{hasReadings?`Total ${number.format(current.total)} mg/L · free ${number.format(current.free)} · calculated combined ${number.format(current.combined)} mg/L.`:"Free + combined = total. No proportions are shown until readings are available."}</figcaption></figure>
      <div className="chlorine-chart-key"><span><i className="chlorine-key-free" aria-hidden="true"/>Free chlorine</span><span><i className="chlorine-key-combined" aria-hidden="true"/>Combined chlorine · striped</span></div>
      {hasReadings&&current.total===0&&<p>No positive chlorine reading is shown. Zero does not establish absence below the method’s detection limit.</p>}
      <details className="chlorine-details"><summary>What does each reading mean?</summary><dl>{chlorineTerms.map(term=><div key={term.key}><dt>{term.label}</dt><dd>{term.detail}</dd></div>)}</dl><p>{chlorineSummary}</p><a href={sources.chlorine} target="_blank" rel="noreferrer">Health Canada · chlorine chemistry and methods ↗</a></details>
    </section>
    </details>
    <details className="chlorine-deeper"><summary>Your taste, smell and drinking habits</summary><section className="chlorine-experience" aria-labelledby={`${id}-experience`}><span className="chlorine-section-label">YOUR UNTREATED WATER</span><h3 id={`${id}-experience`}>What you noticed.</h3><p>{simulated?"Your answers are shown separately from the simulated readings. They are not evidence of a link between the two.":"Taste and smell describe your experience. They do not prove which substance caused it."}</p><Strength label="Taste" value={experience.unusual?null:experience.taste}/><Strength label="Smell" value={experience.smell}/><div className="chlorine-behaviour"><strong>Drinking habits</strong><span>{Number.isInteger(impact)&&impact>=0&&impact<impactLabels.length?impactLabels[impact]:"Not answered"}</span></div>{experience.unusual&&<p>Unusual water reported. Tasting was skipped.</p>}
      <details className="chlorine-details"><summary>How do readings relate to taste and smell?</summary><p>People notice chlorine differently, and other water characteristics can affect taste and smell. These observations do not establish a cause.</p><p>{chlorineUncertainty}</p><a href={sources.chlorine} target="_blank" rel="noreferrer">Read the method background ↗</a></details>
    </section></details>
    <details className="chlorine-deeper"><summary>Where does the reference zone come from?</summary><section className="chlorine-reference" aria-labelledby={`${id}-reference`}><div><span className="chlorine-section-label">FLEMISH REFERENCE · FREE CHLORINE ONLY</span><h3 id={`${id}-reference`}>0.25 <small>mg/L</small></h3></div><p>The indicator parameter is 250 µg/L, equivalent to 0.25 mg/L. It does not apply to the total or combined value, and is not an overall pass/fail verdict on water.</p><p>The decree lists this indicator for water treated with chlorine gas or hypochlorite. A home reading needs professional confirmation, including measurement uncertainty. Ask your water company to interpret a concern in its local context.</p><a href={sources.chlorineRequirements} target="_blank" rel="noreferrer">VMM · quality requirements, pp. 3–4 ↗</a><a href={sources.drinkingWaterDecree} target="_blank" rel="noreferrer">Flemish Drinking Water Decree · Annex I, part C ↗</a></section></details>
    <section className="chlorine-next"><h3>A useful next step.</h3><p>{simulated?"Use the example to understand the display. For advice about your own water, use your observations and confirmed measurements.":advice||"For a sudden or persistent change in your water, contact your water company. It can advise on a suitable follow-up."}</p><Link className="text-link" href="/contact#water-test">Find your water company ↗</Link><details className="chlorine-details"><summary>Sources behind this explanation</summary><ul><li><a href={sources.chlorine} target="_blank" rel="noreferrer">Health Canada · free, total and combined chlorine; analytical methods</a></li><li><a href={sources.chlorineRequirements} target="_blank" rel="noreferrer">VMM · drinking-water quality requirements (October 2024)</a></li><li><a href={sources.drinkingWaterDecree} target="_blank" rel="noreferrer">Flemish Drinking Water Decree · consolidated text</a></li></ul></details></section>
  </div>;
}
