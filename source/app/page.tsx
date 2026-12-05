import { SiteFooter, SiteHeader } from "./components/SiteHeader";

// Placeholder home page for the scaffold (M1). The upload flow arrives in M7.
export default function Home() {
  return (
    <>
      <div className="mesh wave-dots-tr">
        <SiteHeader dark />
        <section className="container" style={{ paddingTop: 48, paddingBottom: 80 }}>
          <span className="eyebrow">K-Electric · LESCO · IESCO</span>
          <h1 className="hero-heading">
            Your bill, <span className="keyword">decoded</span>.
          </h1>
          <p className="lead" style={{ color: "var(--violet-50)", maxWidth: 560 }}>
            Upload your electricity bill to see what you&apos;re paying for, then ask questions about it.
          </p>
        </section>
      </div>
      <main className="container" style={{ paddingTop: 32 }}>
        <span className="eyebrow">Coming soon</span>
        <h2 className="section-heading">Upload and questions</h2>
        <p>The upload flow is being built.</p>
      </main>
      <SiteFooter />
    </>
  );
}
