"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
export type Capture = { file: File | null; time: number; preview: string | null };
export function PhotoCapture({ active, number, photo, onPhoto, header, onClose, onConfirm }: {
  active: boolean; number: number; photo: Capture | null; onPhoto: (photo: Capture | null) => void;
  header?: ReactNode; onClose: () => void; onConfirm: (photo: Capture) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const mounted = useRef(false);
  const [status, setStatus] = useState<"opening" | "live" | "error">("opening");
  const [retry, setRetry] = useState(0);
  const [review, setReview] = useState<Capture | null>(null);
  const [processing, setProcessing] = useState(false);
  const [captureError, setCaptureError] = useState("");
  const reviewing = Boolean(photo?.preview && review === photo);
  useEffect(() => {
    if (!active) return;
    dialog.current?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, [active]);
  useEffect(() => {
    if (!active) return;
    mounted.current = true;
    let cancelled = false;
    let stream: MediaStream | undefined;
    const timeout = window.setTimeout(() => {
      if (!cancelled) { cancelled = true; stream?.getTracks().forEach(track => track.stop()); setStatus("error"); }
    }, 8000);
    Promise.resolve().then(() => navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false }))
      .then(async media => {
        if (cancelled) { media.getTracks().forEach(track => track.stop()); return; }
        stream = media;
        if (video.current) { video.current.srcObject = media; await video.current.play(); }
        window.clearTimeout(timeout);
        if (!cancelled) setStatus("live");
      }).catch(() => {
        window.clearTimeout(timeout);
        stream?.getTracks().forEach(track => track.stop());
        if (!cancelled) setStatus("error");
      });
    return () => { mounted.current = false; cancelled = true; window.clearTimeout(timeout); stream?.getTracks().forEach(track => track.stop()); };
  }, [active, retry]);
  function capture() {
    const source = video.current;
    if (!source?.videoWidth || processing) return;
    const time = Date.now();
    const bounds = source.getBoundingClientRect();
    const aspect = bounds.width / bounds.height || source.videoWidth / source.videoHeight;
    const width = Math.min(source.videoWidth, source.videoHeight * aspect);
    const height = width / aspect;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(Math.min(width, 1600));
    canvas.height = Math.round(canvas.width / aspect);
    const context = canvas.getContext("2d");
    if (!context) { setCaptureError("Could not capture this frame. Please try again."); return; }
    context.drawImage(source, (source.videoWidth - width) / 2, (source.videoHeight - height) / 2, width, height, 0, 0, canvas.width, canvas.height);
    setProcessing(true);
    setCaptureError("");
    canvas.toBlob(blob => {
      if (!mounted.current) return;
      setProcessing(false);
      if (!blob) { setCaptureError("Could not capture this frame. Please try again."); return; }
      const captured = { file: new File([blob], "photo-" + number + ".jpg", { type: "image/jpeg" }), time, preview: canvas.toDataURL("image/jpeg", .9) };
      setReview(captured);
      onPhoto(captured);
    }, "image/jpeg", .9);
  }
  return <dialog ref={dialog} className="camera-fullscreen" aria-label={"Camera for PHOTO " + number} onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="camera-top">{header}</header>
    <div className="capture-window">
      <video ref={video} playsInline muted aria-label={"Live preview for PHOTO " + number} />
      {reviewing && photo?.preview && <div className="capture-still"><Image src={photo.preview} alt={"Captured PHOTO " + number} fill unoptimized /></div>}
      {status === "live" && !reviewing && <div className="capture-guide">
        <svg className="capture-template" viewBox="0 0 240 460" role="img" aria-label="Align the square cuvette opening above the QR code">
          <rect className="template-outline" x="36" y="8" width="168" height="168" rx="20"/>
          <rect className="template-outline" x="24" y="230" width="192" height="192" rx="12"/>
          <g className="template-qr-sketch" aria-hidden="true">
            <path className="template-qr-finders" d="M45 251h42v42H45z M153 251h42v42h-42z M45 359h42v42H45z"/>
            <path d="M57 263h18v18H57z M165 263h18v18h-18z M57 371h18v18H57z M105 251h12v24h-12z M123 269h12v24h-12z M99 305h24v12H99z M45 311h12v24H45z M63 323h24v12H63z M99 335h12v30H99z M123 329h18v12h-18z M153 305h12v24h-12z M177 311h18v12h-18z M165 341h30v12h-30z M123 359h12v18h-12z M147 365h18v12h-18z M177 371h18v30h-18z M105 389h30v12h-30z M147 389h12v12h-12z"/>
          </g>
        </svg>
      </div>}
      {status !== "live" && !reviewing && <div className="camera-message" role="status">
        <svg className="camera-message-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 10h6l2-4h8l2 4h6v17H4Z"/><circle cx="16" cy="18" r="6"/></svg><strong>{status === "opening" ? "Opening your camera…" : "Camera access needed"}</strong>
        {status === "error" && <p>Allow camera access in your browser settings, then try again.</p>}
        {status === "error" && <button className="button" onClick={() => { setStatus("opening"); setRetry(value => value + 1); }}>Try camera again</button>}
      </div>}
    </div>
    <footer className="camera-controls">
      {captureError && <p className="capture-hint" role="alert">{captureError}</p>}
      <div className="capture-actions">{reviewing ? <><button className="text-link" onClick={() => { setReview(null); onPhoto(null); }}>Retake PHOTO {number}</button><button className="button" onClick={() => photo && onConfirm(photo)}>Use PHOTO {number} →</button></> : <><button className="text-link camera-back" onClick={onClose}>← Back</button><button className="shutter-button" disabled={status !== "live" || processing} onClick={capture} aria-label={processing ? "Capturing…" : "Take PHOTO " + number}><span /></button><span className="camera-action-label" aria-hidden="true" /></>}</div>
      {status === "error" && <button className="text-link camera-demo" onClick={() => { const skipped = { file: null, preview: null, time: Date.now() }; onPhoto(skipped); onConfirm(skipped); }}>Continue without a photo</button>}
      {reviewing && <button className="text-link camera-back" onClick={onClose}>← Back to instructions</button>}
    </footer>
  </dialog>;
}
