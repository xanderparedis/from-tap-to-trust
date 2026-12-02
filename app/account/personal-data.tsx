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
    <h3>Your home</h3><p>Your measurements are linked to these details. They are only visible in your account.</p>
    <fieldset className="account-fields" disabled={busy}>
      {([["name","Full name"],["address","Street and house number"],["postcode","Postcode"],["city","City"]] as const).map(([name,label])=><label key={name}>{label}<input name={name} defaultValue={profile?.[name]??""} maxLength={200} required autoComplete={name==="name"?"name":name==="address"?"street-address":name==="postcode"?"postal-code":"address-level2"}/></label>)}
      <label>Housing<select name="housing" defaultValue={profile?.housing??"tenant"}><option value="tenant">I rent my home</option><option value="owner">I own my home</option><option value="other">Other</option></select></label>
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
        <p>{test.data.unusual?"Unusual change reported. Tasting was skipped.":`Taste: ${test.data.taste}/5 · Smell: ${test.data.smell}/5`} · Impact: {String(test.data.impact)}</p>
        <p>{chlorineAdvice(test.data as {free:number;total:number;impact:string;unusual:boolean})}</p>
        <p><a className="text-link" href={`/api/personal/photos/${test.id}/free`} target="_blank" rel="noreferrer">View DPD1 photo ↗</a>{" · "}<a className="text-link" href={`/api/personal/photos/${test.id}/total`} target="_blank" rel="noreferrer">View DPD3 photo ↗</a></p>
      </>:<><p>Indication: {String((test.data.result as {category?:string})?.category)}. This is not a water measurement.</p><p>Answers: {Object.entries(test.data.answers as Record<string,string>).map(([key,value])=>`${key}: ${value}`).join(" · ")}</p></>}
      <button className="text-link" onClick={()=>setRemove(test.id)}>Delete this record</button>
      {remove===test.id && <div><p>Delete this result and its photos permanently?</p><button className="button" onClick={async()=>{try{await postPersonal("delete",{id:test.id});setTests(tests.filter(item=>item.id!==test.id));setRemove(null);}catch(error){setMessage(String(error));}}}>Delete result</button>{" "}<button className="text-link" onClick={()=>setRemove(null)}>Keep result</button></div>}
    </details>)}
    <Link className="button" href={kind==="chlorine"?"/testresultaten/start":"/testresultaten#lood"}>{kind==="chlorine"?"Start a new measurement":"Start a self-check"}</Link>
  </div>;
}
export function SaveSelfCheck({answers}:{answers:Record<string,string|undefined>}) {
  const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);const [consent,setConsent]=useState(false);
  return <div className="section-space"><label><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)}/> Save these answers to my personal account.</label><p><button className="button" disabled={!consent||busy||message==="Self-check saved."} onClick={async()=>{setBusy(true);try{await postPersonal("lead",{answers,consent});setMessage("Self-check saved.");}catch(error){setMessage(error instanceof Error?error.message:"Could not save.");}finally{setBusy(false);}}}>{busy?"Saving…":"Save self-check"}</button></p><p role="status">{message}</p><Link className="text-link" href="/account">Go to Account Centre ↗</Link></div>;
}
