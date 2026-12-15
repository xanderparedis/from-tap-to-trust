"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { AppIcon } from "../_components/app-icon";
import { ProductVisual } from "./product-visual";
import { addToBag, bagTotal, money, normaliseBag, normaliseReviews, price, lineTotal, bundleParts, type BagItem, type StoreColour, type StoreProduct, type StoreReview } from "./store-model";
import "./store.css";

const BAG_KEY = "ttt-shop-bag-v1";
const REVIEW_KEY = "ttt-shop-reviews-v1";
type Selection = { id: string; colourId: string; quantity: number; tab: "details" | "reviews"; detail: boolean };

function Colours({ colours, selected, onSelect }: { colours: StoreColour[]; selected: string; onSelect: (id: string) => void }) {
  if (colours.length < 2) return null;
  return <div className="store-colours" aria-label="Choose a colour">{colours.map(colour => <button key={colour.id} type="button" title={colour.naam} aria-label={colour.naam} aria-pressed={selected === colour.id} onClick={() => onSelect(colour.id)} style={{ "--swatch": colour.hex } as CSSProperties}><span/></button>)}</div>;
}
function Quantity({ value, onChange, label = "Quantity" }: { value: number; onChange: (value: number) => void; label?: string }) {
  return <div className="store-quantity" role="group" aria-label={label}><button type="button" disabled={value <= 1} aria-label={"Decrease " + label.toLowerCase()} onClick={() => onChange(value - 1)}>−</button><output aria-label={label}>{value}</output><button type="button" disabled={value >= 99} aria-label={"Increase " + label.toLowerCase()} onClick={() => onChange(value + 1)}>+</button></div>;
}
function BundleContents({ product, products, compact = false }: { product: StoreProduct; products: StoreProduct[]; compact?: boolean }) {
  const parts = bundleParts(product, products);
  return <div className={"store-bundle-contents" + (compact ? " is-compact" : "")}><p>{compact ? "Inside this bundle" : "What’s in the bundle"}</p><ul>{parts.map(part => <li key={part.productId}><span>{part.aantal} × {part.product.titel}</span>{part.kortingPercentage > 0 && <strong>{part.kortingPercentage}% off</strong>}</li>)}</ul>{parts.some(part => part.kortingPercentage > 0) && <p className="store-bundle-offer">Discount applies to the indicated bundle component.</p>}</div>;
}
function ProductCard({ product, products, onOpen, onAdd }: { product: StoreProduct; products: StoreProduct[]; onOpen: (id: string, colour: string) => void; onAdd: (id: string, colour: string, quantity: number) => void }) {
  const [colourId, setColourId] = useState(product.kleuren[0].id);
  const colour = product.kleuren.find(item => item.id === colourId)!;
  return <article className="store-card"><button className="store-card-image" onClick={() => onOpen(product.id, colourId)} aria-label={"View " + product.titel}><span className="store-product-label">{product.label}</span><ProductVisual product={product} colour={colour.hex}/></button><div className="store-card-copy"><p className="store-meta">{product.categorie} · {product.inhoud}</p><div className="store-card-title"><h3><button onClick={() => onOpen(product.id, colourId)}>{product.titel}</button></h3><strong>{money(price(product, products))}</strong></div>{product.bundel && <BundleContents product={product} products={products} compact/>}<Colours colours={product.kleuren} selected={colourId} onSelect={setColourId}/><button className="store-add" onClick={() => onAdd(product.id, colourId, 1)}>Add to bag <span aria-hidden="true">+</span></button></div></article>;
}
function ReviewForm({ product, onReview }: { product: StoreProduct; onReview: (review: StoreReview) => void }) {
  const [sent, setSent] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const text = String(data.get("review") ?? "").trim();
    if (!name || !text) return;
    onReview({ id: crypto.randomUUID(), productId: product.id, name, text, rating: Number(data.get("rating")), date: new Date().toISOString() });
    form.reset(); setSent(true);
  }
  return <form className="store-review-form" onSubmit={submit}><h3>Share your first impression</h3><p className="store-small">Reviews stay on this device and are not verified purchases.</p><div className="store-form-row"><label>Your name<input name="name" maxLength={40} required placeholder="Your first name"/></label><label>Your rating<select name="rating" defaultValue="5"><option value="5">5 · Love it</option><option value="4">4 · Like it</option><option value="3">3 · It’s okay</option><option value="2">2 · Could be better</option><option value="1">1 · Not for me</option></select></label></div><label>Your review<textarea name="review" required maxLength={500} rows={3} placeholder="What do you think of this product?"/></label><button className="store-primary" type="submit">Save my review</button>{sent && <p role="status">Thanks! Your review is saved on this device.</p>}</form>;
}

export function RefillShop({ products, intro }: { products: StoreProduct[]; intro: string }) {
  const [bag, setBag] = useState<BagItem[]>([]);
  const [reviews, setReviews] = useState<StoreReview[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [selection, setSelection] = useState<Selection | null>(null);
  const [panel, setPanel] = useState<"bag" | "checkout" | "receipt" | null>(null);
  const [delivery, setDelivery] = useState("pickup");
  const [receipt, setReceipt] = useState<{ id: string; total: number | null; count: number } | null>(null);
  const [toast, setToast] = useState("");
  const productDialog = useRef<HTMLDialogElement>(null);
  const bagDialog = useRef<HTMLDialogElement>(null);
  const selectedProduct = products.find(product => product.id === selection?.id);
  const selectedColour = selectedProduct?.kleuren.find(colour => colour.id === selection?.colourId);
  const count = bag.reduce((total, item) => total + item.quantity, 0);
  const total = bagTotal(bag, products);
  const shipping = delivery === "delivery" ? null : 0;
  const orderTotal = total === null || shipping === null ? null : total + shipping;
  const categories = ["All", ...new Set(products.map(product => product.categorie))];
  const visible = products.filter(product => (category === "All" || product.categorie === category) && `${product.titel} ${product.tekst} ${product.inhoud}`.toLowerCase().includes(search.trim().toLowerCase()));
  if (sort !== "featured") visible.sort((a, b) => sort === "low" ? (price(a, products) ?? Infinity) - (price(b, products) ?? Infinity) : (price(b, products) ?? -Infinity) - (price(a, products) ?? -Infinity));

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        setBag(normaliseBag(JSON.parse(localStorage.getItem(BAG_KEY) ?? "[]"), products));
        setReviews(normaliseReviews(JSON.parse(localStorage.getItem(REVIEW_KEY) ?? "[]"), products));
      } catch { setStorageError(true); }
      setReady(true);
    });
    return () => { cancelled = true; };
  }, [products]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); localStorage.setItem(REVIEW_KEY, JSON.stringify(reviews)); }
    catch { Promise.resolve().then(() => setStorageError(true)); }
  }, [bag, reviews, ready]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(""), 3500); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => {
    if (selection && !productDialog.current?.open) productDialog.current?.showModal();
    if (panel && !bagDialog.current?.open) bagDialog.current?.showModal();
    if (!selection && !panel) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, [selection, panel]);
  function openProduct(id: string, colourId: string, tab: "details" | "reviews" = "details") {
    setSelection({ id, colourId, quantity: 1, tab, detail: false });
    if (productDialog.current) productDialog.current.scrollTop = 0;
  }
  function openBag() { productDialog.current?.close(); setSelection(null); setPanel("bag"); }
  function add(id: string, colourId: string, quantity: number) {
    if (!ready) return;
    setBag(previous => addToBag(previous, id, colourId, quantity, products));
    setToast(products.find(product => product.id === id)!.titel + " added to your bag.");
  }
  function updateQuantity(item: BagItem, quantity: number) {
    setBag(previous => previous.map(current => current.productId === item.productId && current.colourId === item.colourId ? { ...current, quantity } : current));
  }
  function remove(item: BagItem) { setBag(previous => previous.filter(current => current.productId !== item.productId || current.colourId !== item.colourId)); }
  function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bag.length) return;
    setReceipt({ id: "PREVIEW-" + Date.now().toString(36).toUpperCase(), total: orderTotal, count });
    setBag([]); setPanel("receipt");
  }

  return <div className="refill-shop">
    <div className="store-top"><p>Trust your tap / Shop</p><button className="store-bag-button" onClick={openBag} aria-label={`Open shopping bag, ${count} items`}><AppIcon name="shop"/> Your bag <span>{count}</span></button></div>
    <section className="store-hero" aria-labelledby="store-title"><div className="store-hero-copy"><p className="store-eyebrow">A LITTLE REFILL GOES A LONG WAY</p><h1 id="store-title">Good habits.<br/>Great company.</h1><p>{intro}</p><a className="store-primary" href="#store-collection">Meet the collection <span aria-hidden="true">↗</span></a></div><div className="store-hero-products store-hero-render"><span className="store-hero-disc" aria-hidden="true"/><Image className="store-hero-exploded" src="/images/shop/bottle-exploded.webp" alt="Exploded view of the Dopper bottle, with its orange cap, white cup and blue body" width={956} height={1700} sizes="(max-width: 700px) 90vw, 48vw" preload/><span className="store-hero-sticker">just<br/>refill.</span></div></section>
    <p className="store-demo-note">Explore the collection and preview your order. Sales are not open yet.</p>
    {storageError && <p className="store-small" role="status">Your browser could not save everything. The shop still works in this open tab.</p>}
    <section id="store-collection" className="store-collection" aria-labelledby="store-collection-title"><div className="store-section-heading"><div><p className="store-eyebrow">FIND YOUR REFILL COMPANION</p><h2 id="store-collection-title">Made for your everyday.</h2></div><label className="store-search">Search the collection<input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Bottle, self-test, infuser…"/></label></div><div className="store-filters"><div className="store-categories" aria-label="Product categories">{categories.map(item => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>{products.some(product => price(product, products) !== null) && <label>Sort by<select value={sort} onChange={event => setSort(event.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label>}</div><p className="store-product-count" aria-live="polite">{visible.length} {visible.length === 1 ? "product" : "products"}</p><div className="store-grid">{visible.map(product => <ProductCard key={product.id} product={product} products={products} onOpen={openProduct} onAdd={add}/>)}</div>{!visible.length && <div className="store-empty"><h3>No companions found.</h3><p>Try a different search or browse the whole collection.</p><button className="store-primary" onClick={() => { setSearch(""); setCategory("All"); }}>Show all products</button></div>}</section>
    <section className="store-campaign" data-header-tone="light"><div><p className="store-eyebrow">THE COMBO PACKAGE</p><h2>Your refill routine.<br/>In one kit.</h2><p>A bottle, Water Drops and a self-test. Discover all three together in The Combo Package.</p><button className="store-primary store-light" onClick={() => { const kit = products.find(product => product.soort === "complete")!; openProduct(kit.id, kit.kleuren[0].id); }}>Explore the complete kit ↗</button></div><div className="store-campaign-art"><ProductVisual product={products.find(product => product.soort === "complete") ?? products[0]} colour="#edf2fd"/></div></section>
    <section className="store-community"><div><p className="store-eyebrow">YOUR FIRST IMPRESSIONS</p><h2>What do you think?</h2><p>{reviews.length ? `${reviews.length} review${reviews.length === 1 ? "" : "s"} saved on this device.` : "Be the first to share your thoughts on our collection."}</p><button className="store-text-button" onClick={() => openProduct(products[0].id, products[0].kleuren[0].id, "reviews")}>Write a review ↗</button></div><div className="store-review-cards">{reviews.slice(-3).reverse().map(review => <article key={review.id}><p className="store-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p><p>{review.text}</p><strong>{review.name}</strong><span>{products.find(product => product.id === review.productId)?.titel} · local review</span></article>)}{!reviews.length && <div className="store-review-invite"><span className="store-stars" aria-hidden="true">☆☆☆☆☆</span><h3>Your opinion belongs here.</h3><p>Open a product, try the options and leave your first impression. Reviews are saved on your device.</p></div>}</div></section>
    <section className="store-faq"><h2>A few things to know.</h2><details><summary>Can I really buy these products?</summary><p>Explore the collection and build your bag. Sales are not open yet, so checkout does not charge you or arrange a delivery.</p></details><details><summary>Are these the final product specifications?</summary><p>The listed prices apply to this collection. Final product specifications will be confirmed before sales open.</p></details><details><summary>Will my bag still be here later?</summary><p>Yes, on this browser when local storage is available. You can change quantities or remove items whenever you like.</p></details></section>
    {toast && !selection && !panel && <div className="store-toast" role="status"><span>{toast}</span><button onClick={openBag}>View bag →</button></div>}

    <dialog ref={productDialog} className="store-dialog store-product-dialog" aria-labelledby="store-detail-title" onClose={() => setSelection(null)}>
      {selectedProduct && selectedColour && selection && <><button className="store-close" aria-label="Close product" onClick={() => productDialog.current?.close()}>×</button><div className="store-detail"><div><div className="store-detail-art"><ProductVisual product={selectedProduct} colour={selectedColour.hex} detail={selection.detail}/><span>Product image</span></div><div className="store-gallery-options"><button aria-pressed={!selection.detail} onClick={() => setSelection({ ...selection, detail: false })}>Full view</button><button aria-pressed={selection.detail} onClick={() => setSelection({ ...selection, detail: true })}>Close-up</button></div></div><div className="store-detail-copy"><p className="store-eyebrow">{selectedProduct.categorie} · {selectedProduct.inhoud}</p><h2 id="store-detail-title">{selectedProduct.titel}</h2><p className="store-detail-price">{money(price(selectedProduct, products))}</p><p>{selectedProduct.tekst}</p>{selectedProduct.bundel && <BundleContents product={selectedProduct} products={products}/> }<p className="store-colour-name">Variant: <strong>{selectedColour.naam}</strong></p><Colours colours={selectedProduct.kleuren} selected={selection.colourId} onSelect={colourId => setSelection({ ...selection, colourId })}/><div className="store-purchase"><Quantity value={selection.quantity} onChange={quantity => setSelection({ ...selection, quantity })}/><button className="store-primary" onClick={() => add(selectedProduct.id, selectedColour.id, selection.quantity)}>Add to bag · {money(lineTotal(selectedProduct, selection.quantity, products))}</button></div><button className="store-text-button" onClick={openBag}>View your bag ({count}) →</button>{toast && <p className="store-inline-status" role="status">{toast}</p>}<p className="store-small">Explore the collection and preview your order. Sales are not open yet.</p><div className="store-tabs"><button aria-pressed={selection.tab === "details"} onClick={() => setSelection({ ...selection, tab: "details" })}>Details</button><button aria-pressed={selection.tab === "reviews"} onClick={() => setSelection({ ...selection, tab: "reviews" })}>Reviews ({reviews.filter(review => review.productId === selectedProduct.id).length})</button></div>{selection.tab === "details" && <ul className="store-specs">{selectedProduct.details.map(detail => <li key={detail}>{detail}</li>)}</ul>}</div></div>{selection.tab === "reviews" && <section className="store-product-reviews"><h3>First impressions of {selectedProduct.titel}</h3>{reviews.filter(review => review.productId === selectedProduct.id).map(review => <article className="store-product-review" key={review.id}><span className="store-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span><p>{review.text}</p><strong>{review.name}</strong><span> · {new Date(review.date).toLocaleDateString("en-GB")}</span><button className="store-text-button" onClick={() => setReviews(previous => previous.filter(item => item.id !== review.id))}>Remove this local review</button></article>)}<ReviewForm key={selectedProduct.id} product={selectedProduct} onReview={review => setReviews(previous => [...previous.slice(-99), review])}/></section>}<section className="store-related"><h3>You may also like.</h3><div>{products.filter(product => product.id !== selectedProduct.id).slice(0, 3).map(product => <button key={product.id} onClick={() => openProduct(product.id, product.kleuren[0].id)}><ProductVisual product={product} colour={product.kleuren[0].hex}/><strong>{product.titel}</strong><span>{money(price(product, products))}</span></button>)}</div></section></>}
    </dialog>

    <dialog ref={bagDialog} className="store-dialog store-bag-dialog" aria-labelledby="store-bag-title" onClose={() => setPanel(null)}><div className="store-bag-head"><div><p className="store-eyebrow">{panel === "receipt" ? "YOUR REFILL ROUTINE" : "YOUR LITTLE REFILL COLLECTION"}</p><h2 id="store-bag-title">{panel === "bag" ? `Your bag (${count})` : panel === "checkout" ? "Checkout" : "Your selection."}</h2></div><button className="store-close" aria-label="Close shopping bag" onClick={() => bagDialog.current?.close()}>×</button></div>
      {panel === "bag" && <>{!bag.length ? <div className="store-empty"><AppIcon name="shop"/><h3>A little empty for now.</h3><p>Find a companion for your next refill.</p><button className="store-primary" onClick={() => bagDialog.current?.close()}>Explore the collection</button></div> : <><div className="store-bag-items">{bag.map(item => { const product = products.find(product => product.id === item.productId)!; const colour = product.kleuren.find(colour => colour.id === item.colourId)!; return <article key={item.productId + "/" + item.colourId} className="store-bag-item"><div className="store-bag-art"><ProductVisual product={product} colour={colour.hex}/></div><div><h3>{product.titel}</h3><p>{colour.naam} · {product.inhoud}</p>{product.bundel && <BundleContents product={product} products={products} compact/>}<strong>{money(lineTotal(product, item.quantity, products))}</strong><Quantity value={item.quantity} onChange={quantity => updateQuantity(item, quantity)} label={"Quantity for " + product.titel}/><button className="store-text-button" onClick={() => remove(item)} aria-label={"Remove " + product.titel + " in " + colour.naam}>Remove</button></div></article>; })}</div><div className="store-bag-total"><span>Subtotal</span><strong>{money(total)}</strong></div><p className="store-small">Explore the collection and preview your order. Sales are not open yet. Review your selection in the next step.</p><button className="store-primary store-wide" onClick={() => setPanel("checkout")}>Continue to checkout →</button><button className="store-text-button" onClick={() => bagDialog.current?.close()}>Keep exploring</button></>}</>}
      {panel === "checkout" && <form className="store-checkout" onSubmit={placeOrder}><button type="button" className="store-text-button" onClick={() => setPanel("bag")}>← Back to your bag</button><p>Sales are not open yet. Preview your order here; no payment is taken and no delivery is arranged.</p><label>Recipient<input name="recipient" placeholder="e.g. Alex Example" maxLength={60} required autoComplete="off"/></label><fieldset><legend>Collection or delivery</legend><label><input type="radio" name="delivery" value="pickup" checked={delivery === "pickup"} onChange={() => setDelivery("pickup")}/> Collection</label><label><input type="radio" name="delivery" value="delivery" checked={delivery === "delivery"} onChange={() => setDelivery("delivery")}/> Delivery · {money(null)}</label></fieldset><div className="store-order-summary"><h3>Your selection</h3>{bag.map(item => <p key={item.productId + item.colourId}><span>{item.quantity} × {products.find(product => product.id === item.productId)!.titel}</span><strong>{money(lineTotal(products.find(product => product.id === item.productId)!, item.quantity, products))}</strong></p>)}<p><span>{delivery === "pickup" ? "Collection" : "Delivery"}</span><strong>{delivery === "pickup" ? "—" : money(shipping)}</strong></p><p className="store-bag-total"><span>Total</span><strong>{money(orderTotal)}</strong></p></div><button className="store-primary store-wide" type="submit" disabled={!bag.length}>Preview order · {money(orderTotal)}</button><p className="store-small">Your selection is shown here only and is not sent to a seller.</p></form>}
      {panel === "receipt" && receipt && <div className="store-receipt"><p className="store-receipt-drop" aria-hidden="true">✓</p><h3>Your refill routine<br/>looks good on you.</h3><p>You previewed an order for {receipt.count} {receipt.count === 1 ? "item" : "items"}, {receipt.total === null ? "with prices still to be announced" : "totalling " + money(receipt.total)}.</p><p className="store-receipt-id">{receipt.id}</p><p>No payment was taken and nothing will be sent. Your bag is ready for another round.</p><button className="store-primary" onClick={() => bagDialog.current?.close()}>Back to the collection</button></div>}
    </dialog>
  </div>;
}
