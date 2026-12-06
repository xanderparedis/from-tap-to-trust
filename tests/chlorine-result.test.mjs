import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const require=createRequire(import.meta.url);
function load(file,mocks={}){
 const exports={};
 vm.runInNewContext(ts.transpileModule(readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require(name){if(name in mocks)return mocks[name];if(name.endsWith('.css'))return {};return require(name);}});
 return exports;
}
const explanation=load('../app/_data/chlorine-explanation.ts');
const {ChlorineResult}=load('../app/_components/chlorine-result.tsx',{
 '../_data/chlorine-explanation':explanation,
 '../_data/sources':load('../app/_data/sources.ts'),
 'next/link':{default:({children,...props})=>React.createElement('a',props,children)},
});
const render=props=>renderToStaticMarkup(React.createElement(ChlorineResult,props));

test('missing readings stay pending and never become zero or simulated measurements',()=>{
 const html=render({});
 assert.match(html,/Awaiting analysis/);assert.equal((html.match(/No reading available/g)||[]).length,3);
 assert.doesNotMatch(html,/>0\.00<|Fixed example values|safe to drink/);
});
test('zero readings remain visible with text and do not imply absence or safety',()=>{
 const html=render({readings:{free:0,total:0,combined:0}});
 assert.equal((html.match(/>0\.00</g)||[]).length,3);
 assert.match(html,/below the method’s detection limit/);assert.match(html,/not an overall drinking-water safety assessment/);
});
test('supplied values are displayed without recomputing or rounding measurements',()=>{
 const readings={free:.1234567,total:.25,combined:.1265};const before=JSON.stringify(readings);
 const html=render({readings,experience:{taste:4,smell:3,impact:'avoid'}});
 assert.match(html,/>0\.1234567</);assert.match(html,/>0\.1265</);assert.match(html,/Strong · 4\/5/);assert.match(html,/Noticeable · 3\/5/);
 assert.equal(JSON.stringify(readings),before);assert.match(html,/Self-reported · unverified/);
});
test('simulated numbers are clearly labelled and separate from personal experience',()=>{
 const html=render({mode:'simulated',readings:explanation.simulatedChlorineReadings,experience:{taste:4}});
 assert.match(html,/Simulated results/);assert.match(html,/not measurements of your water/);assert.match(html,/shown separately from the simulated readings/);
 assert.match(html,/Combined chlorine · striped/);assert.match(html,/FREE CHLORINE ONLY/);
});
test('incomplete or non-finite readings never render as NaN or Infinity',()=>{
 for(const readings of [{free:.05,total:.25},{free:NaN,total:.25,combined:.2},{free:Infinity,total:Infinity,combined:0}]){
  const html=render({readings});assert.match(html,/Awaiting analysis/);assert.doesNotMatch(html,/NaN|Infinity/);
 }
});
test('older continuous experience scores are preserved without rounding to a category',()=>{
 const html=render({experience:{taste:2.35,smell:4.75}});
 assert.match(html,/Recorded intensity · 2\.35\/5/);assert.match(html,/Recorded intensity · 4\.75\/5/);
});

test('reference zones apply only to free chlorine and include the exact boundary',()=>{
 for(const [free,label] of [[0,'Within'],[.249,'Within'],[.25,'Within'],[.251,'Above']]){
  const html=render({readings:{free,total:free+.5,combined:.5}});
  assert.match(html,new RegExp(`${label} the reference zone`));
  assert.match(html,/FREE CHLORINE ONLY/);assert.doesNotMatch(html,/safe to drink|unsafe water/);
 }
});

test('random examples have consistent totals and never change real readings',()=>{
 for(let i=0;i<100;i++){
  const values=explanation.createSimulatedChlorineReadings();
  assert.ok(values.free>=.01&&values.free<=.35);
  assert.ok(values.combined>=.01&&values.combined<=.15);
  assert.equal(values.total,Number((values.free+values.combined).toFixed(2)));
 }
 const html=render({mode:'simulated',readings:explanation.simulatedChlorineReadings});
 assert.doesNotMatch(html,/Choose result view|My test/);
 assert.match(html,/IN EVERYDAY WORDS/);
});
