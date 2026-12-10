"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { PhotoCapture, type Capture } from "./photo-capture";
import { packagingSteps, secondsRemaining, captureInTime, timerWedge } from "./test-flow-model";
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
function StepProgress({ current, setup = false, complete = false }: { current: number; setup?: boolean; complete?: boolean }) {
  const labels = setup ? ["Your kit", "Your experience", "Get ready"] : packagingSteps.map(item => item.title);
  return <ol className={"flow-stepper" + (setup ? " flow-stepper-setup" : "")} aria-label={setup ? "Before we start progress" : "Steps on your packaging"}>
    {labels.map((label, index) => <li key={label} aria-current={current === index + 1 && !complete ? "step" : undefined} data-done={complete || index + 1 < current}>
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
  return <div className="before-start-art" aria-hidden="true"><svg viewBox="0 0 400 85" preserveAspectRatio="none"><path d="M0 0H400V24Q360 70 284 40T150 49T0 26Z"/></svg><div><span>WE START <b>BEFORE</b> WE START BEFORE</span><span>START BEFORE <b>WE</b> START BEFORE WE</span><span>BEFORE WE <b>START</b> BEFORE WE START</span></div></div>;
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
  const [round, setRound] = useState(1);
  const [cameraOpen, setCameraOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);
  const packageStep = step >= 3 && step <= 9 ? step - 2 : 0;
  const seconds = secondsRemaining(started, second?.time || now);
  const currentPhoto = round === 1 ? first : second;
  const expired = started > 0 && seconds === 0;
  useEffect(() => { if (shouldFocus.current) { heading.current?.focus(); shouldFocus.current = false; window.scrollTo({top: 0, behavior: "instant"}); } }, [step]);
  useEffect(() => { if (!started || second) return; const timer = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(timer); }, [started, second]);
  useEffect(() => {
    if (step !== 10) return;
    document.body.setAttribute("data-test-thanks", "");
    return () => document.body.removeAttribute("data-test-thanks");
  }, [step]);
  function go(next: number) { if(next>0&&!anonymousUseConsent)return; if(next===2 && (smell===null||impact===null))return; setCameraOpen(next === 9); shouldFocus.current = true; setStep(next); }
  function start() { const time = Date.now(); setStarted(time); setNow(time); setFirst(null); setSecond(null); setRound(1); go(5); }
  function restart() { setStarted(0); setNow(0); setFirst(null); setSecond(null); setRound(1); go(3); }
  function acceptPhoto(photo: Capture | null) {
    if (!photo) setNow(Date.now());
    if (photo && !captureInTime(started, photo.time)) { setNow(Date.now()); return; }
    if (round === 1) { setFirst(photo); setSecond(null); } else setSecond(photo);
  }
  function finishPhoto() {
    if (!currentPhoto || !captureInTime(started, currentPhoto.time)) return;
    if (round === 1) { setRound(2); go(6); }
    else go(10);
  }
  const instruction = packageStep ? packagingSteps[packageStep - 1] : null;
  const title = step === 0 ? "Your kit" : step === 1 ? "Your experience" : step === 2 ? "Get ready" : step === 10 ? "Thank you" : instruction!.title;
  return <section className={"chlorine-flow flow-stage-" + step}>
    <div className={step < 3 ? "flow-preparation" : step < 10 ? "flow-test flow-instructions" : "flow-test"}>
    {step < 3 && <BeforeStartArtwork/>}
    <div className="flow-content">
    <div className="flow-progress-row"><StepProgress current={step < 3 ? step + 1 : packageStep} setup={step < 3} complete={step === 10}/>{started > 0 && step !== 10 && <CompactTimer seconds={seconds}/>}</div>
    <div className={step === 10 ? "sr-only" : "flow-heading"}>
      {step >= 3 && <p className="section-label">{step === 10 ? "SELF-TEST COMPLETE" : "ON YOUR PACKAGING · STEP " + packageStep + " OF 7"}{packageStep >= 4 ? " · PHOTO " + round + " OF 2" : ""}</p>}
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
    {step === 2 && <div className="flow-simple get-ready"><div className="preparation-video" role="img" aria-label="Placeholder for the test preparation video"><span className="video-play" aria-hidden="true">▶</span><strong>How to do the test.</strong><span>Instruction video · coming soon</span></div><Caution text="Work in a bright space, away from direct light and hard shadows. Complete both photos within five minutes of collecting your water sample."/><button className="button" onClick={()=>go(3)}>Ready · start with step 1 →</button><StepInfo step={2}/></div>}
    {instruction && <div className={"packaging-layout" + (packageStep === 7 ? " photo-completion-layout" : "")}>
      <div className="packaging-main">
        {packageStep < 7 && <p className="location-label"><span aria-hidden="true">↓</span>ON THE PACKAGING</p>}
        {packageStep < 7 && <p className="packaging-detail">{packageStep === 4 && round === 2 ? "Use the same sample. The lid releases DPD3 for PHOTO 2." : instruction.detail}</p>}
        {packageStep === 1 && <p className="packaging-note">Follow the orange numbers on your packaging. After each action, confirm here in the app.</p>}
        {packageStep === 1 && <Caution text="Work in a bright space, away from direct light and hard shadows."/>}
        {packageStep === 3 && <Caution text="The timer is running. Complete both photos within the same five minutes."/>}
        {packageStep === 4 && <Caution text="Never drink water from the cuvette after adding reagents."/>}
        {packageStep === 5 && round === 2 && <Caution text="Follow any additional reaction time supplied with your reagents."/>}
        {packageStep === 6 && <p className="packaging-note">Next: the camera opens automatically.</p>}
        {round === 2 && packageStep === 4 && <p className="repeat-notice">PHOTO 2 · DPD3. The same timer keeps running.</p>}
        {expired ? <div className="expired-notice" role="alert"><h2>Time for a fresh sample.</h2><p>The five-minute window has ended. Collect fresh water and repeat the steps.</p><button className="button" onClick={restart}>Start again with fresh water →</button></div> : <>
          {packageStep === 2 && <Caution text="This starts the five-minute timer. Complete both photos within five minutes of collecting your sample."/>}
          {packageStep < 7 && <button className={"button packaging-next" + (packageStep === 2 ? " start-timer-button" : "")} onClick={() => packageStep === 2 ? start() : go(step + 1)}>{packageStep === 4 && round === 2 ? "Lid pressed in" : instruction.action} →</button>}
          {packageStep === 7 && currentPhoto && <div className="photo-complete-card">
            <p className="section-label">PHOTO {round} · {round === 1 ? "DPD1" : "DPD3"}</p>
            <h2>{currentPhoto.preview ? "PHOTO " + round + " done." : "PHOTO " + round + " skipped."}</h2>
            {round === 1 ? <><h3>Repeat steps 4–7.</h3><p>Use the same water sample for PHOTO 2.</p><ol className="repeat-step-list">{packagingSteps.slice(3).map((item,index)=><li key={item.title}><span>{index+4}</span>{item.title}</li>)}</ol></> : <p>Both photo steps are complete. Continue to your overview.</p>}
            <button className="button photo-next" onClick={finishPhoto}>{round === 1 ? "Repeat steps 4–7 for PHOTO 2 →" : "Complete my self-test →"}</button>
            <button className="text-link retake-link" onClick={()=>{acceptPhoto(null);setCameraOpen(true);}}>Retake PHOTO {round} →</button>
          </div>}
        </>}
        {packageStep < 7 && <details className="flow-more"><summary>More info</summary><h3>{packageStep < 4 ? information[2].title : round === 1 ? information[3].title : information[4].title}</h3><p>{packageStep < 4 ? information[2].text : round === 1 ? information[3].text : information[4].text}</p></details>}
      </div>
      {packageStep < 7 && <aside className="packaging-overview" aria-label="Your packaging steps"><p className="section-label">SAME NUMBERS. SAME STEPS.</p><ol>{packagingSteps.map((item, index) => <li key={item.title} aria-current={packageStep === index + 1 ? "step" : undefined} data-done={packageStep > index + 1}><span>{index + 1}</span><p>{item.title}</p></li>)}</ol><p className="packaging-repeat">After PHOTO 1, repeat <b>4 → 7</b> for PHOTO 2.</p></aside>}
    </div>}
    {cameraOpen && packageStep === 7 && !expired && <PhotoCapture active number={round} photo={currentPhoto} onPhoto={acceptPhoto} onClose={() => { if(currentPhoto) setCameraOpen(false); else go(8); }} onConfirm={() => setCameraOpen(false)} header={<><StepProgress current={7}/><CompactTimer seconds={seconds}/></>}/>}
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
    {step > 0 && step < 10 && <button className="text-link flow-back" onClick={() => {
      if (step === 6 && round === 2) { setRound(1); setSecond(null); go(9); }
      else if (step <= 5 && started) restart();
      else go(step - 1);
    }}>{step <= 5 && started ? "← Collect a fresh sample" : "← Previous step"}</button>}
    </div>
    </div>
  </section>;
}
