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
 assert.match(html,/Readings not available yet/);assert.equal((html.match(/No reading available/g)||[]).length,3);
 assert.doesNotMatch(html,/>0\.00<|Fixed example values|Your water is safe/);
});
test('zero readings remain visible with text and do not imply absence or safety',()=>{
 const html=render({readings:{free:0,total:0,combined:0}});
 assert.equal((html.match(/>0\.00</g)||[]).length,3);
 assert.match(html,/below the method’s detection limit/);assert.match(html,/It cannot tell you if your water is safe to drink/);
});

test('school-project presentation shows all three values without status badges',()=>{
 for(const experience of [{},{taste:1,smell:1},{taste:5,smell:5,impact:'avoid'}]){
  const html=render({variant:'presentation',experience});
  for(const value of ['0.31','0.41','0.10']) assert.ok(html.includes(`>${value}<`));
  assert.match(html,/Your free chlorine is 0\.31 mg\/L/);
  assert.match(html,/Above the reference/);
  assert.doesNotMatch(html,/example|simulat|Self-reported|These are the readings you saved|Readings not available yet|chlorine-result-status/i);
 }
});
test('supplied values are displayed without recomputing or rounding measurements',()=>{
 const readings={free:.1234567,total:.25,combined:.1265};const before=JSON.stringify(readings);
 const html=render({readings,experience:{taste:4,smell:3,impact:'avoid'}});
 assert.match(html,/>0\.1234567</);assert.match(html,/>0\.1265</);assert.match(html,/>Strong</);assert.match(html,/>Noticeable</);
 assert.equal(JSON.stringify(readings),before);assert.match(html,/Self-reported · unverified/);
});
test('incomplete or non-finite readings never render as NaN or Infinity',()=>{
 for(const readings of [{free:.05,total:.25},{free:NaN,total:.25,combined:.2},{free:Infinity,total:Infinity,combined:0}]){
  const html=render({readings});assert.match(html,/Readings not available yet/);assert.doesNotMatch(html,/NaN|Infinity/);
 }
});
test('older continuous experience scores are preserved without rounding to a category',()=>{
 const html=render({experience:{taste:2.35,smell:4.75}});
 assert.match(html,/Recorded intensity · 2\.35\/5/);assert.match(html,/Recorded intensity · 4\.75\/5/);
});

test('reference zones apply only to free chlorine and include the exact boundary',()=>{
 for(const [free,label] of [[0,'Within'],[.249,'Within'],[.25,'Within'],[.251,'Above']]){
  const html=render({readings:{free,total:free+.5,combined:.5}});
  assert.match(html,new RegExp(`${label} the reference`));
  assert.match(html,/FREE CHLORINE ONLY/);assert.doesNotMatch(html,/Your water is safe|Your water is unsafe/);
 }
});

test('results show the relationship, simple heading and no generated example values',()=>{
 const html=render({experience:{taste:4}});
 assert.match(html,/Total chlorine equals free chlorine and combined chlorine together/);
 assert.match(html,/Your tap water results/);
 assert.match(html,/Your test results vs Flemish standards/);
 assert.match(html,/Photo analysis is not connected yet/);
 assert.doesNotMatch(html,/Simulated results|chlorine-bubble-cue|A useful next step/);
 assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);
 assert.equal('createSimulatedChlorineReadings' in explanation,false);
});
