"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Map as VectorMap, Popup, GeoJSONSource } from "maplibre-gl";
import type { FeatureCollection, Point } from "geojson";
import fountains from "../_data/antwerp-fountains.json";
import { antwerpNeighborhoods } from "../_data/antwerp-neighborhoods";

type Fountain = (typeof fountains)[number];
type MapEngine = typeof import("maplibre-gl");

function pointData(points: Fountain[]): FeatureCollection<Point> {
  return { type: "FeatureCollection", features: points.map(point => ({ type: "Feature", id: point.id, properties: { id: point.id }, geometry: { type: "Point", coordinates: [point.lng, point.lat] } })) };
}

function framePoints(map: VectorMap, points: Fountain[]) {
  if (points.length === fountains.length) { map.jumpTo({ center: [4.405, 51.222], zoom: 11.4 }); return; }
  if (!points.length) return;
  const lngs = points.map(point => point.lng), lats = points.map(point => point.lat);
  map.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]], { padding: 55, maxZoom: 15, duration: 0 });
}

const districts = [...new Set(fountains.map((point) => point.district))].sort((a, b) => a.localeCompare(b, "nl"));

function FountainMap({ points, selected, onSelect }: { points: Fountain[]; selected: Fountain | undefined; onSelect: (id: number) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<VectorMap | null>(null);
  const engine = useRef<MapEngine | null>(null);
  const popup = useRef<Popup | null>(null);
  const pointsRef = useRef(points);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onSelectRef = useRef(onSelect);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => { pointsRef.current = points; }, [points]);

  useEffect(() => {
    let active = true;
    let instance: VectorMap | undefined;
    const timeout = window.setTimeout(() => { if (active) setFailed(true); }, 15000);
    import("maplibre-gl").then(module => {
      if (!active || !container.current) return;
      module.setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());
      engine.current = module;
      instance = new module.Map({ container: container.current, style: "/brand/refill-map-style.json", center: [4.405, 51.222], zoom: 11.4, maxZoom: 19, attributionControl: false, renderWorldCopies: false });
      map.current = instance;
      instance.scrollZoom.disable();
      instance.dragRotate.disable();
      instance.touchZoomRotate.disableRotation();
      instance.addControl(new module.NavigationControl({ showCompass: false }), "top-left");
      instance.addControl(new module.AttributionControl({ compact: true }), "bottom-right");
      instance.on("load", async () => {
        if (!active || !instance) return;
        window.clearTimeout(timeout);
        instance.addSource("refill-points", { type: "geojson", data: pointData(pointsRef.current), cluster: true, clusterRadius: 48, clusterMaxZoom: 16 });
        instance.addLayer({ id: "refill-clusters", type: "circle", source: "refill-points", filter: ["has", "point_count"], paint: { "circle-color": "#144bba", "circle-radius": ["step", ["get", "point_count"], 20, 10, 24, 50, 28], "circle-stroke-width": 4, "circle-stroke-color": "#edf2fd" } });
        instance.addLayer({ id: "refill-counts", type: "symbol", source: "refill-points", filter: ["has", "point_count"], layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Bold"], "text-size": 15, "text-allow-overlap": true }, paint: { "text-color": "#ffffff" } });
        instance.addLayer({ id: "refill-single", type: "circle", source: "refill-points", filter: ["!", ["has", "point_count"]], paint: { "circle-color": "#ffffff", "circle-radius": 15, "circle-stroke-width": 3, "circle-stroke-color": "#144bba" } });
        // Use the existing brand asset; the geographic layer remains usable if it cannot load.
        try {
          const icon = new Image();
          icon.src = "/brand/water-symbol.svg";
          await icon.decode();
          if (!active) return;
          const canvas = document.createElement("canvas"); canvas.width = canvas.height = 40;
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Icon rendering unavailable");
          context.drawImage(icon, 0, 0, 40, 40);
          instance.addImage("refill-symbol", context.getImageData(0, 0, 40, 40), { pixelRatio: 2 });
          instance.addLayer({ id: "refill-icons", type: "symbol", source: "refill-points", filter: ["!", ["has", "point_count"]], layout: { "icon-image": "refill-symbol", "icon-allow-overlap": true } });
        } catch { /* The circle still identifies the refill point. */ }
        if (!active) return;
        framePoints(instance, pointsRef.current);
        setFailed(false);
        setReady(true);
      });
      instance.on("click", "refill-clusters", async event => {
        const feature = event.features?.[0];
        if (!instance || !feature || feature.geometry.type !== "Point") return;
        try {
          const source = instance.getSource("refill-points") as GeoJSONSource;
          const zoom = await source.getClusterExpansionZoom(Number(feature.properties.cluster_id));
          if (active) instance.easeTo({ center: feature.geometry.coordinates as [number, number], zoom, duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450 });
        } catch { /* Another filter may have replaced this cluster. */ }
      });
      instance.on("click", "refill-single", event => {
        const id = event.features?.[0]?.properties.id;
        if (id !== undefined) onSelectRef.current(Number(id));
      });
      for (const layer of ["refill-clusters", "refill-single"]) {
        instance.on("mouseenter", layer, () => { if (instance) instance.getCanvas().style.cursor = "pointer"; });
        instance.on("mouseleave", layer, () => { if (instance) instance.getCanvas().style.cursor = ""; });
      }
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; window.clearTimeout(timeout); popup.current?.remove(); instance?.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const instance = map.current;
    if (!ready || !instance) return;
    (instance.getSource("refill-points") as GeoJSONSource).setData(pointData(points));
    framePoints(instance, points);
  }, [points, ready]);

  useEffect(() => {
    const instance = map.current;
    const maplibre = engine.current;
    if (!ready || !instance || !maplibre) return;
    popup.current?.remove();
    instance.setPaintProperty("refill-single", "circle-stroke-color", selected ? ["case", ["==", ["get", "id"], selected.id], "#EB5809", "#144bba"] : "#144bba");
    if (!selected) return;
    instance.easeTo({ center: [selected.lng, selected.lat], zoom: Math.max(instance.getZoom(), 17), duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450 });
    const content = document.createElement("div");
    content.className = "fountain-popup";
    const title = document.createElement("strong"); title.textContent = selected.name;
    const location = document.createElement("p"); location.textContent = selected.postcode + " " + selected.district;
    const route = document.createElement("a"); route.href = "https://www.google.com/maps/dir/?api=1&destination=" + selected.lat + "," + selected.lng; route.textContent = "Directions to this refill point ↗";
    content.append(title, location, route);
    popup.current = new maplibre.Popup({ offset: 23, maxWidth: "260px" }).setLngLat([selected.lng, selected.lat]).setDOMContent(content).addTo(instance);
  }, [selected, ready, points]);

  return <><div ref={container} className="map-canvas" data-ready={ready || undefined} role="region" aria-label="Map of public drinking water points in Antwerp" />{!ready && <p className="map-status" role="status">{failed ? "The map could not be loaded. You can view the locations below." : "Loading refill points…"}</p>}</>;
}

export function WaterMap() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState<string>();
  const [district, setDistrict] = useState("");
  const [selectedId, setSelectedId] = useState<number>();
  const [category, setCategory] = useState<"public" | "horeca">("public");
  const query = search ?? searchParams.get("plaats") ?? "";
  const points = useMemo(() => {
    const term = query.trim().toLowerCase();
    const postcode = antwerpNeighborhoods.get(term);
    const matchCity = term === "antwerpen" || term === "antwerp";
    return fountains.filter((point) =>
      (!district || point.district === district) &&
      (!term || matchCity || point.postcode === postcode ||
        (point.name + " " + point.district + " " + point.postcode).toLowerCase().includes(term)),
    );
  }, [query, district]);
  const selected = points.find((point) => point.id === selectedId);
  const matchedNeighborhood = antwerpNeighborhoods.get(query.trim().toLowerCase());

  return (
    <section className="map-workspace" aria-label={"Find drinking water points"}>
      <div className="switcher" role="group" aria-label={"Type of drinking water point"}>
        <button type="button" aria-pressed={category === "public"} onClick={() => setCategory("public")}>{"Public refill points"}</button>
        <button type="button" aria-pressed={category === "horeca"} onClick={() => setCategory("horeca")}>{"Restaurants & bars"}</button>
      </div>

      {category === "horeca" ? (
        <div className="panel panel-after-switcher motion-reveal">
          <h2>{"Restaurants & bars"}</h2>
          <p>{"No participating venues have been confirmed yet. Use the public refill points tab to find a tap."}</p>
        </div>
      ) : (
        <>
          <div className="map-filters">
            <label className="field">
              <span>{"Street, place or postcode"}</span>
              <input value={query} onChange={(event) => setSearch(event.target.value)} placeholder={"E.g. 2000"} />
            </label>
            <label className="field">
              <span>District</span>
              <select aria-label="District" value={district} onChange={(event) => setDistrict(event.target.value)}>
                <option value="">All</option>
                {districts.map((name) => <option key={name}>{name}</option>)}
              </select>
            </label>
          </div>
          <p className="result-count" aria-live="polite">
            {points.length === 1 ? "1 public refill point" : points.length + " public refill points"}
            {matchedNeighborhood && " · shown within postcode " + matchedNeighborhood}
          </p>
          {points.length > 0 ? (
            <>
              <div className="map-frame">
                <FountainMap points={points} selected={selected} onSelect={setSelectedId} />
                <div className="map-key"><span aria-hidden="true" />{"Public refill point"}</div>
              </div>
              {selected && (
                <div className="panel selected-fountain motion-reveal">
                  <div><p className="accent-label">{"Your refill point"}</p><h3>{selected.name}</h3><p>{selected.postcode} {selected.district}</p></div>
                  <a className="button" href={"https://www.google.com/maps/dir/?api=1&destination=" + selected.lat + "," + selected.lng}>{"Get directions "}<span aria-hidden="true">↗</span></a>
                </div>
              )}
              <details className="panel point-list">
                <summary>{"View locations as a list"}</summary>
                <ul>
                  {points.map((point) => (
                    <li key={point.id}>
                      <button type="button" className="point-list-button" onClick={() => setSelectedId(point.id)}
                        aria-pressed={point.id === selectedId}>
                        <strong>{point.name}</strong><span>{point.postcode} {point.district}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            </>
          ) : <p className="panel" role="status">{"No refill points found. Try another postcode or select all districts."}</p>}
        </>
      )}
    </section>
  );
}
