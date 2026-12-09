"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { PhotoCapture, type Capture } from "./photo-capture";
import { packagingSteps, secondsRemaining, captureInTime } from "./test-flow-model";
import { WaterSurface } from "../../_components/water-surface";
import { ChlorineResult } from "../../_components/chlorine-result";
import { SimpleWaterMascot } from "../../_components/simple-water-mascot";
import { strengthLabels, impactLabels } from "../../_data/chlorine-explanation";
import "./test-flow.css";

const information = [
  {title:"Why chlorine?",text:"Chlorine can be used to disinfect drinking water. This test looks at free and total chlorine alongside what you taste and smell. The kit code keeps the test associated with its packaging."},
  {title:"Start with untreated water",text:"Take a fresh glass straight from the tap, before adding any reagent or changing the water by filtering, chilling or flavouring it. Describe what you notice now. If the water looks or smells unusual, do not taste it; contact your water company. Never drink water from the cuvette after adding reagents."},
  {title:"Set up before collecting your sample",text:"Place the kit in a well-lit spot near your tap, away from direct sunlight, lamps shining onto the kit and hard shadows. Take out the cuvette and cap. Run the tap for 3 seconds, fill the cuvette to its rim and complete both photos within five minutes of sampling. Start the timer when the sample is collected."},
  {title:"DPD1 · free chlorine",text:"In the kit, the first cap click releases DPD1 into the water. Mix for three seconds so the colour is even. Return the cuvette to its holder and remove the cap. Include the cuvette and printed code in PHOTO 1. DPD1 is used for the free-chlorine reading. Follow the supplied reagent instructions if they specify additional handling."},
  {title:"DPD3 · total chlorine",text:"Use the same sample after PHOTO 1. The next cap click releases DPD3. Mix for three seconds, put the cuvette back in its holder and remove the cap. Follow any reaction-time instruction supplied with the reagents, then take PHOTO 2 with the printed code in view. This stage gives total chlorine; combined chlorine is total minus free chlorine."},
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
function StepProgress({ current, setup = false, complete = false }: { current: number; setup?: boolean; complete?: boolean }) {
  const labels = setup ? ["Your kit", "Your experience", "Get ready"] : packagingSteps.map(item => item.title);
  return <ol className={"flow-stepper" + (setup ? " flow-stepper-setup" : "")} aria-label={setup ? "Before we start progress" : "Steps on your packaging"}>
    {labels.map((label, index) => <li key={label} aria-current={current === index + 1 && !complete ? "step" : undefined} data-done={complete || index + 1 < current}>
      <span className="step-dot" aria-hidden="true">{index + 1}</span><span className={setup ? "step-name" : "sr-only"}>{label}</span>
    </li>)}
  </ol>;
}
function CompactTimer({ seconds }: { seconds: number }) {
  return <div className="flow-timer" role="timer" data-urgent={seconds <= 60} aria-label={Math.floor(seconds / 60) + " minutes " + seconds % 60 + " seconds remaining for both photos"}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M9 2h6m-3 3v8l3-3"/></svg>
    <span><strong>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</strong><small>both photos</small></span>
  </div>;
}
function BeforeStartArtwork() {
  return <div className="before-start-art" aria-hidden="true"><svg viewBox="0 0 400 85" preserveAspectRatio="none"><path d="M0 0H400C400 70 324 30 249 61S117 83 63 58 0 32 0 0Z"/><circle cx="68" cy="64" r="16"/><circle cx="96" cy="82" r="7"/></svg><div><span>START <b>BEFORE</b> WE START</span><span>BEFORE <b>WE</b> START BEFORE</span><span>BEFORE WE <b>START</b> BEFORE</span></div></div>;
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
  const [question, setQuestion] = useState(-1);
  const heading = useRef<HTMLHeadingElement>(null);
  const questionLabel = useRef<HTMLParagraphElement>(null);
  const shouldFocus = useRef(false);
  const packageStep = step >= 3 && step <= 9 ? step - 2 : 0;
  const seconds = secondsRemaining(started, second?.time || now);
  const currentPhoto = round === 1 ? first : second;
  const expired = started > 0 && seconds === 0;
  useEffect(() => { if (shouldFocus.current) { heading.current?.focus(); shouldFocus.current = false; window.scrollTo({top: 0, behavior: "instant"}); } }, [step]);
  useEffect(() => { if (questionLabel.current) { questionLabel.current.focus({preventScroll: true}); window.scrollTo({top: 0, behavior: "instant"}); } }, [question]);
  useEffect(() => { if (!started || second) return; const timer = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(timer); }, [started, second]);
  useEffect(() => {
    if (step !== 10) return;
    document.body.setAttribute("data-test-thanks", "");
    return () => document.body.removeAttribute("data-test-thanks");
  }, [step]);
  function go(next: number) { if(next>0&&!anonymousUseConsent)return; setCameraOpen(false); shouldFocus.current = true; setStep(next); }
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
    <header className="flow-top"><Link className="text-link" href="/testresultaten">← Tests</Link><span className="flow-account-label">YOUR SELF-TEST</span></header>
    <div className="flow-progress-row"><StepProgress current={step < 3 ? step + 1 : packageStep} setup={step < 3} complete={step === 10}/>{started > 0 && step !== 10 && <CompactTimer seconds={seconds}/>}</div>
    <div className={step === 10 ? "sr-only" : "flow-heading"}>
      <p className="section-label">{step === 10 ? "SELF-TEST COMPLETE" : step < 3 ? "BEFORE WE START" : "ON YOUR PACKAGING · STEP " + packageStep + " OF 7"}{packageStep >= 4 ? " · PHOTO " + round + " OF 2" : ""}</p>
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
    </div>
    {step === 0 && <div className="flow-simple"><h2>Let’s get to know your water.</h2><p>First, tell us how your untreated tap water tastes and smells. Then follow the same seven numbered steps as on your packaging and take two photos.</p><label className="field">Kit code<input value={kit} onChange={event => setKit(event.target.value)} maxLength={80} placeholder="TTT-001" autoComplete="off" required /></label>
      <div className="test-consent"><label><input type="checkbox" checked={anonymousUseConsent} onChange={event=>setAnonymousUseConsent(event.target.checked)} required aria-describedby="anonymous-use-details anonymous-use-required"/><span>Yes, I agree that my test answers and results may be used anonymously to improve the project and inform next steps.</span></label><p id="anonymous-use-details">Account details and photos are not included in this choice. No data is submitted for research in the current flow. Your choice stays in this open test and is not saved. <Link href="/privacy#research" target="_blank" rel="noreferrer">Read about data and participation ↗</Link></p><p id="anonymous-use-required">Tick yes to continue with the test.</p></div>
      <button className="button" disabled={!anonymousUseConsent||!/^[a-zA-Z0-9_-]{3,80}$/.test(kit)} onClick={() => go(1)}>Start with my experience →</button><StepInfo step={0}/></div>}
    {step === 1 && <div className={"experience-space" + (question >= 0 ? " experience-survey" : "")} >{question < 0 && <BeforeStartArtwork/>}<div className="experience-content"><p className="location-label">IN THE APP · BEFORE THE KIT</p><h2>{question < 0 ? "How does your water feel?" : "Think about your tap water."}</h2><p>{question < 0 ? "Take a fresh glass of plain tap water. Answer three short questions before preparing the kit or adding DPD." : "Answer about the fresh, untreated water in your glass."}</p><p className="flow-small">Do not taste water that looks or smells unusual. Never taste water mixed with reagents.</p>
      {question >= 0 && <div className="experience-questions"><p ref={questionLabel} tabIndex={-1} className="question-count">QUESTION {question + 1} OF 3 <span>Optional</span></p>
        {question === 0 && <ExperienceSlider label="How strong is the chlorine taste?" value={taste} onChange={setTaste} />}
        {question === 1 && <ExperienceSlider label="How strong is the chlorine smell?" value={smell} onChange={setSmell} />}
        {question === 2 && <ExperienceSlider label="Does it change what you drink?" value={impact} onChange={setImpact} impact />}
      </div>}
      <div className="actions experience-actions"><button className="button" onClick={() => { if(question < 2) setQuestion(question + 1); else go(2); }}>{question < 0 ? "Answer three quick questions →" : question < 2 ? "Next question →" : "Continue to Get ready →"}</button>{question > 0 && <button className="text-link" onClick={() => setQuestion(question - 1)}>← Previous question</button>}<button className="text-link" onClick={()=>go(2)}>Skip optional questions</button></div>
      <StepInfo step={1}/></div>
    </div>}
    {step === 2 && <div className="flow-simple get-ready"><div className="preparation-video" role="img" aria-label="Placeholder for the test preparation video"><span className="video-play" aria-hidden="true">▶</span><strong>Your test, step by step.</strong><span>Preparation video · coming soon</span></div><button className="button" onClick={()=>go(3)}>Ready · start with step 1 →</button><StepInfo step={2}/></div>}
    {instruction && <div className="packaging-layout">
      <div className="packaging-main">
        <p className={"location-label" + (packageStep === 7 ? " location-app" : "")}><span aria-hidden="true">{packageStep === 7 ? "↳" : "↓"}</span>{packageStep === 7 ? "IN THE APP" : "ON THE PACKAGING"}</p>
        <p className="packaging-detail">{packageStep === 4 && round === 2 ? "Use the same water sample. Press the lid again until the next click releases DPD3. This second photo is for total chlorine." : instruction.detail}</p>
        {packageStep === 1 && <p className="packaging-note">Follow the orange numbers on your packaging. After each action, confirm here in the app.</p>}
        {packageStep === 3 && <p className="packaging-note">The timer is running. Complete both photos within the same five minutes.</p>}
        {packageStep === 5 && <p className="packaging-note">{round === 2 ? "Follow any additional reaction time supplied with your reagents." : "Keep the lid firmly on while shaking."}</p>}
        {packageStep === 6 && <p className="packaging-note">Next, come back to this app to open the camera.</p>}
        {round === 2 && packageStep === 4 && <p className="repeat-notice">PHOTO 1 done. Repeat steps <b>4 → 7</b> for PHOTO 2.</p>}
        {expired ? <div className="expired-notice" role="alert"><h2>Time for a fresh sample.</h2><p>The five-minute window has ended. Collect fresh water and repeat the steps.</p><button className="button" onClick={restart}>Start again with fresh water →</button></div> : <>
          {packageStep < 7 && <button className="button packaging-next" onClick={() => packageStep === 2 ? start() : go(step + 1)}>{packageStep === 4 && round === 2 ? "I heard the next click" : instruction.action} →</button>}
          {packageStep === 7 && <>
            <div className="photo-ready"><span className="photo-ready-icon" aria-hidden="true">◎</span><div><strong>PHOTO {round} · {round === 1 ? "DPD1" : "DPD3"}</strong><p>{currentPhoto?.preview ? "Photo captured. You can retake it or continue." : currentPhoto ? "No photo added. This photo was skipped." : "The camera opens full screen. Align both objects, then tap the shutter."}</p></div></div>
            <button className="button packaging-next" onClick={() => { acceptPhoto(null); setCameraOpen(true); }}>{currentPhoto?.preview ? "Retake PHOTO " + round : "Open camera · PHOTO " + round} →</button>
            {currentPhoto && <button className="button photo-next" onClick={finishPhoto}>{round === 1 ? "Photo 1 done · repeat steps 4–7 →" : "Complete my self-test →"}</button>}
          </>}
        </>}
        <details className="flow-more"><summary>More info</summary><h3>{packageStep < 4 ? information[2].title : round === 1 ? information[3].title : information[4].title}</h3><p>{packageStep < 4 ? information[2].text : round === 1 ? information[3].text : information[4].text}</p></details>
      </div>
      <aside className="packaging-overview" aria-label="Your packaging steps"><p className="section-label">SAME NUMBERS. SAME STEPS.</p><ol>{packagingSteps.map((item, index) => <li key={item.title} aria-current={packageStep === index + 1 ? "step" : undefined} data-done={packageStep > index + 1}><span>{index + 1}</span><p>{item.title}</p></li>)}</ol><p className="packaging-repeat">After PHOTO 1, repeat <b>4 → 7</b> for PHOTO 2.</p></aside>
    </div>}
    {cameraOpen && packageStep === 7 && !expired && <PhotoCapture active number={round} photo={currentPhoto} onPhoto={acceptPhoto} onClose={() => setCameraOpen(false)} onConfirm={() => setCameraOpen(false)} header={<><StepProgress current={7}/><CompactTimer seconds={seconds}/></>}/>}
    {step === 10 && <>
      <div className="flow-thanks"><h2>Thank you for your participation.</h2><p><strong>Your self-test is complete!</strong><br/>Your photos and answers are ready to review.</p><p className="thanks-extra">View all extra information below.</p><p className="results-scroll-cue">Scroll to view my results <span aria-hidden="true">↓</span></p></div>
      <section id="my-test-results" className="test-results-panel" aria-labelledby="my-results-title"><WaterSurface/>
        <nav className="test-completion-nav" aria-label="After your test"><a href="#my-results-title">Results</a><Link href="/#citizen-science">Your contribution</Link><Link href="/grandmothers-tips">Grandmother’s tips</Link><Link href="/testresultaten#lood">Lead test</Link><Link href="/veelgestelde-vragen">FAQ</Link></nav>
        <div className="inline-result-sheet"><p className="flow-account-label">YOUR WATER</p><h2 id="my-results-title">Your results.</h2><p className="result-kit">Kit {kit} · PHOTO 1: {first?.file ? "captured" : "not provided"} · PHOTO 2: {second?.file ? "captured" : "not provided"}</p>
          <ChlorineResult experience={{taste,smell,impact:impact===null?null:Math.round(impact)}}/>
          <div className="actions"><Link className="button" href="/grandmothers-tips">Grandmother’s tips →</Link><button className="text-link" onClick={() => go(1)}>Back to my experience</button></div>
        </div>
      </section>
    </>}
    {step > 0 && step < 10 && <button className="text-link flow-back" onClick={() => {
      if (step === 6 && round === 2) { setRound(1); setSecond(null); go(9); }
      else if (step <= 5 && started) restart();
      else go(step - 1);
    }}>{step <= 5 && started ? "← Collect a fresh sample" : "← Previous step"}</button>}
  </section>;
}
