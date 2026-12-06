import Link from "next/link";
import { AppIcon } from "./app-icon";
import "./next-steps.css";

const routes = {
  tests: {href:"/testresultaten",title:"Explore the self-tests",text:"Sign in to take a chlorine test or check for indications of lead pipes.",icon:"tests"},
  source: {href:"/mijn-water",title:"Follow your water’s journey",text:"Find your water company and explore the route from source to tap.",icon:"water"},
  taste: {href:"/grandmothers-tips",title:"Find a taste you enjoy",text:"Simple taste tips for water that is already suitable for drinking.",icon:"water"},
  map: {href:"/kaart",title:"Refill on the go",text:"Explore public refill points in Antwerp.",icon:"map"},
  science: {href:"/#citizen-science",title:"How participation works",text:"Learn how personal observations and research participation fit together.",icon:"network"},
} as const;
const selections = {tests:["source","taste","science"],source:["tests","map","science"],taste:["tests","source","map"],map:["tests","source","science"],discover:["tests","map","science"],issues:["tests","source","science"]} as const;

export function NextSteps({from}:{from:keyof typeof selections}) {
  return <section className="next-steps" aria-label="Explore related pages"><header><p className="section-label">KEEP EXPLORING</p><h2>Find your next step.</h2></header><nav aria-label="Related pages">{selections[from].map(key=>{const route=routes[key];return <Link key={key} href={route.href}><span className="next-step-icon"><AppIcon name={route.icon}/></span><h3>{route.title}</h3><p>{route.text}</p><span className="next-step-arrow" aria-hidden="true"><AppIcon name="arrow"/></span></Link>;})}</nav></section>;
}
