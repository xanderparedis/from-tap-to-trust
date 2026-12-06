"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { PhotoCapture, type Capture } from "./photo-capture";
import { WaterSurface } from "../../_components/water-surface";
import "./test-flow.css";

const steps = ["Your kit", "Get ready", "PHOTO 1", "PHOTO 2", "Your experience", "Thank you"];
function simulatedResult(kit: string) {
  const seed = [...kit].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const free = (4 + seed % 12) / 100;
  const combined = (3 + seed % 15) / 100;
  return { free, combined, total: Number((free + combined).toFixed(2)) };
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
  const [useCamera,setUseCamera]=useState(false);
  const [resultsOpen, setResultsOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const shouldFocus = useRef(false);
  const cameraStage = step === 2 || step === 3;
  const seconds = Math.max(0, Math.ceil((300000 - ((second?.time || now) - started)) / 1000));
  const expired = started > 0 && seconds === 0;
  const result = simulatedResult(kit);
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
  function start(time: number) { setStarted(time); setNow(time); setFirst(null); setSecond(null); go(2); }
  return <section className={"chlorine-flow flow-stage-" + step}>
    <header className="flow-top"><Link className="text-link" href="/testresultaten">← Tests</Link><span className="simulation-tag">Simulated results</span></header>
    <div className="flow-stepper" aria-label="Test progress">{steps.map((label, index) => <span key={label} aria-current={step === index ? "step" : undefined} data-done={index < step}><span className="sr-only">{label}</span></span>)}</div>
    <div className={step === 5 ? "sr-only" : "flow-heading"}><p className="section-label">{step < 4 ? "YOUR CHLORINE TEST" : "A MOMENT FOR YOU"} · {step + 1} / {steps.length}</p><h1 ref={heading} tabIndex={-1}>{steps[step]}</h1></div>
    {step === 0 && <div className="flow-simple"><h2>A demo, at your pace.</h2><p>No account needed. Values are generated from a code, not measured from photos. Your code, photos and answers stay on this screen and are not submitted to research.</p><label className="field">Kit code <span className="optional-label">Optional in this demo</span><input value={kit} onChange={event => setKit(event.target.value)} maxLength={80} placeholder="Use a sample code, or enter yours" autoComplete="off" /></label><button className="button" disabled={Boolean(kit)&&!/^[a-zA-Z0-9_-]{3,80}$/.test(kit)} onClick={() => {if(!kit)setKit("DEMO-001");go(1);}}>Explore the steps →</button><Link className="text-link" href="/privacy#tests">What happens to my photos? ↗</Link></div>}
    {step === 1 && <div className="flow-simple"><h2>A little preparation.</h2><p>Try sample photos, or choose your camera. Camera access is optional and requested only after you choose it. No photos are uploaded or analysed.</p><p>For a real kit, follow its instructions. Set up in a well-lit room, away from glare. Never taste water mixed with reagents.</p><p className="flow-small">This guide uses a five-minute timer for both photos.</p><div className="actions"><button className="button" onClick={()=>{setUseCamera(false);start(Date.now());}}>Use sample photos →</button><button className="text-link" onClick={()=>{setUseCamera(true);start(Date.now());}}>Use my camera →</button></div></div>}
    {cameraStage && <div className="photo-stage"><div className="photo-instructions"><WaterTimer seconds={seconds} />
      <h2>{step === 2 ? "First, DPD1." : "Now, DPD3."}</h2><ol className="reagent-steps">{(step === 2 ? ["Add DPD1 to your fresh sample, following the steps on your kit.", "Mix as instructed, then place the cuvette in its holder.", "Keep the cuvette and reference card in view. Take PHOTO 1."] : ["Add DPD3 to the same sample, following your kit’s instructions.", "Mix and allow the reaction time stated on your kit.", "Return the cuvette to its holder. Take PHOTO 2."]).map(text => <li key={text}>{text}</li>)}</ol>
    </div><div className="photo-workspace">
      {expired && <div className="expired-notice" role="alert"><h2>Let’s try a fresh sample.</h2><p>The five-minute window has ended.</p><button className="button" onClick={event => start(Math.round(performance.timeOrigin + event.timeStamp))}>Restart the timer</button></div>}
      {useCamera ? <PhotoCapture key={started} active={cameraStage && !expired} number={step === 2 ? 1 : 2} photo={step === 2 ? first : second} onPhoto={photo => { if (step === 2) { setFirst(photo); setSecond(null); } else setSecond(photo); }} /> : <div className="data-notice"><span className="data-notice-label">SAMPLE PHOTO {step===2?1:2}</span><h3>No camera needed.</h3><p>This is a placeholder for exploring the steps. No photo has been taken.</p><button className="button" disabled={expired} onClick={()=>{const photo={file:null,preview:null,time:Date.now()};if(step===2){setFirst(photo);setSecond(null);}else setSecond(photo);}}>Select sample photo {step===2?1:2}</button>{(step===2?first:second) && <p role="status">Sample selected ✓</p>}</div>}
      {!expired && <button className="button photo-next" disabled={step === 2 ? !first : !second} onClick={() => go(step === 2 ? 3 : 4)}>{step === 2 ? "Continue to PHOTO 2 →" : "Tell us about your water →"}</button>}
    </div></div>}
    {step === 4 && <div className="experience-space"><h2>How does your water feel?</h2><p>A fresh glass. Your own experience.</p><p className="flow-small">Use a separate glass, never the reagent sample. Skip tasting if the water looks or smells unusual.</p>
      <div className="experience-questions"><ExperienceSlider label="How strong is the chlorine taste?" value={taste} onChange={setTaste} /><ExperienceSlider label="How strong is the chlorine smell?" value={smell} onChange={setSmell} /><ExperienceSlider label="Does it change what you drink?" value={impact} onChange={setImpact} impact /></div>
      <div className="actions"><button className="button" onClick={() => go(5)}>View demo result →</button><button className="text-link" onClick={()=>{setTaste(null);setSmell(null);setImpact(null);go(5);}}>Skip experience questions</button></div>
    </div>}
    {step === 5 && <div className="flow-thanks"><p className="thanks-kicker">DEMO COMPLETE</p><h2>A little clearer.<br />At your own pace.</h2><p>You have explored the steps. Nothing has been submitted to research.</p><p className="flow-small">Photos stay on this screen only and disappear when you leave or reload. The next view shows simulated values, not a camera measurement.</p><button className="water-results-button" onClick={() => setResultsOpen(true)}><WaterSurface/><span>See demo results <span aria-hidden="true">↑</span></span></button></div>}
    {step > 0 && step < 5 && <button className="text-link flow-back" onClick={() => { if (step === 3) setSecond(null); go(step - 1); }}>← Previous step</button>}
    <dialog ref={dialog} className="chlorine-results" aria-labelledby="chlorine-results-title" onClose={() => setResultsOpen(false)}>
      <div className="result-sheet"><button className="result-close" aria-label="Close results" onClick={() => dialog.current?.close()}>×</button><p className="simulation-tag">Simulated result · not a real measurement</p><h2 id="chlorine-results-title">Your water,<br />a little clearer.</h2><p className="result-kit">Kit {kit}</p>
        <div className="result-bubbles">{([["Free chlorine", result.free], ["Total chlorine", result.total], ["Combined chlorine", result.combined]] as const).map(([label, value]) => <div className="result-bubble" key={label}><span>{label}</span><strong>{value.toFixed(2)}</strong><span>mg/L</span></div>)}</div>
        <p className="result-explanation">Combined chlorine = total − free chlorine.</p><div className="result-experience"><h3>And how did it feel?</h3><p>Taste: {taste===null?"not answered":`${taste}/5`} · Smell: {smell===null?"not answered":`${smell}/5`}</p><p>{impact===null?"Impact: not answered":["It does not bother you.", "You notice it, but still drink it.", "You avoid tap water because of it."][impact]}</p></div><p className="result-note">These generated values demonstrate the result view. They do not assess your water quality and are not saved as research measurements.</p><div className="actions"><Link className="button" href="/grandmothers-tips">Grandmother’s tips</Link><button className="text-link" onClick={() => { dialog.current?.close(); go(4); }}>Back to my experience</button></div>
      </div>
    </dialog>
  </section>;
}
