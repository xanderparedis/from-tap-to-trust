import type { Metadata } from "next";
import { Intro } from "../_components/content";
import { WaterLookup } from "./water-lookup";
import { NextSteps } from "../_components/next-steps";

export const metadata: Metadata = { title: "Where does my water come from?" };

export default function WaterPage() {
  return (
    <>
      <Intro section={"Water sources"} title={"From source to your tap."}>
        <p>{"Find your water company anywhere in Belgium and discover how drinking water reaches your home."}</p>
      </Intro>
      <WaterLookup />
      <NextSteps from="source" />
    </>
  );
}
