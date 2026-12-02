export function chlorineInput(data: Record<string, unknown>) {
  const { kit, free, total, taste, smell, impact, started, firstPhotoAt, secondPhotoAt, unusual, consent } = data;
  if (typeof kit !== "string" || !/^[a-zA-Z0-9_-]{3,80}$/.test(kit)) throw new Error("Enter a valid test kit code (3–80 letters, numbers, - or _).");
  if (typeof free !== "number" || typeof total !== "number" || !Number.isFinite(free) || !Number.isFinite(total) || free < 0 || total < free || total > 10) throw new Error("Check your measurements: total must be at least free chlorine, with values from 0 to 10 mg/L.");
  if ((unusual !== true && ![taste,smell].every(v => typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 5)) || !["none","some","avoid"].includes(String(impact))) throw new Error("Complete the taste, smell and impact questions.");
  if (typeof unusual !== "boolean" || consent !== true) throw new Error("Confirm your answers and permission to save the test.");
  if (![started,firstPhotoAt,secondPhotoAt].every(v=>typeof v==="number" && Number.isFinite(v)) || Number(firstPhotoAt)<Number(started) || Number(secondPhotoAt)<Number(firstPhotoAt) || Number(secondPhotoAt)>Date.now()+10000 || Number(started)<Date.now()-86400000) throw new Error("The test timing is invalid. Start a fresh test.");
  const elapsed = Number(secondPhotoAt)-Number(started);
  if (elapsed>300000) throw new Error("The five-minute sampling window has passed. Start again with a fresh sample.");
  return {kit,free,total,combined:Number((total-free).toFixed(4)),taste,smell,impact,unusual,started,firstPhotoAt,secondPhotoAt,elapsed,consent:true,method:"manual-reference-reading",review:"unverified"};
}
export function chlorineAdvice(data: {free:number;total:number;impact:string;unusual:boolean}) {
  if(data.unusual) return "An unusual smell, discolouration or suspected contamination needs professional advice. Do not taste the water to investigate it. Contact your water company and follow its advice.";
  if(data.free >= .25) return "Have this measurement checked by your water company or a professional. The Flemish indicator parameter for free chlorine is 0.25 mg/L. A home reading needs confirmation, including the method’s uncertainty. A filter is not a substitute for follow-up.";
  if(data.impact === "none") return "You report no disruption to your drinking habits. There is no need to change the taste if you enjoy it. This home test does not establish that water is safe to drink.";
  if(data.total>data.free) return "The calculated difference may indicate combined chlorine. Whether it is distinguishable from measurement uncertainty depends on your method. This test cannot identify individual compounds or prove what causes the taste. Ask your water company if the issue persists.";
  return "The reading does not explain every taste or smell. For water known to be suitable for drinking, compare a fresh glass with water chilled in a clean jug. Ask your water company about a persistent change.";
}
