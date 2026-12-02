export type StoreColour = { id: string; naam: string; hex: string };
export type StoreProduct = {
  id: string; titel: string; tekst: string; soort: "bottle" | "cup" | "loop" | "duo";
  categorie: string; inhoud: string; label: string; prijs: number;
  kleuren: StoreColour[]; details: string[]; afbeelding: { pad: string; alt: string } | null;
};
export type BagItem = { productId: string; colourId: string; quantity: number };
export type StoreReview = { id: string; productId: string; name: string; rating: number; text: string; date: string };
export const money = (cents: number) => new Intl.NumberFormat("en-BE", { style: "currency", currency: "EUR" }).format(cents / 100);
export const price = (product: StoreProduct) => Math.round(product.prijs * 100);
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
export const bagTotal = (bag: BagItem[], products: StoreProduct[]) => bag.reduce((sum, item) => sum + price(products.find(product => product.id === item.productId)!) * item.quantity, 0);
export function normaliseReviews(value: unknown, products: StoreProduct[]): StoreReview[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is StoreReview => !!item && typeof item === "object" && products.some(product => product.id === item.productId) &&
    typeof item.id === "string" && typeof item.name === "string" && item.name.length <= 40 && typeof item.text === "string" && item.text.length <= 500 &&
    Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5 && typeof item.date === "string" && Number.isFinite(Date.parse(item.date))).slice(-100);
}
