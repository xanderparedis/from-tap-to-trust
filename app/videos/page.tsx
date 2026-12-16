import type { Metadata } from "next";
import { Intro } from "../_components/content";
import { FilmGallery } from "./film-gallery";
import "./films.css";

export const metadata: Metadata = {
  title: "Our films",
  description: "Watch the Trust your tap pitch and the full story behind our project.",
};

export default function FilmsPage() {
  return <div className="films-page">
    <Intro section="OUR FILMS" title="A different look at your tap.">
      <p>Watch the short pitch or follow the full story. Choose a film to open the player.</p>
    </Intro>
    <FilmGallery />
  </div>;
}
