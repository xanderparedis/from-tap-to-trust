import type { Metadata } from "next";
import { Suspense } from "react";
import { Intro } from "../_components/content";
import { WaterMap } from "./water-map";
import { RefillRequest } from "./refill-request";
import { NextSteps } from "../_components/next-steps";
import "maplibre-gl/dist/maplibre-gl.css";
import "./water-map.css";
import "./refill-request.css";

export const metadata: Metadata = { title: "Refill map" };

export default function MapPage() {
  return (
    <>
      <Intro title="Find your next refill.">
        <p>{"Search Antwerp by street, neighbourhood or postcode."}</p>
      </Intro>
      <Suspense fallback={<p className="panel" role="status">{"Loading map…"}</p>}>
        <WaterMap />
      </Suspense>
      <RefillRequest />
      <NextSteps from="map" />
    </>
  );
}
