"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
export type Capture = { file: File | null; time: number; preview: string | null };
export function PhotoCapture({ active, number, photo, onPhoto }: {
  active: boolean; number: number; photo: Capture | null; onPhoto: (photo: Capture) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"opening" | "live" | "error">("opening");
  const [retry, setRetry] = useState(0);
  const [review, setReview] = useState<Capture | null>(null);
  const [processing, setProcessing] = useState(false);
  const reviewing = Boolean(photo?.preview && review === photo);
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let stream: MediaStream | undefined;
    const timeout = window.setTimeout(() => { if (!cancelled) setStatus("error"); }, 8000);
    Promise.resolve().then(() => navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false }))
      .then(async media => {
        if (cancelled) { media.getTracks().forEach(track => track.stop()); return; }
        window.clearTimeout(timeout);
        stream = media;
        if (video.current) { video.current.srcObject = media; await video.current.play(); }
        if (!cancelled) setStatus("live");
      }).catch(() => {
        window.clearTimeout(timeout);
        stream?.getTracks().forEach(track => track.stop());
        if (!cancelled) setStatus("error");
      });
    return () => { cancelled = true; window.clearTimeout(timeout); stream?.getTracks().forEach(track => track.stop()); };
  }, [active, retry]);
  function capture() {
    const source = video.current;
    if (!source?.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(source.videoWidth, 1600);
    canvas.height = Math.round(source.videoHeight * canvas.width / source.videoWidth);
    canvas.getContext("2d")?.drawImage(source, 0, 0, canvas.width, canvas.height);
    setProcessing(true);
    canvas.toBlob(blob => {
      setProcessing(false);
      if (!blob) return;
      const captured = { file: new File([blob], "photo-" + number + ".jpg", { type: "image/jpeg" }), time: Date.now(), preview: canvas.toDataURL("image/jpeg", .9) };
      setReview(captured);
      onPhoto(captured);
    }, "image/jpeg", .9);
  }
  return <div className="capture-space" hidden={!active}>
    <div className="capture-window">
      <video ref={video} playsInline muted aria-label={"Camera for PHOTO " + number} />
      {reviewing && photo?.preview && <div className="capture-still"><Image src={photo.preview} alt={"Captured PHOTO " + number} fill unoptimized /><span>PHOTO {number} captured</span></div>}
      <span className="capture-label">PHOTO {number} / 2</span>
      <div className="capture-guide" aria-hidden="true" />
      {status !== "live" && !reviewing && <div className="camera-message" role="status">
        <p>{status === "opening" ? "Opening your camera…" : "Camera unavailable. Allow camera access in your browser and try again."}</p>
        {status === "error" && <button className="button" onClick={() => { setStatus("opening"); setRetry(value => value + 1); }}>Try camera again</button>}
      </div>}
    </div>
    <p className="capture-hint">Make sure to take a clear picture.</p>
    {photo && <div className="capture-confirmation" role="status"><strong>{photo.file ? "PHOTO " + number + " captured" : "Sample PHOTO " + number + " selected"}</strong><span>{photo.file ? "Check the still frame before continuing." : "Sample selected; no camera photo was taken."}</span></div>}
    <div className="capture-actions">{reviewing ? <button className="text-link" onClick={() => setReview(null)}>Retake PHOTO {number}</button> : <><button className="shutter-button" disabled={status !== "live" || processing} onClick={capture} aria-label={"Take PHOTO " + number}><span /></button><span>{processing ? "Capturing…" : "Include the cuvette and reference card"}</span>{photo?.preview && <button className="text-link" onClick={() => setReview(photo)}>Review photo</button>}</>}</div>
    {status === "error" && <button className="text-link camera-demo" onClick={() => onPhoto({ file: null, preview: null, time: Date.now() })}>Continue with a sample photo</button>}
  </div>;
}
