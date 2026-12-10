"use client";

import { useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import Link from "next/link";
import { findWaterCompany, findWaterPlaces, suggestWaterPlaces, waterProviders, regionNames, coverageChecked, providerColor } from "./water-companies";
import type { WaterPlace } from "./water-companies";
import { WaterJourney } from "./water-journey";
import { WaterCoverageMap } from "./water-coverage-map";

export function WaterLookup() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState<WaterPlace>();
  const [choices, setChoices] = useState<WaterPlace[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const suggestions = suggestWaterPlaces(input);
  const expanded = open && suggestions.length > 0;
  function selectPlace(next: WaterPlace) {
    setPlace(next); setQuery(`${next.postcode} ${next.name}`); setInput(`${next.postcode} ${next.name}`);
    setOpen(false); setActive(-1); setChoices([]);
  }
  function runSearch(value: string) {
    const found = findWaterCompany(value);
    if (found) selectPlace(found);
    else { setQuery(value.trim()); setPlace(undefined); setChoices(findWaterPlaces(value)); setOpen(false); setActive(-1); }
  }
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (expanded && active >= 0) selectPlace(suggestions[active]);
    else runSearch(input);
  }
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") { setOpen(false); setActive(-1); }
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && suggestions.length) {
      event.preventDefault(); setOpen(true);
      setActive(index => event.key === "ArrowDown" ? (index + 1) % suggestions.length : (index <= 0 ? suggestions.length - 1 : index - 1));
    }
  }
  const singleProvider = place?.providers.length === 1 ? place.providers[0] : undefined;
  return (
    <>
      <section className="panel lookup national-lookup" aria-labelledby="lookup-title">
        <div className="lookup-search-column">
          <div className="lookup-heading"><div><p className="accent-label">Your neighbourhood</p><h2 id="lookup-title">Who supplies your water?</h2></div></div>
          <p className="lookup-intro">Find your drinking water company anywhere in Belgium. Search your municipality, village or postcode.</p>
          <form className="lookup-form" onSubmit={search}>
            <div className="lookup-input-wrap">
              <label className="field" htmlFor="water-place"><span>Place or postcode</span></label>
              <input id="water-place" value={input} onChange={event => { setInput(event.target.value); setOpen(true); setActive(-1); }} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={onKeyDown} placeholder="E.g. Gent, Liège or 1000" required autoComplete="off" role="combobox" aria-autocomplete="list" aria-expanded={expanded} aria-controls="water-suggestions" aria-activedescendant={expanded && active >= 0 ? `water-option-${active}` : undefined} aria-describedby="lookup-help"/>
              {expanded && <ul id="water-suggestions" className="water-suggestions" role="listbox" aria-label="Matching places">
                {suggestions.map((item, index) => <li id={`water-option-${index}`} key={item.postcode + item.name} role="option" aria-selected={index === active} onMouseDown={event => event.preventDefault()} onClick={() => selectPlace(item)}><span><strong>{item.name}</strong><small>{item.municipality} · {regionNames[item.region]}</small></span><span>{item.postcode}</span></li>)}
              </ul>}
            </div>
            <button className="button" type="submit" disabled={!input.trim()}>Find my water company</button>
          </form>
          <p id="lookup-help" className="lookup-help">Dutch, French and German place names. Select a suggestion or press Enter.</p>
          <div className="lookup-examples" aria-label="Try a place"><span>Try</span>{['Antwerpen', 'Gent', 'Brussel', 'Liège', 'Namur'].map(name => <button key={name} type="button" onClick={() => runSearch(name)}>{name}</button>)}</div>
          <div className="lookup-result" role="status" aria-live="polite" aria-atomic="true">
            {query && <div key={query} className="lookup-answer motion-reveal">
              {place ? <>
                <p className="lookup-location">{place.postcode} {place.name} <span>· {regionNames[place.region]}</span></p>
                <h3>{place.providers.length > 1 ? 'Check your street for the right supplier' : waterProviders[place.providers[0]].name}</h3>
                {place.providers.length > 1 && <p>These companies supply this area. Your village or street determines which one serves your home.</p>}
                <div className="lookup-provider-list">{place.providers.map(id => <a key={id} href={waterProviders[id].url} className="lookup-provider"><i style={{ background: providerColor(id) }}/><span>{waterProviders[id].name}<small>Official website</small></span><span aria-hidden="true">↗</span></a>)}</div>
                <div className="actions"><a className="text-link" href="#water-journey">Follow the water journey <span aria-hidden="true">↓</span></a><a className="text-link" href={place.source}>Check local supply <span aria-hidden="true">↗</span></a>{place.nis === '11002' && <Link className="text-link" href={'/kaart?plaats=' + place.postcode}>Nearby refill points <span aria-hidden="true">↗</span></Link>}</div>
              </> : choices.length ? <>
                <h3>Which place do you mean?</h3><p>Choose your place to see its water company.</p>
                <ul className="lookup-choices">{choices.map(item => <li key={item.postcode + item.name}><button type="button" onClick={() => selectPlace(item)}><strong>{item.name}</strong><span>{item.postcode} · {item.municipality} · {regionNames[item.region]}</span></button></li>)}</ul>
              </> : <><h3>No matching place found</h3><p>Check the spelling or enter a Belgian residential postcode, for example 9000. You can also use an official regional search below.</p></>}
            </div>}
          </div>
          <details className="lookup-coverage"><summary>Coverage &amp; sources</summary><p>All three Belgian regions, including municipal suppliers in Wallonia. Where several suppliers are listed, check your exact address with the company. Data checked {coverageChecked.split('-').reverse().join('/')}.</p><div className="actions"><a className="text-link" href="https://www.aquaflanders.be/mijn-water">AquaFlanders ↗</a><a className="text-link" href="https://www.vivaqua.be/fr/qualite-de-leau/">VIVAQUA ↗</a><a className="text-link" href="https://www.aquawal.be/fr/contacter-mon-distributeur-d-eau.html?IDC=503">Aquawal ↗</a></div><p className="lookup-help">Place names: bpost via ODWB and rubenv/belgium-zipcodes. Map: Statbel municipal boundaries via <a href="https://github.com/bmesuere/belgium-topojson">belgium-topojson</a>, simplified and joined to the supplier directory. Colours show suppliers by municipality; they are not street-level supply boundaries.</p></details>
        </div>
        <WaterCoverageMap place={place} onSelect={runSearch}/>
      </section>
      <WaterJourney key={query || 'belgium'} company={singleProvider ? waterProviders[singleProvider].name : undefined} location={place?.name} multipleSuppliers={Boolean(place && place.providers.length > 1)}/>
    </>
  );
}
