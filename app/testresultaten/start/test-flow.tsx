"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { PhotoCapture, type Capture } from "./photo-capture";
import { WaterSurface } from "../../_components/water-surface";
import { ChlorineResult } from "../../_components/chlorine-result";
import { SimpleWaterMascot } from "../../_components/simple-water-mascot";
import { chlorineSummary, strengthLabels, impactLabels, createSimulatedChlorineReadings, type ChlorineReadings } from "../../_data/chlorine-explanation";
import "./test-flow.css";

const steps = ["Your kit", "Your experience", "Get ready", "PHOTO 1", "PHOTO 2", "Thank you"];
const information = [
  {title:"Why chlorine?",text:"Chlorine can be used to disinfect drinking water. This test looks at free and total chlorine alongside what you taste and smell. The kit code keeps the test associated with its packaging."},
  {title:"Start with untreated water",text:"Take a fresh glass straight from the tap, before adding any reagent or changing the water by filtering, chilling or flavouring it. Describe what you notice now. If the water looks or smells unusual, do not taste it; contact your water company. Never drink water from the cuvette after adding reagents."},
  {title:"Set up before collecting your sample",text:"Place the kit in a well-lit spot near your tap, away from direct sunlight, lamps shining onto the kit and hard shadows. Take out the cuvette and cap. Run the tap for 10 seconds, fill the cuvette to its rim and complete both photos within five minutes of sampling. Start the timer when the sample is collected."},
  {title:"DPD1 · free chlorine",text:"In the kit, the first cap click releases DPD1 into the water. Mix for three seconds so the colour is even. Return the cuvette to its holder and remove the cap. Include the cuvette and printed code in PHOTO 1. DPD1 is used for the free-chlorine reading. Follow the supplied reagent instructions if they specify additional handling."},
  {title:"DPD3 · total chlorine",text:"Use the same sample after PHOTO 1. The next cap click releases DPD3. Mix for three seconds, put the cuvette back in its holder and remove the cap. Follow any reaction-time instruction supplied with the reagents, then take PHOTO 2 with the printed code in view. This stage gives total chlorine; combined chlorine is total minus free chlorine."},
  {title:"Understanding the next step",text:chlorineSummary},
];
function StepInfo({step}:{step:number}) {
  const info=information[step];
  return <details className="flow-more" key={step}><summary>More info<span className="sr-only"> · {info.title}</span></summary><h3>{info.title}</h3><p>{info.text}</p></details>;
}
function ExperienceSlider({ label, value, onChange, impact = false }: { label: string; value: number|null; onChange: (value: number|null) => void; impact?: boolean }) {
  const options = impact ? impactLabels : strengthLabels;
  const id = useId();
  const min = impact ? 0 : 1;
  const max = impact ? 2 : 5;
  const position = value ?? (impact ? 1 : 3);
  const answer = value === null ? "No answer yet" : options[Math.round(value)-min];
  return <fieldset className="experience-question"><legend id={id} className="experience-question-title">{label} <span className="optional-label">Optional</span></legend>
    <div className="experience-answer"><span className="feeling-bubble"><SimpleWaterMascot mood={value===null?.5:(value-min)/(max-min)} /></span><output id={`${id}-answer`} htmlFor={`${id}-range`} aria-live="polite"><strong>{answer}</strong><span>{value===null?"Move or tap the slider to answer.":!impact?`${value} / 5`:"Your drinking habits"}</span></output></div>
    <div className="liquid-slider" data-unanswered={value===null} style={{"--range-fill":`${(position-min)/(max-min)*100}%`} as CSSProperties}>
      <span className="liquid-track" aria-hidden="true"><span className="liquid-fill"><svg viewBox="0 0 300 30" preserveAspectRatio="none"><path d="M0 10 Q37 0 75 10 T150 10 T225 10 T300 10 V30 H0Z"/></svg></span></span>
      <input id={`${id}-range`} type="range" min={min} max={max} step={.01} value={position} aria-labelledby={id} aria-describedby={`${id}-answer`} aria-valuetext={value===null?answer:`${answer}${impact?"":`, ${value} out of 5`}`} onChange={event=>onChange(Number(event.currentTarget.value))} onPointerUp={event=>onChange(Number(event.currentTarget.value))} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();onChange(position);}}}/>
    </div>
    <div className={`range-labels${impact?" range-labels-impact":""}`} aria-hidden="true">{options.map((text,index)=><span key={text} data-selected={value!==null&&Math.round(value)===index+min}>{!impact&&<b>{index+min}</b>}{text}</span>)}</div>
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
  const [anonymousUseConsent, setAnonymousUseConsent] = useState(false);
  const [started, setStarted] = useState(0);
  const [now, setNow] = useState(0);
  const [first, setFirst] = useState<Capture | null>(null);
  const [second, setSecond] = useState<Capture | null>(null);
  const [taste, setTaste] = useState<number|null>(null);
  const [smell, setSmell] = useState<number|null>(null);
  const [impact, setImpact] = useState<number|null>(null);
  const [resultsOpen, setResultsOpen] = useState(false);
  const [preview, setPreview] = useState<ChlorineReadings>();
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
  function go(next: number) { if(next>0&&!anonymousUseConsent)return; shouldFocus.current = true; setStep(next); }
  function start(time: number) { setStarted(time); setNow(time); setFirst(null); setSecond(null); go(3); }
  return <section className={"chlorine-flow flow-stage-" + step}>
    <header className="flow-top"><Link className="text-link" href="/testresultaten">← Tests</Link><span className="flow-account-label">YOUR SELF-TEST</span></header>
    <div className="flow-stepper" aria-label="Test progress">{steps.map((label, index) => <span key={label} aria-current={step === index ? "step" : undefined} data-done={index < step}><span className="sr-only">{label}</span></span>)}</div>
    <div className={step === 5 ? "sr-only" : "flow-heading"}><p className="section-label">{step===1 ? "BEFORE YOU PREPARE THE KIT" : "YOUR CHLORINE TEST"} · {step + 1} / {steps.length}</p><h1 ref={heading} tabIndex={-1}>{steps[step]}</h1></div>
    {step === 0 && <div className="flow-simple"><h2>Let’s get to know your water.</h2><p>First, tell us how your untreated tap water tastes and smells. Then prepare the kit and take two photos.</p><label className="field">Kit code<input value={kit} onChange={event => setKit(event.target.value)} maxLength={80} placeholder="TTT-001" autoComplete="off" required /></label><StepInfo step={0}/>
      <div className="test-consent"><label><input type="checkbox" checked={anonymousUseConsent} onChange={event=>setAnonymousUseConsent(event.target.checked)} required aria-describedby="anonymous-use-details anonymous-use-required"/><span>Yes, I agree that my test answers and results may be used anonymously to improve the project and inform next steps.</span></label><p id="anonymous-use-details">Account details and photos are not included in this choice. No data is submitted for research in the current flow. Your choice stays in this open test and is not saved. <Link href="/privacy#research" target="_blank" rel="noreferrer">Read about data and participation ↗</Link></p><p id="anonymous-use-required">Tick yes to continue with the test.</p></div>
      <button className="button" disabled={!anonymousUseConsent||!/^[a-zA-Z0-9_-]{3,80}$/.test(kit)} onClick={() => go(1)}>Start with my experience →</button></div>}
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
      {!expired && <button className="button photo-next" disabled={step === 3 ? !first : !second} onClick={() => {if(step===4)setPreview(createSimulatedChlorineReadings());go(step === 3 ? 4 : 5);}}>{step === 3 ? "Continue to PHOTO 2 →" : "Complete my self-test →"}</button>}
    </div></div>}
    {step === 5 && <div className="flow-thanks"><p className="thanks-kicker">YOUR SELF-TEST OVERVIEW</p><h2>Thank you.<br />You make a difference.</h2><p>Your answers about untreated water are ready to review alongside your photos.</p><StepInfo step={5}/><button className="water-results-button" onClick={() => setResultsOpen(true)}><WaterSurface/><span>View my test <span aria-hidden="true">↑</span></span></button></div>}
    {step > 0 && step < 5 && <button className="text-link flow-back" onClick={() => go(step - 1)}>← Previous step</button>}
    <dialog ref={dialog} className="chlorine-results" aria-labelledby="chlorine-results-title" onClose={() => setResultsOpen(false)}>
      <div className="result-sheet"><button className="result-close" aria-label="Close results" onClick={() => dialog.current?.close()}>×</button><p className="flow-account-label">YOUR WATER, A LITTLE BETTER UNDERSTOOD</p><h2 id="chlorine-results-title">Trust your tap.</h2><p className="result-subtitle">Your chlorine result, simply explained.</p><p className="result-kit">Kit {kit} · PHOTO 1: {first?.file?"captured":"not provided"} · PHOTO 2: {second?.file?"captured":"not provided"}</p>
        <ChlorineResult readings={preview} experience={{taste,smell,impact:impact===null?null:Math.round(impact)}} mode="simulated"/>
        <div className="actions"><Link className="button" href="/grandmothers-tips">Grandmother’s tips</Link><button className="text-link" onClick={() => { dialog.current?.close(); go(1); }}>Back to my experience</button></div>
      </div>
    </dialog>
  </section>;
}
