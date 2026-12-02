"use client";
/* A real camera capture, not a chlorine concentration estimator. */
import { useEffect, useRef, useState } from "react";
type Capture = { file:File; time:number };
export function PhotoCapture({label,value,onPhoto}:{label:string;value:Capture|null;onPhoto:(capture:Capture)=>void}) {
  const video=useRef<HTMLVideoElement>(null);const stream=useRef<MediaStream|null>(null);
  const requestId=useRef(0);
  const [live,setLive]=useState(false);const [requesting,setRequesting]=useState(false);const [error,setError]=useState("");const preview=useRef<HTMLDivElement>(null);
  function stop(){requestId.current++;stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;setLive(false);setRequesting(false);}
  useEffect(()=>()=>{requestId.current++;stream.current?.getTracks().forEach(track=>track.stop());},[]);
  useEffect(()=>{if(!value||live)return;const url=URL.createObjectURL(value.file);if(preview.current)preview.current.style.backgroundImage=`url("${url}")`;return ()=>URL.revokeObjectURL(url);},[value,live]);
  async function camera() {
    setError("");
    setRequesting(true);const id=++requestId.current;
    try {const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});if(id!==requestId.current){media.getTracks().forEach(track=>track.stop());return;}stream.current=media;setLive(true);setRequesting(false);if(video.current){video.current.srcObject=media;await video.current.play();}}
    catch {if(id!==requestId.current)return;stop();setError("Camera unavailable or permission refused. Use Take / choose a photo below. On your phone, live camera access needs HTTPS or localhost.");}
  }
  function accept(file:File){if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>4000000){setError("Choose a JPEG, PNG or WebP photo up to 4 MB.");return;}setError("");onPhoto({file,time:Date.now()});stop();}
  function capture(){const source=video.current;if(!source?.videoWidth)return;const canvas=document.createElement("canvas");canvas.width=Math.min(source.videoWidth,1600);canvas.height=Math.round(source.videoHeight*canvas.width/source.videoWidth);canvas.getContext("2d")?.drawImage(source,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{if(blob)accept(new File([blob],"test-photo.jpg",{type:"image/jpeg"}));},"image/jpeg",.9);}
  return <div className="flow-photo"><p>{label}. Include the cuvette and the kit’s reference card, evenly lit without glare.</p>
    <video ref={video} hidden={!live} playsInline muted aria-label="Live test camera"/>
    {value&&!live&&<div ref={preview} className="flow-preview" role="img" aria-label={`${label} preview`}/>}
    {!live?<button className="button" type="button" disabled={requesting} onClick={camera}>{requesting?"Opening camera…":"Open camera"}</button>:<><button className="button" type="button" onClick={capture}>Take photo</button>{" "}<button className="text-link" type="button" onClick={stop}>Close camera</button></>}
    <label className="field">Take / choose a photo<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={event=>{const file=event.target.files?.[0];if(file)accept(file);event.target.value="";}}/></label>
    {value&&<p role="status">Photo ready. You can retake it before continuing.</p>}{error&&<p role="alert">{error}</p>}
  </div>;
}
