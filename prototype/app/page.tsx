import { ListingExplorer } from "./components/listing-explorer";
import { syntheticListings } from "./lib/listings";

export default function Home() {
  return (
    <main>
      <ListingExplorer initialListings={syntheticListings} />
      <section className="comparison" id="comparison">
        <p className="eyebrow">The useful part of the repo</p>
        <div className="comparison-grid">
          <h2>The importer is a good reference.<br />The product is the layer above it.</h2>
          <div className="comparison-copy">
            <p>Shift8 gives us a compact map of PropTx querying, media retrieval, incremental sync, and status changes. Northstar already goes much further on normalization, search, disclosure tiers, enrichment, and consumer experience.</p>
            <p>BrokerBase benefits at the other end: selected listings, client briefs, opportunities, and follow-up—not another feed database.</p>
            <a href="#top">Recommendation: keep this as a prototype lab <span>↑</span></a>
          </div>
        </div>
      </section>
      <footer><span>PropTx Lab / 2026</span><span>Private prototype · Built from the Shift8 fork</span></footer>
    </main>
  );
}
