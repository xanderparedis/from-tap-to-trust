import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync(new URL('../app/webshop/store-model.ts', import.meta.url), 'utf8');
const exports = {};
vm.runInNewContext(ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS}}).outputText, {exports});
const {normaliseBag, addToBag, bagTotal, normaliseReviews, price, lineTotal} = exports;
const products = JSON.parse(fs.readFileSync(new URL('../inhoud.json', import.meta.url), 'utf8')).webshop.producten;
test('cart keeps valid variants, merges quantities and rejects corrupt stored entries', () => {
  const bag = normaliseBag([{productId:'dopper-tap-bottle',colourId:'blue',quantity:2},{productId:'dopper-tap-bottle',colourId:'blue',quantity:3},{productId:'bottle-cap',colourId:'orange',quantity:1},{productId:'missing',colourId:'blue',quantity:1},{productId:'dopper-tap-bottle',colourId:'missing',quantity:1},{productId:'dopper-tap-bottle',colourId:'blue',quantity:-2},null], products);
  assert.equal(bag.length, 2);
  assert.equal(bag[0].quantity, 5);
  assert.equal(bag[1].quantity, 1);
  assert.equal(normaliseBag('bad data', products).length, 0);
  assert.equal(addToBag(bag,'dopper-tap-bottle','blue',100,products)[0].quantity,99);
});
test('catalogue prices and fixed combo price flow through quantities and cart totals', () => {
  const expected = {'dopper-tap-bottle':3000,'bottle-cap':850,'water-drops':950,'self-test':1000,'complete-kit':5000};
  for(const product of products) assert.equal(price(product,products),expected[product.id]);
  const combo=products.find(product=>product.id==='complete-kit');
  assert.equal(lineTotal(combo,2,products),10000);
  const bag=addToBag(addToBag([],combo.id,'blue',2,products),'water-drops','original',1,products);
  assert.equal(bagTotal(bag,products),10950);
  const changed=products.map(product=>product.id==='self-test'?{...product,prijs:15}:product);
  assert.equal(price(combo,changed),5000);
  assert.equal(products.some(product=>product.id==='infuser'),false);
});

test('unknown prices stay unknown and calculated bundles still support component discounts', () => {
  const unknown=products.map(product=>({...product,prijs:null}));
  assert.equal(bagTotal(addToBag([],'dopper-tap-bottle','blue',2,unknown),unknown),null);
  const bundle={...products.find(product=>product.id==='complete-kit'),prijs:null,bundel:[{productId:'dopper-tap-bottle',aantal:1,kortingPercentage:0},{productId:'self-test',aantal:1,kortingPercentage:50}]};
  assert.equal(price(bundle,products),3500);
  assert.equal(price(bundle,unknown),null);
});

test('reviews only accept existing products, real rating ranges and bounded content', () => {
  const review = {id:'sample',productId:'dopper-tap-bottle',name:'Alex',rating:5,text:'Love the colour.',date:'2026-12-02T12:00:00Z'};
  assert.equal(normaliseReviews([review,{...review,rating:6},{...review,text:'x'.repeat(501)},{...review,productId:'missing'}],products).length,1);
});
