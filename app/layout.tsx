import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "./_components/site-nav";
import { FooterWave } from "./_components/footer-wave";
import { MascotHelper } from "./_components/mascot-helper";
import "./globals.css";
import "./_components/mascot-helper.css";
import "./_components/app-dock.css";
import { start } from "../inhoud.json";

export const metadata: Metadata = {
  title: { default: "Trust your tap", template: "%s | Trust your tap" },
  description: `${start.titel}. Take a self-test, learn about citizen science and discover where your tap water comes from.`,
};

export const viewport: Viewport = { themeColor: "#edf2fd", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#inhoud">{"Skip to content"}</a>
        <SiteNav />
        <main id="inhoud" className="frame" tabIndex={-1}>{children}</main>
        <footer className="site-footer">
          <FooterWave />
          <div className="frame footer-content">
            <Link href="/" className="footer-brand">
              <Image src="/brand/water-symbol.png" alt="" width={28} height={28} unoptimized />
              <span>{start.titel}<small className="footer-slogan">Citizen science for tap water</small></span>
            </Link>
            <nav className="footer-links" aria-label={"Footer links"}>
              <Link href="/privacy">Your data & choices</Link>
              <Link href="/#citizen-science">Citizen science & participation</Link>
              <Link href="/veelgestelde-vragen">{"Frequently asked questions"}</Link>
              <Link href="/bronnen">{"Sources"}</Link>
              <Link href="/videos">Our films</Link>
              <Link href="/contact">{"Something wrong? Get in touch "}<span aria-hidden="true">↗</span></Link>
            </nav>
          </div>
        </footer>
        <MascotHelper />
      </body>
    </html>
  );
}
