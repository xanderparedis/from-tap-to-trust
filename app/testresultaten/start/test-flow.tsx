"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { PhotoCapture, type Capture } from "./photo-capture";
import { WaterSurface } from "../../_components/water-surface";
import "./test-flow.css";

const steps = ["Your kit", "Your experience", "Get ready", "PHOTO 1", "PHOTO 2", "Thank you"];
const information = [
  {title:"Why chlorine?",text:"Chlorine can be used to disinfect drinking water. This test looks at free and total chlorine alongside what you taste and smell. The kit code keeps the test associated with its packaging."},
  {title:"Start with untreated water",text:"Take a fresh glass straight from the tap, before adding any reagent or changing the water by filtering, chilling or flavouring it. Describe what you notice now. If the water looks or smells unusual, do not taste it; contact your water company. Never drink water from the cuvette after adding reagents."},
  {title:"Set up before collecting your sample",text:"Place the kit in a well-lit spot near your tap, away from direct sunlight, lamps shining onto the kit and hard shadows. Take out the cuvette and cap. Run the tap for 10 seconds, fill the cuvette to its rim and complete both photos within five minutes of sampling. Start the timer when the sample is collected."},
  {title:"DPD1 · free chlorine",text:"In the kit, the first cap click releases DPD1 into the water. Mix for three seconds so the colour is even. Return the cuvette to its holder and remove the cap. Include the cuvette and printed code in PHOTO 1. DPD1 is used for the free-chlorine reading. Follow the supplied reagent instructions if they specify additional handling."},
  {title:"DPD3 · total chlorine",text:"Use the same sample after PHOTO 1. The next cap click releases DPD3. Mix for three seconds, put the cuvette back in its holder and remove the cap. Follow any reaction-time instruction supplied with the reagents, then take PHOTO 2 with the printed code in view. This stage gives total chlorine; combined chlorine is total minus free chlorine."},
  {title:"Understanding the next step",text:"DPD1 relates to free chlorine. The DPD3 stage relates to total chlorine. A combined-chlorine value is calculated from their difference once readings are available. These values alone cannot establish overall drinking-water safety. Your taste and smell answers describe the untreated water you assessed before preparing the kit."},
];
function StepInfo({step}:{step:number}) {
  const info=information[step];
  return <details className="flow-more" key={step}><summary>More info<span className="sr-only"> · {info.title}</span></summary><h3>{info.title}</h3><p>{info.text}</p></details>;
}
function Feeling({ score }: { score: number }) {
  return <svg viewBox="0 0 75 74" aria-hidden="true"><g className="feeling-body"><path className="feeling-shape" transform="translate(-720 -65)" d="M792.83,109.32c-.78,6.59-5.47,12.68-12.64,14.14-3.92.79-7.97-.43-11.41-2.41-6.48-3.73-13.82-2.77-18.47,3.69l-5.06,7.02c-5.9,6.01-15.48,4.93-20.39-1.76-3.34-4.54-3.73-10.03-1.17-15.06,2.37-4.65,2.75-9.52,1.84-14.69l-1.78-10.15c-.46-13.48,10.41-24.14,23.76-24.55,8.57-.27,16.25,3.65,20.46,11.26,3.81,6.87,8.73,11.95,15.7,15.71C790.03,95.96,793.67,102.28,792.83,109.32Z"/><g className="feeling-face"><g className="feeling-eyes"><circle cx="24" cy="28" r="3.2"/><circle cx="44" cy="28" r="3.2"/></g><path d={"M22 44 Q34 " + (65 - score * 6) + " 47 44"} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></g></g></svg>;
}
function ExperienceSlider({ label, value, onChange, impact = false }: { label: string; value: number|null; onChange: (value: number|null) => void; impact?: boolean }) {
  const options = impact ? ["It does not bother me", "I notice it, but still drink it", "I avoid tap water because of it"] : ["Not noticed", "Slight", "Noticeable", "Strong", "Very strong"];
  const id = useId();
  return <fieldset className="experience-question"><legend id={id} className="experience-question-title">{label} <span className="optional-label">Optional</span></legend>
    {value!==null && <span className="experience-answer"><span className="feeling-bubble"><Feeling score={impact ? value * 2 + 1 : value} /></span><strong>{options[value-(impact?0:1)]}</strong></span>}
    <div className="experience-options">{options.map((text,index)=>{const score=index+(impact?0:1);return <label key={text} data-selected={value===score}><input type="radio" name={id} value={score} checked={value===score} onChange={()=>onChange(score)}/><span>{!impact && <strong>{score}</strong>}{text}</span></label>;})}</div>
    {value!==null && <button className="text-link" type="button" onClick={()=>onChange(null)}>Clear answer</button>}
  </fieldset>;
}
function WaterTimer({ seconds }: { seconds: number }) {
  const fill = Math.max(0, Math.min(100, seconds / 3));
  const clip = useId();
  return <div className="water-timer" role="timer" aria-label={Math.floor(seconds / 60) + " minutes " + seconds % 60 + " seconds remaining"}>
    <svg className="timer-drop" viewBox="0 0 200 260" aria-hidden="true"><defs><clipPath id={clip}><path d="M100 5 C85 55 18 105 18 170 C18 278 182 278 182 170 C182 105 115 55 100 5Z" /></clipPath></defs><g clipPath={"url(#" + clip + ")"}><rect width="200" height="260" fill="var(--brand-soft-blue)"/><g transform={"translate(0 " + (248 - fill * 2.25) + ")"}><path className="timer-wave-path" d="M-100 0 Q-50 -18 0 0 T100 0 T200 0 T300 0 V300 H-100Z" fill="var(--brand-blue)"/><path className="timer-wave-path timer-wave-back" d="M-100 6 Q-50 -12 0 6 T100 6 T200 6 T300 6 V300 H-100Z" fill="var(--brand-blue)" opacity=".4"/></g></g></svg>
    <div className="timer-copy"><strong>{Math.floor(seconds / 60)}<span className="timer-colon">:</span>{String(seconds % 60).padStart(2, "0")}</strong><span>left for both photos</span></div>
  </div>;
}
export function TestFlow() {
  const [step, setStep] = useState(0);
  const [kit, setKit] = useState("");
  const [started, setStarted] = useState(0);
  const [now, setNow] = useState(0);
  const [first, setFirst] = useState<Capture | null>(null);
  const [second, setSecond] = useState<Capture | null>(null);
  const [taste, setTaste] = useState<number|null>(null);
  const [smell, setSmell] = useState<number|null>(null);
  const [impact, setImpact] = useState<number|null>(null);
  const [resultsOpen, setResultsOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const shouldFocus = useRef(false);
  const cameraStage = step === 3 || step === 4;
  const seconds = Math.max(0, Math.ceil((300000 - ((second?.time || now) - started)) / 1000));
  const expired = started > 0 && seconds === 0;
  useEffect(() => { if (shouldFocus.current) { heading.current?.focus(); shouldFocus.current = false; } }, [step]);
  useEffect(() => { if (!cameraStage || second) return; const timer = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(timer); }, [cameraStage, second]);
  useEffect(() => {
    if (step !== 5) return;
    document.body.setAttribute("data-test-thanks", "");
    return () => document.body.removeAttribute("data-test-thanks");
  }, [step]);
  useEffect(() => {
    if (!resultsOpen) return;
    dialog.current?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, [resultsOpen]);
  function go(next: number) { shouldFocus.current = true; setStep(next); }
  function start(time: number) { setStarted(time); setNow(time); setFirst(null); setSecond(null); go(3); }
  return <section className={"chlorine-flow flow-stage-" + step}>
    <header className="flow-top"><Link className="text-link" href="/testresultaten">← Tests</Link><span className="flow-account-label">YOUR SELF-TEST</span></header>
    <div className="flow-stepper" aria-label="Test progress">{steps.map((label, index) => <span key={label} aria-current={step === index ? "step" : undefined} data-done={index < step}><span className="sr-only">{label}</span></span>)}</div>
    <div className={step === 5 ? "sr-only" : "flow-heading"}><p className="section-label">{step===1 ? "BEFORE YOU PREPARE THE KIT" : "YOUR CHLORINE TEST"} · {step + 1} / {steps.length}</p><h1 ref={heading} tabIndex={-1}>{steps[step]}</h1></div>
    {step === 0 && <div className="flow-simple"><h2>Let’s get to know your water.</h2><p>First, tell us how your untreated tap water tastes and smells. Then prepare the kit and take two photos.</p><label className="field">Kit code<input value={kit} onChange={event => setKit(event.target.value)} maxLength={80} placeholder="TTT-001" autoComplete="off" required /></label><StepInfo step={0}/><button className="button" disabled={!/^[a-zA-Z0-9_-]{3,80}$/.test(kit)} onClick={() => go(1)}>Start with my experience →</button></div>}
    {step === 1 && <div className="experience-space"><h2>Before the kit.<br/>How does your water feel?</h2><p>Take a fresh glass of plain tap water. Answer before preparing the cuvette or adding DPD.</p><p className="flow-small">Do not taste water that looks or smells unusual. Never taste water mixed with reagents.</p><StepInfo step={1}/>
      <div className="experience-questions"><ExperienceSlider label="How strong is the chlorine taste?" value={taste} onChange={setTaste} /><ExperienceSlider label="How strong is the chlorine smell?" value={smell} onChange={setSmell} /><ExperienceSlider label="Does it change what you drink?" value={impact} onChange={setImpact} impact /></div>
      <div className="actions"><button className="button" onClick={() => go(2)}>Continue to preparation →</button><button className="text-link" onClick={()=>go(2)}>Skip optional questions</button></div>
    </div>}
    {step === 2 && <div className="flow-simple"><h2>A little preparation.</h2><p>DPD makes the chlorine reaction visible. You will take PHOTO 1 after DPD1 and PHOTO 2 after DPD3.</p><ol className="reagent-steps"><li>Set up near the tap in a well-lit place, away from direct light and hard shadows.</li><li>Take the cuvette and cap out of the kit. Keep your phone ready.</li><li>Run the tap for 10 seconds. Fill the cuvette to the rim and place it in the holder.</li></ol><p className="flow-small">Start the timer as soon as you collect the sample. Both photos must be taken within five minutes.</p><StepInfo step={2}/><div className="actions">{started>0 && <button className="button" onClick={()=>go(3)}>Return to my photos →</button>}<button className={started>0?"text-link":"button"} onClick={event => start(Math.round(performance.timeOrigin + event.timeStamp))}>{started>0?"Fresh sample · restart timer":"Sample ready · start timer →"}</button></div></div>}
    {cameraStage && <div className="photo-stage"><div className="photo-instructions"><WaterTimer seconds={seconds} />
      <h2>{step === 3 ? "First, DPD1." : "Now, DPD3."}</h2><p className="flow-small">{step===3?"DPD1 is used for free chlorine.":"The DPD3 stage is used for total chlorine."}</p><ol className="reagent-steps">{(step === 3 ? ["Press the cap onto the cuvette until the first click releases DPD1.", "Mix for 3 seconds, then return the cuvette to its holder and remove the cap.", "Keep the cuvette and printed code in view. Take PHOTO 1."] : ["Press the cap again until the next click releases DPD3 into the same sample.", "Mix for 3 seconds. Follow the reaction time printed with the reagents.", "Return the cuvette to its holder, remove the cap and take PHOTO 2 with the printed code in view."]).map(text => <li key={text}>{text}</li>)}</ol><StepInfo step={step}/>
    </div><div className="photo-workspace">
      {expired && <div className="expired-notice" role="alert"><h2>Let’s try a fresh sample.</h2><p>The five-minute window has ended.</p><button className="button" onClick={event => start(Math.round(performance.timeOrigin + event.timeStamp))}>Restart the timer</button></div>}
      <PhotoCapture key={started} active={cameraStage && !expired} number={step === 3 ? 1 : 2} photo={step === 3 ? first : second} onPhoto={photo => { if (step === 3) { setFirst(photo); setSecond(null); } else setSecond(photo); }} />
      {!expired && <button className="button photo-next" disabled={step === 3 ? !first : !second} onClick={() => go(step === 3 ? 4 : 5)}>{step === 3 ? "Continue to PHOTO 2 →" : "Complete my self-test →"}</button>}
    </div></div>}
    {step === 5 && <div className="flow-thanks"><p className="thanks-kicker">YOUR SELF-TEST OVERVIEW</p><h2>Thank you.<br />For a closer look.</h2><p>Your answers about untreated water are ready to review alongside your photos.</p><StepInfo step={5}/><button className="water-results-button" onClick={() => setResultsOpen(true)}><WaterSurface/><span>View my test <span aria-hidden="true">↑</span></span></button></div>}
    {step > 0 && step < 5 && <button className="text-link flow-back" onClick={() => go(step - 1)}>← Previous step</button>}
    <dialog ref={dialog} className="chlorine-results" aria-labelledby="chlorine-results-title" onClose={() => setResultsOpen(false)}>
      <div className="result-sheet"><button className="result-close" aria-label="Close results" onClick={() => dialog.current?.close()}>×</button><p className="flow-account-label">YOUR TEST OVERVIEW</p><h2 id="chlorine-results-title">Your water,<br />a little clearer.</h2><p className="result-kit">Kit {kit}</p>
        <div className="result-bubbles">{["Free chlorine","Total chlorine","Combined chlorine"].map(label => <div className="result-bubble" key={label}><span>{label}</span><strong aria-label="No reading available">—</strong><span>mg/L</span></div>)}</div><p className="result-explanation">Readings are awaiting analysis. Combined chlorine = total − free chlorine.</p>
        <div className="result-experience"><h3>Your untreated water</h3><p>Taste: {taste===null?"not answered":`${taste}/5`} · Smell: {smell===null?"not answered":`${smell}/5`}</p><p>{impact===null?"Impact: not answered":["It does not bother you.", "You notice it, but still drink it.", "You avoid tap water because of it."][impact]}</p><p>PHOTO 1: {first?.file?"captured":"not provided"} · PHOTO 2: {second?.file?"captured":"not provided"}</p></div><div className="actions"><Link className="button" href="/grandmothers-tips">Grandmother’s tips</Link><button className="text-link" onClick={() => { dialog.current?.close(); go(1); }}>Back to my experience</button></div>
      </div>
    </dialog>
  </section>;
}
