"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { Profile, SavedTest } from "../../lib/data/database";
import { chlorineAdvice } from "../../lib/data/test-validation";

export async function postPersonal(action:string,data:unknown,files?:{free:File;total:File}) {
  const form=new FormData(); form.set("action",action); form.set("data",JSON.stringify(data));
  if(files) {form.set("free",files.free);form.set("total",files.total);}
  const response=await fetch("/api/personal",{method:"POST",body:form});
  const result=await response.json();
  if(!response.ok) throw new Error(result.error||"Could not save. Try again.");
  return result;
}
export function ProfileEditor({profile}:{profile:Profile|null}) {
  const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setMessage("");
    const form=new FormData(event.currentTarget);
    try {await postPersonal("profile",Object.fromEntries(form));setMessage("Profile saved.");}
    catch(error) {setMessage(error instanceof Error?error.message:"Could not save.");} finally {setBusy(false);}
  }
  return <form className="account-form" onSubmit={submit}>
    <h3>A name, if you like.</h3><p>Optional. Use a display name for your profile. No home address or housing details are needed.</p>
    <fieldset className="account-fields" disabled={busy}>
      <label>Display name <span className="optional-label">Optional</span><input name="name" defaultValue={profile?.name??""} maxLength={80} autoComplete="nickname" aria-describedby="profile-name-help"/></label>
      <p className="account-help" id="profile-name-help">Leave blank and save to clear your display name. Saving also clears location and housing fields from an older profile; older measurement copies are kept until that record is deleted.</p>
    </fieldset><button className="button" disabled={busy}>{busy?"Saving…":"Save profile"}</button><p role="status">{message}</p>
  </form>;
}
export function TestHistory({kind}:{kind:"chlorine"|"lead"}) {
  const [tests,setTests]=useState<SavedTest[]>([]);const [message,setMessage]=useState("Loading…");const [remove,setRemove]=useState<string|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/personal",{signal:controller.signal}).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error);setTests(data.tests);setMessage("");}).catch(error=>{if(error.name!=="AbortError")setMessage(error.message);});
    return ()=>controller.abort();
  },[]);
  return <div className="panel"><h3>{kind==="chlorine"?"Your measurements":"Your self-checks"}</h3>
    <p role="status">{message}</p>
    {!message && !tests.some(test=>test.kind===kind) && <p>No saved {kind==="chlorine"?"measurements":"self-checks"} yet.</p>}
    {tests.filter(test=>test.kind===kind).map(test=><details className="panel section-space" key={test.id}>
      <summary>{kind==="chlorine"?`Kit ${test.data.kit}`:"Lead self-check"} · {new Date(test.created).toLocaleString("en-GB")}</summary>
      {kind==="chlorine"?<>
        <dl className="measurement-list">{["free","total","combined"].map(key=><div key={key}><dt>{key} chlorine</dt><dd>{Number(test.data[key])} mg/L</dd></div>)}</dl>
        <p>Self-reported reference reading · not laboratory verified.</p>
        <p>{test.data.unusual?"Unusual change reported. Tasting was skipped.":`Taste: ${test.data.taste??"not answered"} · Smell: ${test.data.smell??"not answered"}`} · Impact: {String(test.data.impact??"not answered")}</p>
        <p>{chlorineAdvice(test.data as {free:number;total:number;impact:string;unusual:boolean})}</p>
        {test.data.savePhotos!==false && <p><a className="text-link" href={`/api/personal/photos/${test.id}/free`} target="_blank" rel="noreferrer">View DPD1 photo ↗</a>{" · "}<a className="text-link" href={`/api/personal/photos/${test.id}/total`} target="_blank" rel="noreferrer">View DPD3 photo ↗</a></p>}
      </>:<><p>Indication: {String((test.data.result as {category?:string})?.category)}. This is not a water measurement.</p><p>Answers: {Object.entries(test.data.answers as Record<string,string>).map(([key,value])=>`${key}: ${value}`).join(" · ")}</p></>}
      <button className="text-link" onClick={()=>setRemove(test.id)}>Delete this record</button>
      {remove===test.id && <div><p>Delete this result and its photos permanently?</p><button className="button" onClick={async()=>{try{await postPersonal("delete",{id:test.id});setTests(tests.filter(item=>item.id!==test.id));setRemove(null);}catch(error){setMessage(String(error));}}}>Delete result</button>{" "}<button className="text-link" onClick={()=>setRemove(null)}>Keep result</button></div>}
    </details>)}
    <Link className="button" href={kind==="chlorine"?"/testresultaten/start":"/testresultaten#lood"}>{kind==="chlorine"?"Start a new measurement":"Start a self-check"}</Link>
  </div>;
}
export function SaveSelfCheck({answers}:{answers:Record<string,string|undefined>}) {
  const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
  const [available,setAvailable]=useState<boolean|null>(null);
  const [signedIn,setSignedIn]=useState(false);
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/personal",{signal:controller.signal}).then(response=>{
      if(response.status===503){setAvailable(false);return;}
      if(response.status===401){setAvailable(true);setSignedIn(false);return;}
      if(!response.ok)throw new Error("Could not check saving availability.");
      setAvailable(true);setSignedIn(true);
    }).catch(error=>{if(error.name!=="AbortError")setMessage("Could not check saving availability. Try again.");});
    return ()=>controller.abort();
  },[retry]);
  return <div className="data-notice section-space"><span className="data-notice-label">KEEP THIS CHECK · OPTIONAL</span><h4>Your result, your choice.</h4>
    <p>{available===false?"Saving is not available in this version. Your answers stay on this screen; you can use the advice without an account.":"Save the pipe-related answers, optional housing answer and indication to your account. Household context and its follow-up urgency are excluded. This does not submit anything to research."}</p>
    {available===null && !message && <p role="status">Checking saving availability…</p>}
    {available===null && message && <button className="text-link" onClick={()=>{setMessage("");setRetry(value=>value+1);}}>Try again</button>}
    {available && (signedIn ? <button className="button" disabled={busy||message==="Self-check saved."} onClick={async()=>{
      if(busy)return;setBusy(true);setMessage("");
      const {household: _household,...savedAnswers}=answers;void _household;
      try{await postPersonal("lead",{answers:savedAnswers});setMessage("Self-check saved.");}
      catch(error){setMessage(error instanceof Error?error.message:"Could not save.");}finally{setBusy(false);}
    }}>{busy?"Saving…":message==="Self-check saved."?"Saved ✓":"Save self-check"}</button> : <p>Saving needs a signed-in server account. <Link className="text-link" href="/account" target="_blank" rel="noreferrer">Sign in in a new tab ↗</Link> to keep this result open, then <button className="text-link" onClick={()=>{setMessage("");setAvailable(null);setRetry(value=>value+1);}}>check again</button>.</p>)}
    <p role="status">{message}</p><Link className="text-link" href="/privacy#tests">What is saved? ↗</Link></div>;
}
