import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const directory = JSON.parse(fs.readFileSync('app/_data/belgium-water.json', 'utf8'));
const exports = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('app/mijn-water/water-companies.ts', 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true}}).outputText, {exports, require: () => directory});
const {findWaterCompany: find, findWaterPlaces, suggestWaterPlaces} = exports;

test('finds suppliers in all regions by postcode, locality, accents and translated names', () => {
  for (const [input, supplier] of [
    ['2000', 'water-link'], ['2140', 'water-link'], ['Antwerp', 'water-link'], ['Linkeroever', 'water-link'],
    ['2930', 'pidpa'], ['Gent', 'farys'], ['GHENT', 'farys'], ['Brugge', 'farys'],
    ['Leuven', 'watergroep'], ['3500', 'watergroep'], ['9180', 'watergroep'], ['1570', 'watergroep'],
    ['Bertem', 'watergroep'], ['Herten', 'watergroep'],
    ['Vlamertinge', 'watergroep'], ['Minderhout', 'pidpa'],
    ['Koksijde', 'aquaduin'], ['Knokke-Heist', 'agso'], ['1000 Brussel', 'vivaqua'], ['Brussels', 'vivaqua'], ['Bruxelles', 'vivaqua'],
    ['Ixelles', 'vivaqua'], ['Etterbeek', 'vivaqua'], ['Liège', 'cile'], ['LIEGE', 'cile'], ['Luik', 'cile'],
    ['Namur', 'swde'], ['Namen', 'swde'], ['Arlon', 'swde'], ['Eupen', 'swde'], ['Wavre', 'inbw'],
    ['WATERLOO', 'inbw'], ['Chimay', 'regiedeseauxdechimay'], ['B-9000', 'farys'], ['9000 Gent', 'farys'], ['Gent 9000', 'farys'],
  ]) assert.ok(find(input)?.providers.includes(supplier), input + ': ' + JSON.stringify(findWaterPlaces(input)));
});
test('does not silently choose between different places or suppliers', () => {
  assert.equal(find('Aalst'), undefined);
  assert.ok(findWaterPlaces('Aalst').some(p=>p.postcode==='9300'));
  assert.ok(findWaterPlaces('Aalst').some(p=>p.postcode==='3800'));
  assert.ok(find('Baarle-Hertog').providers.includes('brabant-water'));
  assert.ok(find('Baarle-Hertog').providers.includes('pidpa'));
  assert.ok(find('Middelkerke').providers.length > 1);
  assert.ok(findWaterPlaces('1000').every(p=>p.providers.includes('vivaqua')));
  assert.ok(suggestWaterPlaces('90').some(p=>p.postcode==='9000'));
  for (const input of ['', ' ', '9999', '0000', '10000', 'Paris', '9000 Paris', '123456']) assert.equal(find(input), undefined, input);
});
test('autocomplete gives actual places and combined postcode queries respect the name', () => {
  assert.ok(suggestWaterPlaces('Brux').some(p=>p.providers.includes('vivaqua')));
  assert.ok(suggestWaterPlaces('lie').some(p=>p.name==='Liège'));
  assert.ok(suggestWaterPlaces('Gent').length <= 8);
  assert.equal(find('9000 Gent').name, 'Gent');
  assert.equal(find('9000 Antwerpen'), undefined);
});
test('every residential postcode and municipality has a supplier, with valid source links', () => {
  const map = JSON.parse(fs.readFileSync('app/_data/belgium-water-map.json', 'utf8'));
  assert.equal(map.length, 565);
  assert.equal(new Set(map.map(p=>p.nis)).size, 565);
  assert.equal(new Set(directory.places.map(p=>p.postcode + p.name)).size, directory.places.length);
  assert.deepEqual(map.find(p=>p.name==='Vorst').providers, ['vivaqua']);
  assert.deepEqual(map.find(p=>p.name==='Halle').providers, ['watergroep']);
  assert.deepEqual(map.find(p=>p.name==='Sint-Niklaas').providers, ['watergroep']);
  assert.deepEqual(map.find(p=>p.name==='Aalst').providers, ['farys']);
  for (const area of map) {
    assert.ok(area.providers.length, area.name);
    assert.ok(findWaterPlaces(area.query).length, area.name);
    assert.ok(find(area.query), area.name + ' must resolve directly from a map click');
    assert.ok(area.d.startsWith('M'), area.name);
  }
  for (const p of directory.places) {
    assert.match(p.postcode, /^\d{4}$/);
    assert.ok(findWaterPlaces(`${p.postcode} ${p.name}`).some(r=>r.name===p.name), p.name);
    assert.ok(p.providers.length, p.name);
    assert.equal(new URL(p.source).protocol, 'https:');
    for (const id of p.providers) assert.ok(new URL(directory.providers[id].url).hostname.includes('.'), id);
  }
});
