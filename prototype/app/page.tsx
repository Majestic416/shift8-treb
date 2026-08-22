import { ListingExplorer } from "./components/listing-explorer";
import { syntheticListings } from "./lib/listings";

export default function Home() {
  return (
    <main>
      <ListingExplorer initialListings={syntheticListings} />
      <section className="comparison" id="comparison">
        <p className="eyebrow">Private product lab</p>
        <div className="comparison-grid">
          <h2>PropTx plumbing.<br />Northstar experience.</h2>
          <div className="comparison-copy">
            <p>Shift8 gives us a compact map of PropTx querying, media retrieval, incremental sync, and status changes. Northstar already goes much further on normalization, search, disclosure tiers, enrichment, and consumer experience.</p>
            <p>BrokerBase benefits at the other end: selected listings, client briefs, opportunities, and follow-up—not another feed database.</p>
            <a href="#top">Keep this as a private prototype lab <span>↑</span></a>
          </div>
        </div>
      </section>
      <footer><div><strong>Northstar Home Search</strong><span>Private PropTx prototype · Built from the Shift8 fork</span></div><div className="brokerage"><strong>Forest Hill Real Estate Inc Brokerage Boutique</strong><span>401-900 Yonge St, Toronto, Ontario M4W 3P5</span><a href="tel:+14167661600">416-766-1600</a></div></footer>
    </main>
  );
}
