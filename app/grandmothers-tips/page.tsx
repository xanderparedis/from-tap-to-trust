import type { Metadata } from "next";
import Link from "next/link";
import { NextSteps } from "../_components/next-steps";
import "./tips.css";

export const metadata: Metadata = { title: "Grandmother’s tips" };
const tips = [
  { title: "A little cooler.", tag: "THE FRIDGE TRICK", text: "Prefer a fresher, cooler sip? Pour drinking water into a clean jug and chill it in the fridge. Compare it with a glass at room temperature and see which you enjoy." },
  { title: "Let it breathe.", tag: "GIVE IT A MOMENT", text: "For a mild chlorine smell, try briefly resting the water in a clean, open jug in the fridge. This can help the smell fade. It is a taste tip, not a way to make unsafe water safe." },
  { title: "A tiny squeeze.", tag: "ADD A LITTLE LEMON", text: "A few drops of lemon juice can soften the impression of chlorine and add a little freshness. Start with a little, then find the taste you like." },
];
export default function GrandmothersTips() {
  return <div className="grandmother-tips"><nav className="tips-navigation" aria-label="Test pages"><Link href="/testresultaten">← My tests</Link><span>Grandmother’s tips</span></nav><header className="tips-hero"><p className="section-label">SMALL HABITS. A LITTLE MORE ENJOYMENT.</p><h1>Grandmother’s tips<span>.</span></h1><p>A cooler jug. A tiny squeeze. Sometimes it’s the little things.</p></header><p className="tips-intro">Use water that is already suitable for drinking. These tips change its taste; they do not treat unsafe water.</p><section className="tips-collection" aria-label="Three taste tips">{tips.map((tip, index) => <article key={tip.title}><span className="tips-number">0{index + 1}</span><div><p className="tips-tag">{tip.tag}</p><h2>{tip.title}</h2><p>{tip.text}</p></div></article>)}</section><section className="tips-next"><h2>Your taste. Your choice.</h2><p>Try one small change at a time and notice what you prefer.</p><Link className="button" href="/testresultaten/start">Start my chlorine test ↗</Link></section><aside className="tips-source"><p>A sudden, sharp or persistent change in smell, taste or colour? Ask your water company for advice.</p><Link className="text-link" href="/contact">Find the right contact ↗</Link><p>Background: <a className="text-link" href="https://www.dewatergroep.be/nl-be/drinkwater/veelgestelde-vragen/drinkwaterkwaliteit" target="_blank" rel="noreferrer">De Watergroep’s advice on drinking water and taste ↗</a></p></aside><NextSteps from="taste" /></div>;
}
