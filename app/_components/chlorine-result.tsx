"use client";
import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";
import { chlorineTerms, chlorineSummary, chlorineUncertainty, strengthLabels, impactLabels, type ChlorineReadings, type WaterExperience } from "../_data/chlorine-explanation";
import { sources } from "../_data/sources";
import "./chlorine-result.css";

// Add display padding without rounding or altering a supplied measurement.
const number = {format(value:number){const text=String(value);if(text.includes("e"))return text;const [whole,fraction=""]=text.split(".");return `${whole}.${fraction.padEnd(2,"0")}`;}};
const valid = (readings:ChlorineReadings|undefined):readings is ChlorineReadings => Boolean(readings && [readings.free,readings.total,readings.combined].every(value=>typeof value==="number"&&Number.isFinite(value)&&value>=0) && readings.total>=readings.free);
// Fixed values for the fictional school-project presentation, separate from saved measurements.
const presentationReadings:ChlorineReadings = {free:0.31,total:0.41,combined:0.10};

function Strength({label,value}:{label:string;value?:number|null}) {
  const answered=typeof value==="number"&&Number.isFinite(value)&&value>=1&&value<=5;
  const description=answered?(Number.isInteger(value)?strengthLabels[value-1]:`Recorded intensity · ${value}/5`):"Not answered";
  return <div className="chlorine-experience-item"><div><strong>{label}</strong><span className={answered?"chlorine-answer":undefined}>{description}</span></div></div>;
}

export function ChlorineResult({readings,experience={},variant="measurement"}: {
  readings?:ChlorineReadings;experience?:WaterExperience;variant?:"measurement"|"presentation";
}) {
  const [selected,setSelected]=useState(0);
  const id=useId();
  const isPresentation=variant==="presentation";
  const current=isPresentation?presentationReadings:readings;
  const hasReadings=valid(current);
  const term=chlorineTerms[selected];
  const above=hasReadings&&current.free>0.25;
  const zone=above?"Above the reference":"Within the reference";
  const canChart=hasReadings&&current.total>0&&current.combined<=current.total;
  const impact=typeof experience.impact==="number" ? experience.impact : ["none","some","avoid"].indexOf(experience.impact??"");
  const hasImpact=Number.isInteger(impact)&&impact>=0&&impact<impactLabels.length;
  const perspective=hasImpact?impactLabels[impact]:"Not answered";
  const comparison=!hasReadings?"We cannot give you a chlorine reading until your photos have been analysed.":`Your free chlorine is ${number.format(current.free)} mg/L. ${above ? "This is above the Flemish reference of 0.25 mg/L." : "This is at or below the Flemish reference of 0.25 mg/L."}`;
  return <div className="chlorine-result" data-presentation={isPresentation||undefined}>
    <nav className="chlorine-section-nav" aria-label="Your results sections">
      <a href={`#${id}-goal`}>Goal of the test</a>
      <a href={`#${id}-results`}>Your tap water results</a>
      <a href={`#${id}-experience`}>Your tap water experience</a>
    </nav>
    <section id={`${id}-goal`} className="chlorine-goal chlorine-result-section" aria-labelledby={`${id}-goal-title`}>
      <h3 id={`${id}-goal-title`}>Goal of the test</h3>
      <p>We explore how free, total and combined chlorine relate to the taste and smell of tap water, and to people’s drinking habits.</p>
      <details className="chlorine-details"><summary>Why measure chlorine and ask about your experience?</summary>
        <p>We measure free and total chlorine and calculate combined chlorine. Your answers add what you notice and whether it changes your choice to drink tap water.</p>
        <p>Looking at both together can help explore patterns and differences between measured chlorine and personal experience.</p>
      </details>
      <details className="chlorine-details"><summary>Your contribution and what happens to your results</summary>
        <p>By completing the test, you bring the readings and your personal experience together in one overview.</p>
        <p>In this version, your photos and answers stay in this open test. They are not submitted to a research study. Any future research participation will explain how the results are used before you choose to share them.</p>
        <Link href="/privacy#research">Your data and participation</Link>
      </details>
    </section>
    <section id={`${id}-results`} className="chlorine-results-group chlorine-result-section" aria-labelledby={`${id}-results-title`}>
      <h3 id={`${id}-results-title`}>Your tap water results</h3>
    {!isPresentation && <div className="chlorine-result-status"><span className="chlorine-status-pill">{hasReadings?"Self-reported · unverified":"Readings not available yet"}</span><p>{hasReadings?"These are the readings you saved.":"Photo analysis is not connected yet. Your answers are shown below."}</p></div>}
    <div className="chlorine-playground"><span className="chlorine-watermark" aria-hidden="true">Chlorine</span>
    <p className="sr-only">Total chlorine equals free chlorine and combined chlorine together.</p><dl className="chlorine-metrics">{chlorineTerms.map((item,index)=><div key={item.key} className={`chlorine-metric chlorine-${item.key}`}><dt className="sr-only">{item.label}</dt><dd><button type="button" aria-pressed={selected===index} aria-controls={`${id}-bubble-info`} onClick={()=>setSelected(index)}><span className="chlorine-step-label">{item.step}</span><strong>{item.label}</strong><span className="chlorine-number" aria-label={hasReadings?undefined:"No reading available"}>{hasReadings?number.format(current[item.key]):"—"}</span><small>mg/L</small></button></dd></div>)}</dl>
    <div id={`${id}-bubble-info`} className="chlorine-bubble-info" aria-live="polite"><strong>{term.label}</strong><p>{term.short} {term.detail}</p></div></div>
    <section className="chlorine-plain" aria-labelledby={`${id}-plain`}><h4 id={`${id}-plain`}>Your test results vs Flemish standards</h4><p>{comparison}</p><p>Only free chlorine has a Flemish parameter value: 0.25 mg/L. Total and combined chlorine have no separate parameter value, so only free chlorine is compared here.</p>
      <div className="chlorine-zone" data-above={above}><strong>{hasReadings?zone:"No reading to compare yet"}</strong><span>FREE CHLORINE ONLY · mg/L</span><div className="chlorine-zone-track" aria-hidden="true"><i/><i/>{hasReadings&&<b style={{left:`${Math.min(98,Math.max(2,current.free/0.5*100))}%`}}>▼</b>}</div><div className="chlorine-zone-labels"><span>0</span><span>0.25 · reference</span><span>0.50+</span></div></div>
    <details className="chlorine-details"><summary>What does the Flemish standard mean?</summary><section className="chlorine-reference" aria-labelledby={`${id}-reference`}><div><span className="chlorine-section-label">FLEMISH REFERENCE · FREE CHLORINE ONLY</span><h4 id={`${id}-reference`}>0.25 <small>mg/L</small></h4></div><p>The indicator parameter is 250 µg/L, equivalent to 0.25 mg/L. It does not apply to the total or combined value, and is not an overall pass/fail verdict on water.</p><p>The decree lists this indicator for water treated with chlorine gas or hypochlorite. A home reading needs professional confirmation, including measurement uncertainty. Ask your water company to interpret a concern in its local context.</p><a href={sources.chlorineRequirements} target="_blank" rel="noreferrer">VMM · quality requirements, pp. 3–4 ↗</a><a href={sources.drinkingWaterDecree} target="_blank" rel="noreferrer">Flemish Drinking Water Decree · Annex I, part C ↗</a></section></details>
    </section>
    <details className="chlorine-deeper"><summary>How is total chlorine made up?</summary>
    <section className="chlorine-composition" aria-labelledby={`${id}-composition`}>
      <header><span className="chlorine-section-label">READ THE RELATIONSHIP</span><h4 id={`${id}-composition`}>Two parts. One total.</h4></header>
      <figure><div className="chlorine-composition-bar" aria-hidden="true" data-empty={!hasReadings||current.total===0}>
        {canChart && <><span className="chlorine-free-part" style={{width:`${current.free/current.total*100}%`} as CSSProperties}/><span className="chlorine-combined-part" style={{width:`${current.combined/current.total*100}%`} as CSSProperties}/></>}
      </div><figcaption>{hasReadings?`Total ${number.format(current.total)} mg/L · free ${number.format(current.free)} · calculated combined ${number.format(current.combined)} mg/L.`:"Free + combined = total. No proportions are shown until readings are available."}</figcaption></figure>
      <div className="chlorine-chart-key"><span><i className="chlorine-key-free" aria-hidden="true"/>Free chlorine</span><span><i className="chlorine-key-combined" aria-hidden="true"/>Combined chlorine · striped</span></div>
      {hasReadings&&current.total===0&&<p>No positive chlorine reading is shown. Very small amounts can be below the method’s detection limit.</p>}
      <details className="chlorine-details"><summary>What does each reading mean?</summary><dl>{chlorineTerms.map(term=><div key={term.key}><dt>{term.label}</dt><dd>{term.detail}</dd></div>)}</dl><p>{chlorineSummary}</p><a href={sources.chlorine} target="_blank" rel="noreferrer">Health Canada · chlorine chemistry and methods ↗</a></details>
    </section>
    </details>
      <details className="chlorine-deeper"><summary>How should I interpret a home test?</summary><p>{chlorineUncertainty}</p></details>
    </section>
    <section id={`${id}-experience`} className="chlorine-experience chlorine-perspective chlorine-result-section" aria-labelledby={`${id}-experience-title`}>
      <h3 id={`${id}-experience-title`}>Your tap water experience</h3>
      <p className={hasImpact?"chlorine-perspective-answer chlorine-answer":"chlorine-perspective-answer"}>{perspective}</p>
      <p>Your drinking habits add your perspective to the chlorine readings: what you notice, and whether it affects your choice to drink tap water.</p>
      <details className="chlorine-details"><summary>What does my experience tell us?</summary>
        <p>It cannot tell you if your water is safe to drink.</p>
        <p>Some people notice chlorine more than others. Other substances can also change the taste and smell of water.</p>
        <p>Your answers help explore whether stronger taste or smell goes together with different chlorine readings or drinking habits. One test cannot establish that chlorine caused your experience.</p>
        <p>Taste and smell alone do not tell us how much chlorine is in your water.</p>
      </details>
      <details className="chlorine-details chlorine-my-answers"><summary>My answers</summary>
        <Strength label="How strong is the chlorine taste?" value={experience.unusual?null:experience.taste}/>
        <Strength label="How strong is the chlorine smell?" value={experience.smell}/>
        <div className="chlorine-behaviour"><strong>Does it change what you drink?</strong><span className={hasImpact?"chlorine-answer":undefined}>{perspective}</span></div>
        {experience.unusual&&<p>Unusual water reported. Tasting was skipped.</p>}
      </details>
    </section>


  </div>;
}
