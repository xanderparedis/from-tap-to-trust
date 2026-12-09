export const packagingSteps = [
  { title: "Run the tap for 3 seconds.", detail: "Use the tap you want to test. Keep your cuvette and phone ready.", action: "Tap has run for 3 seconds" },
  { title: "Fill the cuvette until the orange line.", detail: "Use fresh tap water. Keep your phone ready.", action: "Start the timer" },
  { title: "Place it in the orange holder.", detail: "Keep it upright, in even light and away from direct sunlight.", action: "Cuvette is in the holder" },
  { title: "Press it in and hold it there.", detail: "The lid releases DPD1 into the water sample for PHOTO 1.", action: "Lid pressed in" },
  { title: "Shake for 3 seconds.", detail: "Keep the lid firmly on and lift the cuvette out of the holder to mix the reagent.", action: "Shaken for 3 seconds" },
  { title: "Remove the lid. Put the cuvette back.", detail: "Leave the cuvette open so the water and QR code are visible from above.", action: "Cuvette is back · continue in the app" },
  { title: "Take a photo in the app.", detail: "Hold your phone directly above the packaging. Fit the open cuvette and the printed QR code inside the camera guides, with both clearly visible.", action: "Open camera · PHOTO 1" },
] as const;

export const sampleWindowMs = 5 * 60 * 1000;

export function secondsRemaining(started: number, now: number) {
  return Math.max(0, Math.min(300, Math.ceil((sampleWindowMs - (now - started)) / 1000)));
}

export function captureInTime(started: number, captured: number) {
  return started > 0 && captured >= started && captured < started + sampleWindowMs;
}

export function timerWedge(seconds: number) {
  const fraction = Math.max(0, Math.min(1, seconds / 300));
  if (fraction === 0) return "";
  if (fraction === 1) return "M16 3A13 13 0 1 1 16 29A13 13 0 1 1 16 3Z";
  const angle = fraction * 2 * Math.PI;
  const x = 16 + 13 * Math.sin(angle), y = 16 - 13 * Math.cos(angle);
  return `M16 16L16 3A13 13 0 ${fraction > .5 ? 1 : 0} 1 ${x.toFixed(3)} ${y.toFixed(3)}Z`;
}
