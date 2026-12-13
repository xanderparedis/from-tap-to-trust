"use client";

import { useState } from "react";
import { AppIcon } from "../_components/app-icon";

const steps = [
  { id: "bron", label: "Source", icon: "water", heading: "Every tap starts with a water source",
    summary: "Drinking water starts as groundwater, spring water or surface water. The source depends on the local supply network.", actor: "Water producers · abstraction",
    detail: "Your distributor may produce its own drinking water or purchase water from another producer. Ask your supplier for the source and composition at your address." },
  { id: "zuivering", label: "Treatment", icon: "filter", heading: "From raw water to drinking water",
    summary: "Raw water is treated and checked before it enters the drinking water network.", actor: "Water producers · treatment and testing",
    detail: "Treatment depends on the source water. Producers monitor water quality during production; distributors also check it in the supply network." },
  { id: "verdeling", label: "Distribution", icon: "network", heading: "Through the pipe network to your neighbourhood",
    summary: "Drinking water travels through the distribution network to your building.", actor: "Your water company · distribution",
    detail: "Your drinking water distributor is the point of contact for your connection, meter, local water quality and interruptions. Search your place above to find the company." },
  { id: "kraan", label: "Your tap", icon: "home", heading: "The final stretch runs through your home",
    summary: "From the connection, water reaches your tap through the building's internal pipes.", actor: "Owner or building manager · internal plumbing",
    detail: "The materials and maintenance of your pipes and appliances can affect your water. If you have doubts about old pipes, the lead self-check can help you get started." },
] as const;

export function WaterJourney({ company, location, multipleSuppliers = false }: { company?: string; location?: string; multipleSuppliers?: boolean }) {
  const [active, setActive] = useState(0);
  const stages = steps.map(step => {
    if (company === "Water-link" && step.id === "bron") return { ...step, heading: "The Meuse feeds the canals", summary: "Surface water flows through the Albert Canal and the Nete Canal to the water intake sites.", actor: "Water-link · Oelegem and Walem", detail: "Oelegem takes in water from the Albert Canal. Walem uses the Nete Canal. Both canals are fed by the Meuse. Ask Water-link about the supply to your specific address." };
    if (company === "Pidpa" && step.id === "bron") return { ...step, heading: "Groundwater as a key source", summary: "Pidpa mainly produces drinking water from groundwater.", actor: "Pidpa · water abstraction", detail: "The exact supply and composition can vary by address. Pidpa can provide local information about your water's source." };
    if (step.id === "verdeling" && company) return { ...step, actor: company + " · distribution", detail: `For a connection in ${location}, ${company} is your point of contact. The producer of your water can be a different company.` };
    if (step.id === "verdeling" && multipleSuppliers) return { ...step, detail: "Several companies supply this area. Check your street with the companies listed above to identify your distributor." };
    return step;
  });
  const step = stages[active];
  return (
    <section id="water-journey" className="section-space water-journey" aria-labelledby="journey-title">
      <div className="section-heading"><div><p className="accent-label">From source to tap</p><h2 id="journey-title">{location ? `The water journey for ${location}` : "The water journey in Belgium"}</h2></div><p>Select a step to find out who does what.</p></div>
      <div className="journey-canvas"><ol className="journey-route" aria-label="Steps in the water journey">{steps.map(({ id, label, icon }, index) => <li key={id}><button type="button" className="journey-node" aria-pressed={active === index} aria-controls="journey-detail" onClick={() => setActive(index)}><span className="journey-icon"><AppIcon name={icon}/></span><span>{label}</span></button></li>)}</ol>
        <div id="journey-detail" className="journey-detail" aria-live="polite"><div key={step.id} className="motion-reveal"><p className="journey-actor">{step.actor}</p><h3>{step.heading}</h3><p>{step.summary}</p><details className="test-details"><summary>More about this step</summary><p>{step.detail}</p></details></div></div>
        <p className="journey-caption">{company ? `A regional overview. For the source and supply at your exact address, contact ${company}.` : "A general overview. Your source and supply network depend on your address; your local distributor can confirm them."}</p>
        <details className="test-details"><summary>How does this connect to the water cycle?</summary><p>After use, water usually travels through the sewer system to wastewater treatment before returning to rivers or other receiving waters. Water evaporates, forms clouds and returns as rain, replenishing surface water and groundwater. Drinking water production draws on these sources; treatment and checks take place before the water reaches your tap again.</p></details>
      </div>
    </section>
  );
}
