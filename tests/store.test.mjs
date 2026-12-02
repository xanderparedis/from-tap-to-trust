import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync(new URL('../app/webshop/store-model.ts', import.meta.url), 'utf8');
const exports = {};
vm.runInNewContext(ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS}}).outputText, {exports});
const {normaliseBag, addToBag, bagTotal, normaliseReviews} = exports;
const products = JSON.parse(fs.readFileSync(new URL('../inhoud.json', import.meta.url), 'utf8')).webshop.producten;
test('cart keeps valid variants, merges quantities and rejects corrupt stored entries', () => {
  const bag = normaliseBag([{productId:'drinkfles',colourId:'blue',quantity:2},{productId:'drinkfles',colourId:'blue',quantity:3},{productId:'drinkfles',colourId:'orange',quantity:1},{productId:'missing',colourId:'blue',quantity:1},{productId:'drinkfles',colourId:'missing',quantity:1},{productId:'drinkfles',colourId:'blue',quantity:-2},null], products);
  assert.equal(bag.length, 2);
  assert.equal(bag[0].quantity, 5);
  assert.equal(bag[1].quantity, 1);
  assert.equal(normaliseBag('bad data', products).length, 0);
  assert.equal(addToBag(bag,'drinkfles','blue',100,products)[0].quantity,99);
});
test('cart totals use integer cents and distinguish colour variants', () => {
  const bag = addToBag(addToBag([], 'drinkfles','blue',2,products),'refill-cup','orange',1,products);
  assert.equal(bagTotal(bag,products),5350);
});
test('reviews only accept existing products, real rating ranges and bounded content', () => {
  const review = {id:'sample',productId:'drinkfles',name:'Alex',rating:5,text:'Love the colour concept.',date:'2026-12-02T12:00:00Z'};
  assert.equal(normaliseReviews([review,{...review,rating:6},{...review,text:'x'.repeat(501)},{...review,productId:'missing'}],products).length,1);
});
