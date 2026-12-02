import Image from "next/image";
import { useId } from "react";
import type { StoreProduct } from "./store-model";

export function ProductVisual({ product, colour, detail = false }: { product: StoreProduct; colour: string; detail?: boolean }) {
  const id = useId();
  if (product.afbeelding) return <Image src={product.afbeelding.pad} alt={product.afbeelding.alt} width={600} height={700} unoptimized/>;
  const light = colour === "#edf2fd";
  const print = light ? "#144bba" : "#edf2fd";
  const bottle = <g><path d="M130 160 Q130 137 151 130 V112 H249 V130 Q270 137 270 160 V453 Q270 478 244 478 H156 Q130 478 130 453Z" fill={`url(#${id}-body)`}/><rect x="143" y="83" width="114" height="54" rx="13" fill={colour}/><path d="M151 94 H249 M151 124 H249" stroke={print} opacity=".15" strokeWidth="3"/><path d="M149 176V435" stroke="white" strokeWidth="9" strokeLinecap="round" opacity=".16"/><g fill={print} transform="translate(176 252) scale(.65)"><path d="M4 35C0 20 7 3 22 3c16-2 17 17 31 22s20 19 12 30-23-1-30 6S17 79 7 66s2-20-3-31Z"/></g><text x="200" y="328" textAnchor="middle" fill={print} fontFamily="Causten, Arial" fontSize="15" fontWeight="700">From tap to trust.</text></g>;
  const cup = <g><path d="M113 244H287L268 444Q266 464 244 464H156Q134 464 132 444Z" fill={`url(#${id}-body)`}/><rect x="101" y="218" width="198" height="38" rx="14" fill="#144bba"/><rect x="115" y="204" width="170" height="22" rx="10" fill={colour}/><path d="M146 270L155 432" stroke="white" strokeWidth="8" opacity=".15" strokeLinecap="round"/><text x="200" y="340" textAnchor="middle" fill={print} fontFamily="Causten, Arial" fontSize="23" fontWeight="700">just refill.</text></g>;
  return <svg className={detail ? "store-product-art art-detail" : "store-product-art"} viewBox="0 0 400 560" role="img" aria-label={`${product.titel} in ${product.kleuren.find(item => item.hex === colour)?.naam ?? "your chosen colour"} · illustrative product concept`}>
    <defs><linearGradient id={id + "-body"} x1="0" x2="1"><stop offset="0" stopColor={colour}/><stop offset=".35" stopColor={colour}/><stop offset="1" stopColor={colour}/></linearGradient><linearGradient id={id + "-shade"}><stop stopColor="white" stopOpacity=".15"/><stop offset=".4" stopColor="white" stopOpacity="0"/><stop offset="1" stopColor="#06245c" stopOpacity=".2"/></linearGradient></defs>
    <ellipse cx="200" cy="487" rx="100" ry="13" fill="#144bba" opacity=".09"/>
    {product.soort === "bottle" && bottle}
    {product.soort === "cup" && cup}
    {product.soort === "duo" && <><g transform="translate(-18 22) scale(.9)">{bottle}</g><g transform="translate(184 193) scale(.58)">{cup}</g></>}
    {product.soort === "loop" && <g transform="rotate(-18 200 300)"><path d="M150 365V206C150 106 280 106 280 206V365" fill="none" stroke={colour} strokeWidth="36" strokeLinecap="round"/><rect x="133" y="329" width="167" height="111" rx="24" fill={colour}/><text x="216" y="390" textAnchor="middle" fill={print} fontFamily="Causten, Arial" fontSize="20" fontWeight="700">take a sip.</text></g>}
    {product.soort === "bottle" && <path d="M130 160 Q130 137 151 130 V137H249V130Q270 137 270 160V453Q270 478 244 478H156Q130 478 130 453Z" fill={`url(#${id}-shade)`}/>}
  </svg>;
}
