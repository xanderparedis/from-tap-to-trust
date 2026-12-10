"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { PhotoCapture, type Capture } from "./photo-capture";
import { secondsRemaining, captureInTime, timerWedge } from "./test-flow-model";
import { WaterSurface } from "../../_components/water-surface";
import { ChlorineResult } from "../../_components/chlorine-result";
import { SimpleWaterMascot } from "../../_components/simple-water-mascot";
import { strengthLabels, impactLabels } from "../../_data/chlorine-explanation";
import "./test-flow.css";

const information = [
  {title:"Why chlorine?",text:"Chlorine can be used to disinfect drinking water. This test looks at free and total chlorine alongside what you taste and smell. The kit code keeps the test associated with its packaging."},
  {title:"Start with untreated water",text:"Take a fresh glass straight from the tap, before adding any reagent or changing the water by filtering, chilling or flavouring it. Describe what you notice now. If the water looks or smells unusual, do not taste it; contact your water company. Never drink water from the cuvette after adding reagents."},
  {title:"Set up before collecting your sample",text:"Place the kit in a well-lit spot near your tap, away from direct sunlight, lamps shining onto the kit and hard shadows. Take out the cuvette and cap. Run the tap for 3 seconds, fill the cuvette until the orange line and complete both photos within five minutes of sampling. Start the timer when the sample is collected."},
  {title:"DPD1 · free chlorine",text:"In the kit, pressing the lid in releases DPD1 into the water. Mix for three seconds so the colour is even. Return the cuvette to its holder and remove the cap. Include the cuvette and printed code in PHOTO 1. DPD1 is used for the free-chlorine reading. Follow the supplied reagent instructions if they specify additional handling."},
  {title:"DPD3 · total chlorine",text:"Use the same sample after PHOTO 1. Press the lid in again and hold it there to release DPD3. Mix for three seconds, put the cuvette back in its holder and remove the cap. Follow any reaction-time instruction supplied with the reagents, then take PHOTO 2 with the printed code in view. This stage gives total chlorine; combined chlorine is total minus free chlorine."},
];
function StepInfo({step}:{step:number}) {
  const info=information[step];
  return <details className="flow-more" key={step}><summary>More info<span className="sr-only"> · {info.title}</span></summary><h3>{info.title}</h3><p>{info.text}</p></details>;
}
function Caution({ text }: { text: string }) {
  return <aside className="flow-caution" aria-label="Caution"><strong>Caution:</strong><p>{text}</p></aside>;
}
function ExperienceSlider({ label, description, value, onChange, impact = false }: { label: string; description: string; value: number|null; onChange: (value: number|null) => void; impact?: boolean }) {
  const options = impact ? impactLabels : strengthLabels;
  const id = useId();
  const min = impact ? 0 : 1;
  const max = impact ? 2 : 5;
  const position = value ?? (impact ? 1 : 3);
  const answer = value === null ? "No answer yet" : options[Math.round(value)-min];
  return <fieldset className="experience-question"><legend id={id} className="experience-question-title">{label}</legend>
    <p id={`${id}-help`} className="experience-question-help">{description}</p>
    <div className="experience-answer"><span className="feeling-bubble"><SimpleWaterMascot mood={value===null?.5:(value-min)/(max-min)} /></span><output id={`${id}-answer`} htmlFor={`${id}-range`} aria-live="polite"><strong>{answer}</strong><span>{value===null?"Move or tap the slider to answer.":!impact?`${value} / 5`:"Your drinking habits"}</span></output></div>
    <div className="liquid-slider" data-unanswered={value===null} style={{"--range-fill":`${(position-min)/(max-min)*100}%`} as CSSProperties}>
      <span className="liquid-track" aria-hidden="true"><span className="liquid-fill"><svg viewBox="0 0 300 30" preserveAspectRatio="none"><path d="M0 10 Q37 0 75 10 T150 10 T225 10 T300 10 V30 H0Z"/></svg></span></span>
      <input id={`${id}-range`} type="range" min={min} max={max} step={.01} value={position} aria-labelledby={id} aria-describedby={`${id}-help ${id}-answer`} aria-valuetext={value===null?answer:`${answer}${impact?"":`, ${value} out of 5`}`} onChange={event=>onChange(Number(event.currentTarget.value))} onPointerUp={event=>onChange(Number(event.currentTarget.value))} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();onChange(position);}}}/>
    </div>
    <div className={`range-labels${impact?" range-labels-impact":""}`} aria-hidden="true">{options.map((text,index)=><span key={text} data-selected={value!==null&&Math.round(value)===index+min}>{!impact&&<b>{index+min}</b>}<span className="range-description">{text}</span></span>)}</div>
  </fieldset>;
}
function StepProgress({ current }: { current: number }) {
  const labels = ["Your kit", "Your experience", "Get ready"];
  return <ol className="flow-stepper flow-stepper-setup" aria-label="Before we start progress">
    {labels.map((label, index) => <li key={label} aria-current={current === index + 1 ? "step" : undefined} data-done={index + 1 < current}>
      <span className="step-dot" aria-hidden="true">{index + 1}</span><span className="sr-only">{label}</span>
    </li>)}
  </ol>;
}
function CompactTimer({ seconds }: { seconds: number }) {
  return <div className="flow-timer" role="timer" data-urgent={seconds <= 60} aria-label={Math.floor(seconds / 60) + " minutes " + seconds % 60 + " seconds remaining for both photos"}>
    <svg className="packaging-clock" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="1.3"/><path d={timerWedge(seconds)} fill="currentColor"/></svg>
    <span><strong>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</strong><small>both photos</small></span>
  </div>;
}
function BeforeStartArtwork() {
  return <div className="before-start-art" aria-hidden="true"><div><span>WE START <b>BEFORE</b> WE START BEFORE</span><span>START BEFORE <b>WE</b> START BEFORE WE</span><span>BEFORE WE <b>START</b> BEFORE WE START</span></div></div>;
}
export function TestFlow() {
  const [step, setStep] = useState(0);
  const [kit, setKit] = useState("");
  const [anonymousUseConsent, setAnonymousUseConsent] = useState(false);
  const [started, setStarted] = useState(0);
  const [now, setNow] = useState(0);
  const [first, setFirst] = useState<Capture | null>(null);
  const [second, setSecond] = useState<Capture | null>(null);
  const [draft, setDraft] = useState<Capture | null>(null);
  const [taste, setTaste] = useState<number|null>(null);
  const [smell, setSmell] = useState<number|null>(null);
  const [impact, setImpact] = useState<number|null>(null);
  const [round, setRound] = useState<1 | 2>(1);
  const [cameraOpen, setCameraOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);
  const remaining = secondsRemaining(started, now);
  const validSecondDraft = cameraOpen && round === 2 && draft !== null && captureInTime(started, draft.time);
  const cameraVisible = cameraOpen && (remaining > 0 || validSecondDraft);
  const seconds = secondsRemaining(started, cameraVisible ? (validSecondDraft ? draft!.time : now) : second?.time || now);
  const expired = started > 0 && remaining === 0 && !second && !validSecondDraft;
  useEffect(() => { if (shouldFocus.current) { heading.current?.focus(); shouldFocus.current = false; window.scrollTo({top: 0, behavior: "instant"}); } }, [step, cameraOpen]);
  useEffect(() => { if (!started || step === 10) return; const timer = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(timer); }, [started, step]);
  useEffect(() => {
    if (step !== 10) return;
    document.body.setAttribute("data-test-thanks", "");
    return () => document.body.removeAttribute("data-test-thanks");
  }, [step]);
  function go(next: number) {
    if(next>0&&!anonymousUseConsent)return;
    if(next===2 && (smell===null||impact===null))return;
    if(next===10 && (!first || !second || !captureInTime(started, first.time) || !captureInTime(started, second.time)))return;
    setCameraOpen(false); setDraft(null); setNow(Date.now()); shouldFocus.current = true; setStep(next);
  }
  function start() { if(started)return; const time = Date.now(); setStarted(time); setNow(time); }
  function restart() { setStarted(0); setNow(0); setFirst(null); setSecond(null); setRound(1); go(3); }
  function openPhoto(number: 1 | 2) {
    const time = Date.now();
    if(!started || secondsRemaining(started,time)===0 || (number===2 && !first))return;
    setNow(time); setRound(number); setDraft(null); setCameraOpen(true);
  }
  function acceptPhoto(photo: Capture | null) {
    setNow(Date.now());
    if (photo && !captureInTime(started, photo.time)) { setNow(Date.now()); return; }
    setDraft(photo);
  }
  function finishPhoto(confirmed: Capture | null = draft) {
    if (!confirmed || !captureInTime(started, confirmed.time) || (round === 2 && !first)) return;
    if (round === 1) { setFirst(confirmed); setSecond(null); } else setSecond(confirmed);
    setDraft(null); setCameraOpen(false); shouldFocus.current = true;
  }
  const title = step === 0 ? "Your kit" : step === 1 ? "Your experience" : step === 2 ? "Get ready" : step === 10 ? "Thank you" : "Follow your kit.";
  return <section className={"chlorine-flow flow-stage-" + step}>
    <div className={step < 3 ? "flow-preparation" : step === 3 ? "flow-test flow-instructions flow-capture-dashboard" : "flow-test"}>
    {step < 3 && <BeforeStartArtwork/>}
    <div className="flow-content">
    {step < 3 && <div className="flow-progress-row"><StepProgress current={step + 1}/></div>}
    <div className={step === 10 ? "sr-only" : "flow-heading"}>
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
    </div>
    {step === 0 && <div className="flow-simple"><label className="field">Kit code<input value={kit} onChange={event => setKit(event.target.value)} maxLength={80} placeholder="TTT-001" autoComplete="off" required /></label>
      <div className="test-consent"><label><input type="checkbox" checked={anonymousUseConsent} onChange={event=>setAnonymousUseConsent(event.target.checked)} required aria-describedby="anonymous-use-details anonymous-use-required"/><span>Yes, I agree that my test answers and results may be used anonymously to improve the project and inform next steps.</span></label><p id="anonymous-use-details">Account details and photos are not included in this choice. No data is submitted for research in the current flow. Your choice stays in this open test and is not saved. <Link href="/privacy#research" target="_blank" rel="noreferrer">Read about data and participation ↗</Link></p><p id="anonymous-use-required">Tick yes to continue with the test.</p></div>
      <button className="button" disabled={!anonymousUseConsent||!/^[a-zA-Z0-9_-]{3,80}$/.test(kit)} onClick={() => go(1)}>Start with my experience →</button><StepInfo step={0}/></div>}
    {step === 1 && <div className="experience-space"><div className="experience-content">
      <p className="experience-instruction"><strong>Take a fresh glass of plain tap water.</strong><span>Answer before preparing the kit or adding DPD.</span></p>
      <Caution text="Do not taste unusual water or water mixed with reagents."/>
      <div className="experience-questions">
        <ExperienceSlider label="How strong is the chlorine taste?" description="Rate the chlorine taste in your untreated tap water. Leave this unanswered if you did not taste it." value={taste} onChange={setTaste}/>
        <ExperienceSlider label="How strong is the chlorine smell?" description="Rate the chlorine smell in your untreated tap water." value={smell} onChange={setSmell}/>
        <ExperienceSlider label="Does it change what you drink?" description="Tell us whether this changes how often you drink tap water." value={impact} onChange={setImpact} impact/>
      </div>
      <div className="actions experience-actions"><button className="button" disabled={smell===null||impact===null} onClick={()=>go(2)}>Continue to Get ready →</button></div>
      <StepInfo step={1}/></div>
    </div>}
    {step === 2 && <div className="flow-simple get-ready"><div className="preparation-video" role="img" aria-label="Placeholder for the test preparation video"><span className="video-play" aria-hidden="true">▶</span><strong>How to do the test.</strong><span>Instruction video · coming soon</span></div><Caution text="Work in a bright space, away from direct light and hard shadows. Complete both photos within five minutes of collecting your water sample."/><button className="button" onClick={()=>go(3)}>Ready · go to my test →</button><StepInfo step={2}/></div>}
    {step === 3 && <div className="selftest-dashboard">
      <p className="selftest-intro">Follow the instructions on your packaging. Start the timer when you collect your water sample, then return here for both photos.</p>
      <div className="selftest-actions">
        {!started ? <button className="selftest-action" type="button" onClick={start} aria-label="Start 5-minute timer"><span>Timer</span><span className="selftest-start-clock"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="1.4"/><path d="M16 3V16L25 6Z" fill="currentColor"/></svg><span><b>5</b> min</span></span></button> : <div className="selftest-action is-complete selftest-running-timer"><CompactTimer seconds={seconds}/></div>}
        {expired ? <div className="expired-notice" role="alert"><h2>Time for a fresh sample.</h2><p>The five-minute window has ended. Collect fresh water and start again.</p><button className="button" onClick={restart}>Start again with fresh water →</button></div> : <>
          {[first, second].map((photo, index) => {
            const number = index === 0 ? 1 : 2;
            if (number === 2 && !first) return null;
            return <div className="selftest-photo" key={number}>
              {photo ? <div className="selftest-action is-complete" role="status"><span>PHOTO {number}</span><strong>{photo.preview ? "Done!" : "Skipped"}</strong></div> : <button className="selftest-action" type="button" disabled={!started || remaining === 0} onClick={() => openPhoto(number)}>PHOTO {number}</button>}
              {photo && <button className="text-link selftest-retake" type="button" disabled={remaining === 0} onClick={() => openPhoto(number)}>Retake PHOTO {number} →</button>}
            </div>;
          })}
          {first && second && <button className="button selftest-complete" onClick={() => go(10)}>Complete my self-test →</button>}
        </>}
      </div>
      <Caution text="Complete both photos within five minutes. Work in even light and never drink water mixed with reagents."/>
      <StepInfo step={2}/>
    </div>}
    {cameraVisible && <PhotoCapture active number={round} photo={draft} onPhoto={acceptPhoto} onClose={() => { setCameraOpen(false); setDraft(null); shouldFocus.current = true; }} onConfirm={finishPhoto} header={<><p className="camera-photo-label">PHOTO {round} / 2 · {round === 1 ? "DPD1" : "DPD3"}</p><CompactTimer seconds={seconds}/></>}/>}
    {step === 10 && <>
      <div className="flow-thanks"><h2>Thank you for your participation.</h2><p><strong>Your self-test is complete!</strong><br/>Your photos and answers are ready to review.</p><p className="thanks-extra">View all extra information below.</p><p className="results-scroll-cue">Scroll to view my results <span aria-hidden="true">↓</span></p></div>
      <section id="my-test-results" className="test-results-panel" aria-labelledby="my-results-title"><WaterSurface/>
        <nav className="test-completion-nav" aria-label="After your test"><a href="#my-results-title">Results</a><Link href="/#citizen-science">Your contribution</Link><Link href="/grandmothers-tips">Grandmother’s tips</Link><Link href="/testresultaten#lood">Lead test</Link><Link href="/veelgestelde-vragen">FAQ</Link></nav>
        <div className="inline-result-sheet"><p className="flow-account-label">YOUR WATER</p><h2 id="my-results-title">Your results.</h2><p className="result-kit">Kit {kit} · PHOTO 1: {first?.file ? "captured" : "not provided"} · PHOTO 2: {second?.file ? "captured" : "not provided"}</p>
          <ChlorineResult variant="presentation" experience={{taste,smell,impact:impact===null?null:Math.round(impact)}}/>
          <div className="actions"><Link className="button" href="/grandmothers-tips">Grandmother’s tips →</Link><button className="text-link" onClick={() => go(1)}>Back to my experience</button></div>
        </div>
      </section>
    </>}
    {step > 0 && step < 3 && <button className="text-link flow-back" onClick={() => go(step - 1)}>← Previous step</button>}
    </div>
    </div>
  </section>;
}
