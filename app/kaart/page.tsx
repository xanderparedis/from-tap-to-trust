import type { Metadata } from "next";
import { Suspense } from "react";
import { Intro } from "../_components/content";
import { WaterMap } from "./water-map";
import { RefillRequest } from "./refill-request";
import { NextSteps } from "../_components/next-steps";
import "leaflet/dist/leaflet.css";
import "./refill-request.css";

export const metadata: Metadata = { title: "Refill map" };

export default function MapPage() {
  return (
    <>
      <Intro section="Refill map" title="Find your next refill.">
        <p>{"Find somewhere to refill your bottle. Search Antwerp by neighbourhood, street, district or postcode."}</p>
      </Intro>
      <Suspense fallback={<p className="panel" role="status">{"Loading map…"}</p>}>
        <WaterMap />
      </Suspense>
      <RefillRequest />
      <NextSteps from="map" />
    </>
  );
}
