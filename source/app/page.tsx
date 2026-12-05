import { Decoder } from "./components/Decoder";
import { Icon } from "./components/Icon";
import { SiteFooter, SiteHeader } from "./components/SiteHeader";

export default function Home() {
  return (
    <>
      <div className="mesh wave-dots-tr">
        <SiteHeader dark />
        <section className="container hero">
          <span className="eyebrow">K-Electric · LESCO · IESCO</span>
          <h1 className="hero-heading">
            Your bill, <span className="keyword">decoded</span>.
          </h1>
          <p className="lead hero-lead">Upload your electricity bill to see what you&apos;re paying for, then ask questions about it.</p>
        </section>
      </div>
      <main className="container main">
        <Decoder />
        <section className="generate" aria-labelledby="generate-heading">
          <div className="section-title">
            <Icon name="code" size={32} />
            <div>
              <span className="eyebrow">For the challenge</span>
              <h2 id="generate-heading" className="sub-heading">
                Generate the CSV files
              </h2>
            </div>
          </div>
          <p>
            The scored files are made by a local command rather than in the browser, because reading every test bill twice takes several
            minutes. From the <code>source</code> folder:
          </p>
          <pre className="code">npm run generate</pre>
          <p className="caption">
            Reads the bills in <code>context/test/bills</code> with the templates in <code>context/test/csv</code> and writes{" "}
            <code>output/level1.csv</code> and <code>output/level2.csv</code>. See the README for options.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
