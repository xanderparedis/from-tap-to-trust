export const packagingSteps = [
  { title: "Run the tap for 3 seconds.", detail: "Use the tap you want to test. Keep your cuvette and phone ready.", action: "Tap has run for 3 seconds" },
  { title: "Fill the cuvette to the brim.", detail: "Fill it with fresh tap water. As soon as it is full, tap below to start your five-minute timer.", action: "Cuvette filled · start 5-minute timer" },
  { title: "Place it in the orange holder.", detail: "Put the cuvette into the placeholder on the orange side of your packaging. Keep it upright in a well-lit spot, away from direct light and hard shadows.", action: "Cuvette is in the holder" },
  { title: "Press the lid until you hear a click.", detail: "The first click releases DPD1 into your water sample. It reacts with free chlorine.", action: "I heard the first click" },
  { title: "Shake for 3 seconds.", detail: "Hold the lid and cuvette together. Lift them out of the holder and shake for 3 seconds so the reagent mixes with all the water.", action: "Shaken for 3 seconds" },
  { title: "Remove the lid. Put the cuvette back.", detail: "Take the lid off and return the open cuvette to the placeholder on your packaging.", action: "Cuvette is back · continue in the app" },
  { title: "Take a photo in the app.", detail: "Hold your phone directly above the packaging. Fit the open cuvette and the printed QR code inside the camera guides, with both clearly visible.", action: "Open camera · PHOTO 1" },
] as const;

export const sampleWindowMs = 5 * 60 * 1000;

export function secondsRemaining(started: number, now: number) {
  return Math.max(0, Math.min(300, Math.ceil((sampleWindowMs - (now - started)) / 1000)));
}

export function captureInTime(started: number, captured: number) {
  return started > 0 && captured >= started && captured < started + sampleWindowMs;
}
