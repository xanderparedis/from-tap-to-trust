export type StoreColour = { id: string; naam: string; hex: string };
export type StoreProduct = {
  id: string; titel: string; tekst: string; soort: "bottle" | "test" | "drops" | "cap" | "bottle-test" | "complete";
  categorie: string; inhoud: string; label: string; prijs: number | null;
  bundel?: { productId: string; aantal: number; kortingPercentage: number }[];
  kleuren: StoreColour[]; details: string[]; afbeelding: { pad: string; alt: string; detailPad?: string } | null;
};
export type BagItem = { productId: string; colourId: string; quantity: number };
export type StoreReview = { id: string; productId: string; name: string; rating: number; text: string; date: string };
export const money = (cents: number | null) => cents === null ? "€XX,xx" : new Intl.NumberFormat("en-BE", { style: "currency", currency: "EUR" }).format(cents / 100);
export function bundleParts(product: StoreProduct, products: StoreProduct[]) {
  return (product.bundel ?? []).map(part => {
    const item = products.find(candidate => candidate.id === part.productId);
    if (!item || item.bundel) throw new Error("Bundle must reference a standalone product");
    const original = item.prijs === null ? null : Math.round(item.prijs * 100) * part.aantal;
    return { ...part, product: item, original, discounted: original === null ? null : Math.round(original * (1 - part.kortingPercentage / 100)) };
  });
}
export function price(product: StoreProduct, products: StoreProduct[]): number | null {
  if (product.prijs !== null) return Math.round(product.prijs * 100);
  if (!product.bundel) return null;
  const parts = bundleParts(product, products);
  return parts.some(part => part.discounted === null) ? null : parts.reduce((sum, part) => sum + part.discounted!, 0);
}
export const lineTotal = (product: StoreProduct, quantity: number, products: StoreProduct[]) => {
  const amount = price(product, products);
  return amount === null ? null : amount * quantity;
};
export function normaliseBag(value: unknown, products: StoreProduct[]): BagItem[] {
  if (!Array.isArray(value)) return [];
  const result: BagItem[] = [];
  for (const candidate of value.slice(0, 100)) {
    if (!candidate || typeof candidate !== "object") continue;
    const product = products.find(item => item.id === candidate.productId);
    if (!product?.kleuren.some(colour => colour.id === candidate.colourId) || !Number.isInteger(candidate.quantity) || candidate.quantity < 1) continue;
    const existing = result.find(item => item.productId === candidate.productId && item.colourId === candidate.colourId);
    if (existing) existing.quantity = Math.min(99, existing.quantity + candidate.quantity);
    else result.push({ productId: candidate.productId, colourId: candidate.colourId, quantity: Math.min(99, candidate.quantity) });
  }
  return result;
}
export function addToBag(bag: BagItem[], productId: string, colourId: string, quantity: number, products: StoreProduct[]) {
  return normaliseBag([...bag, { productId, colourId, quantity }], products);
}
export function bagTotal(bag: BagItem[], products: StoreProduct[]): number | null {
  const amounts = bag.map(item => lineTotal(products.find(product => product.id === item.productId)!, item.quantity, products));
  return amounts.some(amount => amount === null) ? null : amounts.reduce<number>((sum, amount) => sum + amount!, 0);
}
export function normaliseReviews(value: unknown, products: StoreProduct[]): StoreReview[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is StoreReview => !!item && typeof item === "object" && products.some(product => product.id === item.productId) &&
    typeof item.id === "string" && typeof item.name === "string" && item.name.length <= 40 && typeof item.text === "string" && item.text.length <= 500 &&
    Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5 && typeof item.date === "string" && Number.isFinite(Date.parse(item.date))).slice(-100);
}
