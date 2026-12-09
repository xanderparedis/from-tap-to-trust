export const chlorineTerms = [
  {key:"free",label:"Free chlorine",step:"DPD1 · PHOTO 1",short:"Chlorine that can still help keep the water clean.",detail:"Measured in PHOTO 1, after adding DPD1."},
  {key:"total",label:"Total chlorine",step:"DPD3 · PHOTO 2",short:"Free and combined chlorine together.",detail:"Measured in PHOTO 2, after adding DPD3."},
  {key:"combined",label:"Combined chlorine",step:"CALCULATED",short:"Chlorine that has already reacted with other substances in the water.",detail:"We calculate it by subtracting free chlorine from total chlorine."},
] as const;

export const chlorineSummary = "Free chlorine and combined chlorine make up total chlorine. Combined chlorine is total minus free chlorine. A chlorine test does not check everything in your water.";
export const chlorineUncertainty = "A small difference may fall within the method’s uncertainty. Detection limits, calibration and uncertainty for this kit have not been established here; no confidence range or laboratory verification is implied.";
export const strengthLabels = ["Not noticed", "Slight", "Noticeable", "Strong", "Very strong"] as const;
export const impactLabels = ["It does not bother me", "I notice it, but still drink it", "I avoid tap water because of it"] as const;

export type ChlorineReadings = {free:number;total:number;combined:number};
export type WaterExperience = {taste?:number|null;smell?:number|null;impact?:number|"none"|"some"|"avoid"|null;unusual?:boolean};
