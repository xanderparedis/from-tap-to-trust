import Link from "next/link";
import { AppIcon } from "./app-icon";

const links = [
  ["/testresultaten#chloor", "More about the test"],
  ["/grandmothers-tips", "Grandmother's tips"],
  ["/#citizen-science", "Your contribution"],
  ["/testresultaten#lood", "Do I have lead pipes?"],
  ["/mijn-water#lookup-title", "My water supplier"],
  ["/mijn-water#water-journey", "Tap water system explained"],
  ["/veelgestelde-vragen", "FAQ"],
] as const;

export function ResultsNextSteps() {
  return <nav className="results-next-steps" aria-label="Explore after your test">
    <h3>Explore more</h3>
    <div>{links.map(([href, label]) => <Link key={href} href={href}>{label}<AppIcon name="arrow"/></Link>)}</div>
  </nav>;
}
