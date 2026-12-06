export const chlorineTerms = [
  {key:"free",label:"Free chlorine",step:"DPD1 · PHOTO 1",short:"Chlorine available for disinfection.",detail:"DPD1 is used for the free-chlorine reading."},
  {key:"total",label:"Total chlorine",step:"DPD3 · PHOTO 2",short:"Free and combined chlorine together.",detail:"The DPD3 stage gives the total. It is not a separate amount to add to free chlorine."},
  {key:"combined",label:"Combined chlorine",step:"TOTAL − FREE",short:"The difference between the two readings.",detail:"This calculated difference does not identify individual compounds or establish what causes a taste or smell."},
] as const;

export const chlorineSummary = "Free chlorine and combined chlorine make up total chlorine. Combined chlorine is total minus free chlorine. These readings alone cannot establish overall drinking-water safety.";
export const chlorineUncertainty = "A small difference may fall within the method’s uncertainty. Detection limits, calibration and uncertainty for this kit have not been established here; no confidence range or laboratory verification is implied.";
export const strengthLabels = ["Not noticed", "Slight", "Noticeable", "Strong", "Very strong"] as const;
export const impactLabels = ["It does not bother me", "I notice it, but still drink it", "I avoid tap water because of it"] as const;

export type ChlorineReadings = {free:number;total:number;combined:number};
export type WaterExperience = {taste?:number|null;smell?:number|null;impact?:number|"none"|"some"|"avoid"|null;unusual?:boolean};

// Fixed illustration, kept separate from personal readings and all measurement calculations.
export const simulatedChlorineReadings: Readonly<ChlorineReadings> = Object.freeze({free:0.05,total:0.25,combined:0.20});

// Presentation-only values for the school-project flow; never saved as measurements.
export function createSimulatedChlorineReadings(): ChlorineReadings {
  const free = (1 + Math.floor(Math.random() * 35)) / 100;
  const combined = (1 + Math.floor(Math.random() * 15)) / 100;
  return {free, combined, total: Number((free + combined).toFixed(2))};
}
