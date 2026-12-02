import Image from "next/image";
import { useId } from "react";
import type { StoreProduct } from "./store-model";

export function ProductVisual({ product, colour, detail = false }: { product: StoreProduct; colour: string; detail?: boolean }) {
  const id = useId();
  if (product.afbeelding) return <Image src={product.afbeelding.pad} alt={product.afbeelding.alt} width={600} height={700} unoptimized/>;
  const light = colour === "#edf2fd";
  const print = light ? "#144bba" : "#edf2fd";
  const bottle = <g><path d="M130 160 Q130 137 151 130 V112 H249 V130 Q270 137 270 160 V453 Q270 478 244 478 H156 Q130 478 130 453Z" fill={`url(#${id}-body)`}/><rect x="143" y="83" width="114" height="54" rx="13" fill={colour}/><path d="M151 94 H249 M151 124 H249" stroke={print} opacity=".15" strokeWidth="3"/><path d="M149 176V435" stroke="white" strokeWidth="9" strokeLinecap="round" opacity=".16"/><g fill={print} transform="translate(176 252) scale(.65)"><path d="M4 35C0 20 7 3 22 3c16-2 17 17 31 22s20 19 12 30-23-1-30 6S17 79 7 66s2-20-3-31Z"/></g><text x="200" y="328" textAnchor="middle" fill={print} fontFamily="Causten, Arial" fontSize="15" fontWeight="700">From tap to trust.</text></g>;
  const test = <g><rect x="79" y="194" width="242" height="261" rx="16" fill="#144bba"/><path d="M79 210Q79 194 95 194H305Q321 194 321 210V251H79Z" fill="#edf2fd"/><text x="200" y="229" textAnchor="middle" fill="#144bba" fontFamily="Causten, Arial" fontSize="22" fontWeight="700">TAP SELF-TEST</text><text x="200" y="283" textAnchor="middle" fill="#edf2fd" fontFamily="Causten, Arial" fontSize="15">a little curiosity.</text><g transform="translate(0 10)"><rect x="125" y="319" width="52" height="82" rx="9" fill="#edf2fd"/><rect x="125" y="310" width="52" height="18" rx="5" fill="#EB5809"/><rect x="223" y="319" width="52" height="82" rx="9" fill="#edf2fd"/><rect x="223" y="310" width="52" height="18" rx="5" fill="#EB5809"/><path d="M132 355H170V391H132Z" fill="#c8d8f9"/><path d="M230 355H268V391H230Z" fill="#e9a1ba"/></g><text x="151" y="443" textAnchor="middle" fill="#edf2fd" fontFamily="Causten, Arial" fontSize="12">PHOTO 1</text><text x="249" y="443" textAnchor="middle" fill="#edf2fd" fontFamily="Causten, Arial" fontSize="12">PHOTO 2</text></g>;
  const infuser = <g><ellipse cx="200" cy="195" rx="86" ry="28" fill={colour}/><path d="M114 195L134 424Q137 450 200 450T266 424L286 195" fill={colour} opacity=".82"/><ellipse cx="200" cy="195" rx="67" ry="18" fill="#edf2fd"/><path d="M164 184Q152 145 185 144Q214 144 205 183" fill="#EB5809"/><path d="M202 179Q205 138 245 152Q243 181 202 179" fill="#144bba"/><g fill="#edf2fd">{[250,290,330,370,410].map(y => [161,200,239].map(x => <rect key={x+"-"+y} x={x-5} y={y} width="10" height="18" rx="5"/>))}</g><ellipse cx="200" cy="213" rx="83" ry="11" fill={colour}/></g>;
  return <svg className={detail ? "store-product-art art-detail" : "store-product-art"} viewBox="0 0 400 560" role="img" aria-label={`${product.titel} in ${product.kleuren.find(item => item.hex === colour)?.naam ?? "your chosen colour"} · product illustration`}>
    <defs><linearGradient id={id + "-body"} x1="0" x2="1"><stop offset="0" stopColor={colour}/><stop offset=".35" stopColor={colour}/><stop offset="1" stopColor={colour}/></linearGradient><linearGradient id={id + "-shade"}><stop stopColor="white" stopOpacity=".15"/><stop offset=".4" stopColor="white" stopOpacity="0"/><stop offset="1" stopColor="#06245c" stopOpacity=".2"/></linearGradient></defs>
    <ellipse cx="200" cy="487" rx="100" ry="13" fill="#144bba" opacity=".09"/>
    {product.soort === "bottle" && bottle}
    {product.soort === "test" && test}
    {product.soort === "infuser" && infuser}
    {product.soort === "bottle-test" && <><g transform="translate(-30 25) scale(.9)">{bottle}</g><g transform="translate(143 171) scale(.62)">{test}</g></>}
    {product.soort === "complete" && <><g transform="translate(-41 16) scale(.9)">{bottle}</g><g transform="translate(152 153) scale(.6)">{test}</g><g transform="translate(45 301) scale(.39)">{infuser}</g></>}
    {product.soort === "bottle" && <path d="M130 160 Q130 137 151 130 V137H249V130Q270 137 270 160V453Q270 478 244 478H156Q130 478 130 453Z" fill={`url(#${id}-shade)`}/>}
  </svg>;
}
