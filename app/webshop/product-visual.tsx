import Image from "next/image";
import type { StoreProduct } from "./store-model";

export function ProductVisual({ product, detail = false }: { product: StoreProduct; colour: string; detail?: boolean }) {
  if (product.afbeelding) return <Image className={"store-product-photo" + (detail && !product.afbeelding.detailPad ? " photo-detail" : "")} src={detail ? product.afbeelding.detailPad ?? product.afbeelding.pad : product.afbeelding.pad} alt={product.afbeelding.alt} width={1200} height={1700} sizes="(max-width: 700px) 90vw, 600px"/>;
  if (product.soort === "complete" || product.soort === "bottle-test") return <div className="store-product-art store-bundle-photo" role="img" aria-label={product.titel + ": bottle, Water Drops and self-test"}><Image className="bundle-bottle" src="/images/shop/bottle.webp" alt="Dopper x Tap Bottle" width={600} height={870}/><Image className="bundle-test" src="/images/shop/self-test.webp" alt="Tap Self-Test" width={450} height={600}/><Image className="bundle-drops" src="/images/shop/water-drops.webp" alt="Water Drops" width={450} height={600}/></div>;
  return <div className="store-product-art" aria-label={product.titel}/>;
}
