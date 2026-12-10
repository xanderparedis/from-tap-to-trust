import directory from "../_data/belgium-water.json";

export type WaterPlace = (typeof directory.places)[number];
export type WaterProvider = { name: string; url: string };
export const waterProviders: Record<string, WaterProvider> = directory.providers;
export const coverageChecked = directory.checked;
export const regionNames: Record<string, string> = { flanders: "Flanders", brussels: "Brussels", wallonia: "Wallonia" };

export function normalizePlace(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/[^a-z0-9]/g, "");
}
const aliases: Record<string, string> = {
  antwerp: "antwerpen", brussels: "brussel", ghent: "gent", bruges: "brugge", louvain: "leuven",
  namen: "namur", doornik: "tournai", luik: "liege", bergen: "mons", aarle: "arlon", aarlon: "arlon",
  linkeroever: "2050", berendrecht: "2040", lillo: "2040", berendrechtzandvlietlillo: "2040",
  sintandries: "2000", hetzuid: "2000", heteilandje: "2000", dam: "2060",
};
const index = directory.places.map(place => ({ place, name: normalizePlace(place.name), municipality: normalizePlace(place.municipality), aliases: place.aliases.map(normalizePlace) }));
function rankedPlaces(input: string) {
  const raw = input.trim().replace(/^b[\s-]*(?=\d{4}\b)/i, "");
  const postcode = raw.match(/\b\d{4}\b/)?.[0];
  const text = normalizePlace(postcode ? raw.replace(postcode, "") : raw);
  const query = index.some(item => item.name === text) ? text : aliases[text] ?? text;
  const zip = postcode ?? (/^\d{4}$/.test(query) ? query : undefined);
  const name = zip === query ? "" : query;
  if (!zip && /^\d{2,3}$/.test(name)) return index.filter(item => item.place.postcode.startsWith(name)).map(item => ({ place: item.place, score: 2 }));
  if (!zip && name.length < 2) return [];
  return index.flatMap(item => {
    if (zip && item.place.postcode !== zip) return [];
    let score = 99;
    if (!name) score = item.name === item.municipality ? 0 : 1;
    else if (item.name === name) score = 0;
    else if (item.aliases.includes(name) || item.municipality === name) score = 1;
    else if (item.name.startsWith(name)) score = 2;
    else if (item.aliases.some(a => a.startsWith(name))) score = 3;
    else if (item.name.includes(name)) score = 4;
    return score < 99 ? [{ place: item.place, score }] : [];
  }).sort((a, b) => a.score - b.score || a.place.postcode.localeCompare(b.place.postcode) || a.place.name.localeCompare(b.place.name));
}
export function suggestWaterPlaces(input: string, limit = 8): WaterPlace[] {
  return rankedPlaces(input).slice(0, limit).map(item => item.place);
}
export function findWaterPlaces(input: string): WaterPlace[] {
  const matches = rankedPlaces(input);
  if (!matches.length) return [];
  return matches.filter(item => item.score === matches[0].score).map(item => item.place);
}
export function findWaterCompany(input: string): WaterPlace | undefined {
  const matches = findWaterPlaces(input);
  if (matches.length === 1) return matches[0];
  // Shared names remain a choice unless both municipality and suppliers agree.
  if (matches.length && matches.every(p => p.municipality === matches[0].municipality && [...p.providers].sort().join() === [...matches[0].providers].sort().join())) return matches[0];
}
export function providerColor(id: string) {
  return ({ "water-link": "#6650a5", pidpa: "#2c9dc2", watergroep: "#8ab30c", farys: "#e68b13", aquaduin: "#2652a1", agso: "#e9bd15", "brabant-water": "#95588c", vivaqua: "#db6786", swde: "#458f73", cile: "#aa7049", inbw: "#667ac0" } as Record<string, string>)[id] ?? "#71888b";
}
