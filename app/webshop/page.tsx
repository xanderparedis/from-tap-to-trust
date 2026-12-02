import type { Metadata } from "next";
import { webshop } from "../../inhoud.json";
import { RefillShop } from "./refill-shop";
import type { StoreProduct } from "./store-model";
export const metadata: Metadata = { title: "Shop" };
export default function ShopPage() {
  return <RefillShop products={webshop.producten as StoreProduct[]} intro={webshop.intro}/>;
}
