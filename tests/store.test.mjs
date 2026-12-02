import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync(new URL('../app/webshop/store-model.ts', import.meta.url), 'utf8');
const exports = {};
vm.runInNewContext(ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS}}).outputText, {exports});
const {normaliseBag, addToBag, bagTotal, normaliseReviews, price, lineTotal, money} = exports;
const products = JSON.parse(fs.readFileSync(new URL('../inhoud.json', import.meta.url), 'utf8')).webshop.producten;
test('cart keeps valid variants, merges quantities and rejects corrupt stored entries', () => {
  const bag = normaliseBag([{productId:'dopper-tap-bottle',colourId:'blue',quantity:2},{productId:'dopper-tap-bottle',colourId:'blue',quantity:3},{productId:'dopper-tap-bottle',colourId:'orange',quantity:1},{productId:'missing',colourId:'blue',quantity:1},{productId:'dopper-tap-bottle',colourId:'missing',quantity:1},{productId:'dopper-tap-bottle',colourId:'blue',quantity:-2},null], products);
  assert.equal(bag.length, 2);
  assert.equal(bag[0].quantity, 5);
  assert.equal(bag[1].quantity, 1);
  assert.equal(normaliseBag('bad data', products).length, 0);
  assert.equal(addToBag(bag,'dopper-tap-bottle','blue',100,products)[0].quantity,99);
});
test('unannounced prices stay unknown throughout the cart instead of becoming free', () => {
  const bag = addToBag(addToBag([], 'dopper-tap-bottle','blue',2,products),'self-test','blue',1,products);
  assert.equal(bagTotal(bag,products),null);
  assert.equal(money(bagTotal(bag,products)),'€XX,xx');
  for (const product of products) assert.equal(price(product,products),null);
  const partiallyPriced = products.map(product => ({...product,prijs:product.id === 'dopper-tap-bottle' ? 19.5 : null}));
  assert.equal(price(partiallyPriced.find(product => product.id === 'bottle-test-bundle'),partiallyPriced),null);
});
test('bundle discount applies to the self-test only and follows future standalone prices', () => {
  const priced = products.map(product => ({...product,prijs:({'dopper-tap-bottle':19.5,'self-test':12,infuser:8.5})[product.id] ?? null}));
  const bundle = priced.find(product => product.id === 'bottle-test-bundle');
  const complete = priced.find(product => product.id === 'complete-kit');
  assert.equal(price(bundle,priced),2550);
  assert.equal(lineTotal(bundle,2,priced),5100);
  assert.equal(price(complete,priced),4000);
  const bag = addToBag(addToBag([],bundle.id,'orange',2,priced),complete.id,'blue',1,priced);
  assert.equal(bagTotal(bag,priced),9100);
  const changed = priced.map(product => product.id === 'self-test' ? {...product,prijs:14} : product);
  assert.equal(price(bundle,changed),2650);
});
test('reviews only accept existing products, real rating ranges and bounded content', () => {
  const review = {id:'sample',productId:'dopper-tap-bottle',name:'Alex',rating:5,text:'Love the colour.',date:'2026-12-02T12:00:00Z'};
  assert.equal(normaliseReviews([review,{...review,rating:6},{...review,text:'x'.repeat(501)},{...review,productId:'missing'}],products).length,1);
});
