/* Public-source snapshot, refreshed explicitly; no external request during a visitor's search. */
import fs from 'node:fs';
import path from 'node:path';
const cache = path.join('tmp', 'water-sources');
fs.mkdirSync(cache, { recursive: true });
const cached = process.argv.includes('--cached');
const normal = s => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]/g, '');
const title = s => s.toLowerCase().replace(/(^|[\s\-/('])\p{L}/gu, x => x.toUpperCase());
async function download(file, url, json = false) {
  const target = path.join(cache, file);
  if (!cached || !fs.existsSync(target)) {
    const response = await fetch(url);
    if (!response.ok) throw Error(`${url}: ${response.status}`);
    fs.writeFileSync(target, await response.text());
  }
  const value = fs.readFileSync(target, 'utf8');
  return json ? JSON.parse(value) : value;
}
async function main() {
  const fl = (await download('fl-cities.json', 'https://www.aquaflanders.be/cities.json', true)).data;
  const waHtml = await download('wa-map.html', 'https://www.aquawal.be/servlet/Repository/18194.htm?ID=18194');
  const wa = JSON.parse(waHtml.match(/var records = (\[.*?\]);/s)[1]);
  const topology = await download('belgium.json', 'https://raw.githubusercontent.com/bmesuere/belgium-topojson/master/belgium.json', true);
  const postal = await download('postcodes.json', 'https://www.odwb.be/api/explore/v2.1/catalog/datasets/postal-codes-belgium/exports/json', true);
  const postalCsv = await download('postal-names.csv', 'https://raw.githubusercontent.com/rubenv/belgium-zipcodes/master/data/zipcodes.csv');
  const providerCache = path.join(cache, 'fl-providers.json');
  const flProviders = fs.existsSync(providerCache) ? JSON.parse(fs.readFileSync(providerCache)) : {};
  let cursor = 0;
  async function worker() {
    while (cursor < fl.length) {
      const city = fl[cursor++];
      if (cached && flProviders[city.url]) continue;
      const response = await fetch(city.url);
      if (!response.ok) throw Error(`${city.url}: ${response.status}`);
      const table = (await response.text()).match(/<span>Drinkwater<\/span>[\s\S]*?<\/table>/)?.[0];
      const providers = [...(table ?? '').matchAll(/<div class="stacked-table__company-title">([^<]+)<\/div>/g)].map(m => m[1]);
      if (!providers.length) throw Error(`Missing drinking water provider: ${city.url}`);
      flProviders[city.url] = providers;
      fs.writeFileSync(providerCache, JSON.stringify(flProviders));
    }
  }
  await Promise.all(Array.from({ length: 5 }, worker));
  const providers = {};
  const known = {
    'De Watergroep': ['watergroep', 'https://www.dewatergroep.be'],
    'Water-Link': ['water-link', 'https://water-link.be'],
    farys: ['farys', 'https://www.farys.be'], Pidpa: ['pidpa', 'https://www.pidpa.be'],
    Aquaduin: ['aquaduin', 'https://www.aquaduin.be'],
    'AGSO Knokke-Heist': ['agso', 'https://www.agsoknokke-heist.be'],
    'Brabant Water': ['brabant-water', 'https://www.brabantwater.nl'],
    VIVAQUA: ['vivaqua', 'https://www.vivaqua.be'],
  };
  function provider(name, website) {
    const [id, url] = known[name] ?? [normal(name), website?.startsWith('http') ? website : `https://${website}`];
    providers[id] = { name: name === 'Water-Link' ? 'Water-link' : name === 'farys' ? 'Farys' : name, url };
    return id;
  }
  const municipalities = topology.objects.municipalities.geometries;
  const equivalent = { amel: 'ambleve', bullingen: 'bullange', kelmis: 'lacalamine', sanktvith: 'saintvith' };
  const formerMunicipalities = { bilzen: 'Bilzen-Hoeselt', hoeselt: 'Bilzen-Hoeselt', meeuwengruitrode: 'Oudsbergen', opglabbeek: 'Oudsbergen', ruiselede: 'Wingene', meulebeke: 'Tielt', beveren: 'Beveren-Kruibeke-Zwijndrecht', beverenwaas: 'Beveren-Kruibeke-Zwijndrecht', kruibeke: 'Beveren-Kruibeke-Zwijndrecht', zwijndrecht: 'Beveren-Kruibeke-Zwijndrecht', kortessem: 'Hasselt', borgloon: 'Tongeren-Borgloon', galmaarden: 'Pajottegem', gooik: 'Pajottegem', herne: 'Pajottegem', ham: 'Tessenderlo-Ham', borsbeek: 'Antwerpen', nevele: 'Deinze', zingem: 'Kruisem', kruishoutem: 'Kruisem', waarschoot: 'Lievegem', zomergem: 'Lievegem', lovendegem: 'Lievegem', knesselare: 'Aalter', neerpelt: 'Pelt', overpelt: 'Pelt', wachtebeke: 'Lochristi', moerbeke: 'Lokeren', merelbeke: 'Merelbeke-Melle', melle: 'Merelbeke-Melle', depinte: 'Nazareth-De Pinte', nazareth: 'Nazareth-De Pinte', bertogne: 'Bastogne' };
  const municipalityFor = name => {
    const key = normal(formerMunicipalities[normal(name)] ?? name);
    return municipalities.find(g => [g.properties.name_nl, g.properties.name_fr].some(n => normal(n) === key || equivalent[normal(n)] === key));
  };
  const places = [];
  function add(row) {
    const previous = places.find(p => p.postcode === row.postcode && normal(p.name) === normal(row.name));
    if (previous) {
      previous.providers = [...new Set([...previous.providers, ...row.providers])];
      if (!previous.nis && row.nis) { previous.nis = row.nis; previous.municipality = row.municipality; }
      return previous;
    }
    places.push(row); return row;
  }
  for (const city of fl) {
    // The federation index has two spelling mistakes and one mistyped postcode;
    // retain its supplier/source, but use the bpost locality and postcode.
    if (city.zip === '8909' && normal(city.title) === 'vlamertinge') city.zip = '8908';
    const parent = city.zip === '3831' ? 'Tongeren-Borgloon' : city.zip === '3660' ? 'Oudsbergen' : city.title.match(/\(([^)]+)\)/)?.[1];
    const municipality = municipalityFor(parent ?? city.title);
    add({ postcode: city.zip, name: city.zip === '3831' ? 'Herten' : city.zip === '3660' ? 'Opglabbeek' : title(city.title.replace(/\s*\([^)]+\)/g, '')), municipality: municipality?.properties.name_nl ?? title(parent ?? city.title), nis: municipality?.properties.nis ?? '', region: 'flanders', providers: flProviders[city.url].map(n => provider(n)), source: city.url });
  }
  const waSource = 'https://www.aquawal.be/fr/contacter-mon-distributeur-d-eau.html?IDC=503';
  for (const row of wa) {
    const municipality = municipalityFor(row.commune_name);
    add({ postcode: row.code_postal, name: row.localite, municipality: municipality?.properties.name_fr ?? title(row.commune_name), nis: municipality?.properties.nis ?? '', region: 'wallonia', providers: [provider(row.distributeur, row.site_internet)], source: waSource });
  }
  // Join postal names to verified postcode results, preserving every provider in split areas.
  // The missing pre-merger postcodes below belong to five municipalities whose provider
  // is independently present in the AquaFlanders snapshot; no numeric postcode ranges.
  const mergedPostcodes = { '1540': '1755', '1541': '1755', '1570': '1755', '3501': '3500', '3510': '3500', '3511': '3500', '3512': '3500', '3720': '3500', '3721': '3500', '3722': '3500', '3723': '3500', '3724': '3500', '3840': '3700', '3945': '3980', '9180': '9160' };
  for (const row of postal.filter(p => p.region_code === '01000' && !p.special_code)) {
    const municipality = municipalityFor(row.municipality_name_dutch ?? row.municipality_name_french);
    add({ postcode: String(row.post_code), name: row.sub_municipality_name_dutch ?? row.sub_municipality_name_french, municipality: municipality?.properties.name_nl ?? row.municipality_name_dutch, nis: municipality?.properties.nis ?? String(row.municipality_code), region: 'brussels', providers: [provider('VIVAQUA')], source: 'https://www.vivaqua.be/fr/qualite-de-leau/' });
  }
  for (const row of postalCsv.trim().split(/\r?\n/).slice(1)) {
    const [postcode, name, province] = row.split(';');
    if (!province?.trim()) continue; // Exclude institutional / sorting-office postal codes.
    const matches = places.filter(p => p.postcode === (mergedPostcodes[postcode] ?? postcode));
    if (!matches.length) throw Error(`No verified supplier for ${postcode} ${name}`);
    const geo = postal.find(p => String(p.post_code) === postcode);
    const municipality = geo && (municipalityFor(geo.municipality_name_dutch ?? geo.municipality_name_french) ?? municipalities.find(g => g.properties.nis === String(geo.municipality_code)));
    const exact = matches.find(p => normal(p.name) === normal(name));
    add({ ...matches[0], postcode, name: title(name), ...(municipality ? { nis: municipality.properties.nis, municipality: municipality.properties.name_nl } : {}), providers: exact?.providers ?? [...new Set(matches.flatMap(p => p.providers))] });
  }
  const extraMunicipalities = { Glabbeek: '3380', Kruisem: '9770', Hoogstraten: '2322', Zaventem: '1931' };
  for (const [name, postcode] of Object.entries(extraMunicipalities)) {
    const g = municipalityFor(name); for (const p of places.filter(p => p.postcode === postcode)) { p.nis = g.properties.nis; p.municipality = name; }
  }
  for (const p of places.filter(p => !p.nis)) {
    const peers = places.filter(r => r.postcode === p.postcode && r.nis);
    if (peers.length && peers.every(r => r.nis === peers[0].nis)) { p.nis = peers[0].nis; p.municipality = peers[0].municipality; }
  }
  // Add both national-language municipality names as aliases, including Luik/Liège.
  for (const p of places) {
    const g = municipalities.find(g => g.properties.nis === p.nis);
    p.aliases = [...new Set([...(p.name.includes('/') ? p.name.split('/') : []), ...(g ? [g.properties.name_nl, g.properties.name_fr] : [])])].filter(n => n !== p.name);
  }
  places.sort((a, b) => a.postcode.localeCompare(b.postcode) || a.name.localeCompare(b.name));
  // Preproject shared arcs to a small SVG; municipality overview, not street-level boundaries.
  function simplify(points, tolerance = .45) {
    if (points.length <= 2) return points;
    const [a, b] = [points[0], points.at(-1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], length = dx * dx + dy * dy;
    let furthest = 0, distance = tolerance * tolerance;
    points.slice(1, -1).forEach((p, index) => {
      const t = length ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length)) : 0;
      const d = (p[0] - a[0] - t * dx) ** 2 + (p[1] - a[1] - t * dy) ** 2;
      if (d > distance) { distance = d; furthest = index + 1; }
    });
    return furthest ? [...simplify(points.slice(0, furthest + 1), tolerance).slice(0, -1), ...simplify(points.slice(furthest), tolerance)] : [a, b];
  }
  const arcs = topology.arcs.map(arc => {
    let x = 0, y = 0;
    return simplify(arc.map(([dx, dy]) => {
      x += dx; y += dy;
      const lon = x * topology.transform.scale[0] + topology.transform.translate[0];
      const lat = y * topology.transform.scale[1] + topology.transform.translate[1];
      return [+(20 + (lon - 2.54) * 145).toFixed(1), +(20 + (51.51 - lat) * 230).toFixed(1)];
    }));
  });
  const ringPath = ring => {
    const points = ring.flatMap(i => i < 0 ? [...arcs[~i]].reverse() : arcs[i]);
    return 'M' + points.map(p => p.join(',')).join('L') + 'Z';
  };
  const map = municipalities.map(g => {
    const p = g.properties;
    const names = [p.name_nl, p.name_fr].map(normal);
    const region = { '02000': 'flanders', '03000': 'wallonia', '04000': 'brussels' }[p.reg_nis];
    const local = places.filter(r => r.region === region && (r.nis === p.nis || names.includes(normal(r.municipality))));
    const ids = [...new Set(local.flatMap(p => p.providers))];
    if (!local.length) throw Error(`No coverage for municipality ${p.name_nl}`);
    const queryPlace = local.find(r => names.includes(normal(r.name))) ?? local[0];
    return { nis: p.nis, name: p.name_nl, query: `${queryPlace.postcode} ${queryPlace.name}`, providers: ids, region: local[0].region, d: (g.type === 'Polygon' ? g.arcs : g.arcs.flat()).map(ringPath).join('') };
  });
  fs.writeFileSync('app/_data/belgium-water-map.json', JSON.stringify(map));
  fs.writeFileSync('app/_data/belgium-water.json', JSON.stringify({ checked: new Date().toISOString().slice(0, 10), providers, places }));
  console.log(`${places.length} searchable localities, ${new Set(places.map(p => p.postcode)).size} postcodes, ${Object.keys(providers).length} providers, ${map.length} municipalities`);
}
main().catch(e => { console.error(e); process.exitCode = 1; });
