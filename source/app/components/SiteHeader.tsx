/* eslint-disable @next/next/no-img-element -- SVG logo, no optimisation needed */
import Link from "next/link";

/** Header with the logo top-right (brand.md §4). `dark` switches to the white logo for mesh surfaces. */
export function SiteHeader({ dark = false }: { dark?: boolean }) {
  return (
    <header className="container site-header">
      <Link href="/" className="site-title">
        Utility Bill Decoder
      </Link>
      <img
        className="site-logo"
        src={dark ? "/brand/10pearls-logo-white.svg" : "/brand/10pearls-logo-black.svg"}
        alt="10Pearls"
        width={120}
        height={dark ? 36 : 37}
      />
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="container site-footer caption">
      <p>Built for the 10P App Challenge.</p>
      <p>
        The challenge CSV files aren&apos;t made here: run <code>npm run generate</code> from the <code>source</code> folder (see the README).
      </p>
    </footer>
  );
}
