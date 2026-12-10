"use client";

import { useState } from "react";
import map from "../_data/belgium-water-map.json";
import { providerColor, regionNames, waterProviders } from "./water-companies";
import type { WaterPlace } from "./water-companies";

export function WaterCoverageMap({ place, onSelect }: { place?: WaterPlace; onSelect: (query: string) => void }) {
  const [region, setRegion] = useState("all");
  const selected = map.find(area => area.nis === place?.nis);
  const major = ["water-link", "pidpa", "watergroep", "farys", "aquaduin", "agso", "brabant-water", "vivaqua", "swde", "cile", "inbw"];
  const visible = map.filter(area => region === "all" || area.region === region);
  const providerIds = new Set(visible.flatMap(area => area.providers));
  return (
    <div className="water-coverage-map">
      <div className="coverage-map-heading"><p className="accent-label">Across Belgium</p><h3>Your place. Your supplier.</h3></div>
      <div className="coverage-regions" aria-label="Explore a region">
        {[['all', 'Belgium'], ...Object.entries(regionNames)].map(([id, name]) => <button key={id} type="button" aria-pressed={region === id} onClick={() => setRegion(id)}>{name}</button>)}
      </div>
      <svg viewBox="0 0 605 505" role="img" aria-labelledby="coverage-map-title coverage-map-description">
        <title id="coverage-map-title">Drinking water suppliers in Belgium</title>
        <desc id="coverage-map-description">Municipal overview. Colours identify suppliers; stripes indicate several suppliers. Search by place or postcode for the local result. {selected ? `Selected: ${selected.name}.` : ''}</desc>
        <defs><pattern id="multiple-suppliers" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="6" height="6" fill="#d5deef"/><rect width="3" height="6" fill="#71839f"/></pattern></defs>
        {map.map(area => <path key={area.nis} d={area.d} fill={area.providers.length > 1 ? "url(#multiple-suppliers)" : providerColor(area.providers[0])} stroke="white" strokeWidth=".55" opacity={region === "all" || region === area.region ? 1 : .12} className="coverage-municipality" onClick={() => onSelect(area.query)}><title>{`${area.name}: ${area.providers.map(id => waterProviders[id].name).join(' / ')}`}</title></path>)}
        {selected && <path d={selected.d} fill="none" stroke="#102e77" strokeWidth="2.5" pointerEvents="none"/>}
      </svg>
      <p className="coverage-map-caption">{selected ? `${selected.name} is outlined on the map.` : "Choose a municipality on the map, or use the search."}</p>
      <div className="coverage-legend" aria-label="Map legend">
        {major.filter(id => providerIds.has(id)).map(id => <span key={id}><i style={{ background: providerColor(id) }}/>{waterProviders[id].name}</span>)}
        {[...providerIds].some(id => !major.includes(id)) && <span><i style={{ background: '#71888b' }}/>Other local suppliers</span>}
        <span><i className="legend-multiple"/>Several suppliers</span>
      </div>
      <p className="coverage-map-note">Municipality boundaries are an overview. Supply can differ by village or street.</p>
    </div>
  );
}
