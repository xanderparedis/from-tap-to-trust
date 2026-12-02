"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { PhotoCapture, type Capture } from "./photo-capture";
import "./test-flow.css";

const steps = ["Your kit", "Get ready", "PHOTO 1", "PHOTO 2", "Your experience", "Thank you"];
function simulatedResult(kit: string) {
  const seed = [...kit].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const free = (4 + seed % 12) / 100;
  const combined = (3 + seed % 15) / 100;
  return { free, combined, total: Number((free + combined).toFixed(2)) };
}
function Feeling({ score }: { score: number }) {
  return <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="35" cy="40" r="5" /><circle cx="65" cy="40" r="5" /><path d={score <= 2 ? "M30 62 Q50 85 70 62" : score === 3 ? "M30 67 Q50 64 70 67" : "M30 75 Q50 50 70 75"} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /></svg>;
}
function ExperienceSlider({ label, value, onChange, impact = false }: { label: string; value: number; onChange: (value: number) => void; impact?: boolean }) {
  const max = impact ? 2 : 5;
  const min = impact ? 0 : 1;
  const description = impact ? ["It does not bother me", "I notice it, but still drink it", "I avoid tap water because of it"][value] : ["Not noticed", "Slight", "Noticeable", "Strong", "Very strong"][value - 1];
  return <label className="experience-question"><span className="experience-question-title">{label}</span>
    <span className="experience-answer"><span className="feeling-bubble"><Feeling score={impact ? value * 2 + 1 : value} /></span><span><strong>{description}</strong>{!impact && <span>{value} / 5</span>}</span></span>
    <input type="range" min={min} max={max} step="1" value={value} aria-valuetext={description} onChange={event => onChange(Number(event.target.value))} style={{ "--range-fill": ((value - min) / (max - min) * 100) + "%" } as CSSProperties} />
    <span className="range-labels"><span>{impact ? "No impact" : "Not noticed"}</span><span>{impact ? "Avoid tap water" : "Very strong"}</span></span>
  </label>;
}
function WaterTimer({ seconds }: { seconds: number }) {
  const fill = Math.max(0, Math.min(100, seconds / 3));
  const clip = useId();
  return <div className="water-timer" role="timer" aria-label={Math.floor(seconds / 60) + " minutes " + seconds % 60 + " seconds remaining"}>
    <svg className="timer-drop" viewBox="0 0 200 260" aria-hidden="true"><defs><clipPath id={clip}><path d="M100 5 C85 55 18 105 18 170 C18 278 182 278 182 170 C182 105 115 55 100 5Z" /></clipPath></defs><g clipPath={"url(#" + clip + ")"}><rect width="200" height="260" fill="var(--brand-soft-blue)"/><g transform={"translate(0 " + (248 - fill * 2.25) + ")"}><path className="timer-wave-path" d="M-100 0 Q-50 -18 0 0 T100 0 T200 0 T300 0 V300 H-100Z" fill="var(--brand-blue)"/><path className="timer-wave-path timer-wave-back" d="M-100 6 Q-50 -12 0 6 T100 6 T200 6 T300 6 V300 H-100Z" fill="var(--brand-blue)" opacity=".4"/></g></g></svg>
    <div className="timer-copy"><strong>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</strong><span>left for both photos</span></div>
  </div>;
}
export function TestFlow() {
  const [step, setStep] = useState(0);
  const [kit, setKit] = useState("");
  const [started, setStarted] = useState(0);
  const [now, setNow] = useState(0);
  const [first, setFirst] = useState<Capture | null>(null);
  const [second, setSecond] = useState<Capture | null>(null);
  const [taste, setTaste] = useState(1);
  const [smell, setSmell] = useState(1);
  const [impact, setImpact] = useState(0);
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
    if (!resultsOpen) return;
    dialog.current?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, [resultsOpen]);
  function go(next: number) { shouldFocus.current = true; setStep(next); }
  function start(time: number) { setStarted(time); setNow(time); setFirst(null); setSecond(null); go(2); }
  return <section className={"chlorine-flow flow-stage-" + step}>
    <header className="flow-top"><Link className="text-link" href="/testresultaten">← Tests</Link><span className="simulation-tag">Prototype · simulated results</span></header>
    <div className="flow-stepper" aria-label="Test progress">{steps.map((label, index) => <span key={label} aria-current={step === index ? "step" : undefined} data-done={index < step}><span className="sr-only">{label}</span></span>)}</div>
    <div className={step === 5 ? "sr-only" : "flow-heading"}><p className="section-label">{step < 4 ? "YOUR CHLORINE TEST" : "A MOMENT FOR YOU"} · {step + 1} / {steps.length}</p><h1 ref={heading} tabIndex={-1}>{steps[step]}</h1></div>
    {step === 0 && <div className="flow-simple"><p>Enter the code printed on your kit.</p><label className="field">Kit code<input value={kit} onChange={event => setKit(event.target.value)} maxLength={80} placeholder="TTT-001" autoComplete="off" /></label><button className="button" disabled={!/^[a-zA-Z0-9_-]{3,80}$/.test(kit)} onClick={() => go(1)}>Let’s get started →</button></div>}
    {step === 1 && <div className="flow-simple"><h2>A little preparation.</h2><p>Follow the steps printed on your test kit.</p><p>Set yourself up in a well-lit room, away from direct sunlight and glare. Keep your phone ready.</p><p className="flow-small">Take both photos within five minutes of collecting your sample.</p><button className="button" onClick={event => start(Math.round(performance.timeOrigin + event.timeStamp))}>Sample ready · start timer →</button></div>}
    {cameraStage && <div className="photo-stage"><div className="photo-instructions"><WaterTimer seconds={seconds} />
      <h2>{step === 2 ? "First, DPD1." : "Now, DPD3."}</h2><ol className="reagent-steps">{(step === 2 ? ["Add DPD1 to your fresh sample, following the steps on your kit.", "Mix as instructed, then place the cuvette in its holder.", "Keep the cuvette and reference card in view. Take PHOTO 1."] : ["Add DPD3 to the same sample, following your kit’s instructions.", "Mix and allow the reaction time stated on your kit.", "Return the cuvette to its holder. Take PHOTO 2."]).map(text => <li key={text}>{text}</li>)}</ol>
    </div><div className="photo-workspace">
      {expired && <div className="expired-notice" role="alert"><h2>Let’s try a fresh sample.</h2><p>The five-minute window has ended.</p><button className="button" onClick={event => start(Math.round(performance.timeOrigin + event.timeStamp))}>Restart the timer</button></div>}
      <PhotoCapture key={started} active={cameraStage && !expired} number={step === 2 ? 1 : 2} captured={Boolean(step === 2 ? first : second)} onPhoto={photo => { if (step === 2) { setFirst(photo); setSecond(null); } else setSecond(photo); }} />
      {!expired && <button className="button photo-next" disabled={step === 2 ? !first : !second} onClick={() => go(step === 2 ? 3 : 4)}>{step === 2 ? "Continue to PHOTO 2 →" : "Tell us about your water →"}</button>}
    </div></div>}
    {step === 4 && <div className="experience-space"><h2>How does your water feel?</h2><p>A fresh glass. Your own experience.</p><p className="flow-small">Use a separate glass, never the reagent sample. Skip tasting if the water looks or smells unusual.</p>
      <div className="experience-questions"><ExperienceSlider label="How strong is the chlorine taste?" value={taste} onChange={setTaste} /><ExperienceSlider label="How strong is the chlorine smell?" value={smell} onChange={setSmell} /><ExperienceSlider label="Does it change what you drink?" value={impact} onChange={setImpact} impact /></div>
      <button className="button" onClick={() => go(5)}>That’s my experience →</button>
    </div>}
    {step === 5 && <div className="flow-thanks"><p className="thanks-kicker">EVERY EXPERIENCE COUNTS</p><h2>Thank you.<br />You make a difference.</h2><p>Your perspective helps us explore the way people experience tap water.</p><p className="flow-small">This prototype keeps your photos on this screen only. The next view shows simulated values, not a camera measurement.</p><button className="water-results-button" onClick={() => setResultsOpen(true)}><span>See my results <span aria-hidden="true">↑</span></span></button></div>}
    {step > 0 && step < 5 && <button className="text-link flow-back" onClick={() => { if (step === 3) setSecond(null); go(step - 1); }}>← Previous step</button>}
    <dialog ref={dialog} className="chlorine-results" aria-labelledby="chlorine-results-title" onClose={() => setResultsOpen(false)}>
      <div className="result-sheet"><button className="result-close" aria-label="Close results" onClick={() => dialog.current?.close()}>×</button><p className="simulation-tag">Simulated result · not a real measurement</p><h2 id="chlorine-results-title">Your water,<br />a little clearer.</h2><p className="result-kit">Kit {kit}</p>
        <div className="result-bubbles">{([["Free chlorine", result.free], ["Total chlorine", result.total], ["Combined chlorine", result.combined]] as const).map(([label, value]) => <div className="result-bubble" key={label}><span>{label}</span><strong>{value.toFixed(2)}</strong><span>mg/L</span></div>)}</div>
        <p className="result-explanation">Combined chlorine = total − free chlorine.</p><div className="result-experience"><h3>And how did it feel?</h3><p>Taste {taste}/5 · Smell {smell}/5</p><p>{["It does not bother you.", "You notice it, but still drink it.", "You avoid tap water because of it."][impact]}</p></div><p className="result-note">These generated values demonstrate the result view. They do not assess your water quality and are not saved as research measurements.</p><div className="actions"><Link className="button" href="/testresultaten#chloor-tips">Explore taste tips</Link><button className="text-link" onClick={() => { dialog.current?.close(); go(4); }}>Back to my experience</button></div>
      </div>
    </dialog>
  </section>;
}
