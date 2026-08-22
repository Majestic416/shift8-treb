"use client";

/* Remote PropTx image hosts vary; native img avoids proxying arbitrary feed URLs through the server. */
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import type { PublicListing } from "../lib/listings";

type Filter = "all" | "sale" | "lease" | "closed";
const tones = ["forest", "clay", "sand", "sage", "stone", "moss"];

function money(listing: PublicListing) {
  const suffix = listing.transactionType.toLowerCase().includes("lease") ? "/mo" : "";
  const amount = listing.status === "Active" ? listing.price : listing.soldPrice;
  if (amount === null) return "Close price unavailable";
  return `${new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(amount)}${suffix}`;
}

function facts(listing: PublicListing) {
  const closeDate = listing.soldDate ? `closed ${listing.soldDate.slice(0, 10)}` : null;
  return [listing.bedrooms !== null ? `${listing.bedrooms} bed` : null, listing.bathrooms !== null ? `${listing.bathrooms} bath` : null, listing.livingArea, listing.status !== "Active" ? closeDate : null]
    .filter(Boolean)
    .join("  ·  ");
}

export function ListingExplorer({ initialListings }: { initialListings: PublicListing[] }) {
  const [listings, setListings] = useState(initialListings);
  const [selectedId, setSelectedId] = useState(initialListings[0]?.id ?? "");
  const [filter, setFilter] = useState<Filter>("all");
  const [mode, setMode] = useState<"demo" | "live">("demo");
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/listings", { signal: controller.signal, headers: { Accept: "application/json" } })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Listing request failed")))
      .then((payload: { mode?: "demo" | "live"; listings?: PublicListing[] }) => {
        if (!Array.isArray(payload.listings) || payload.listings.length === 0) return;
        setListings(payload.listings);
        setSelectedId(payload.listings[0].id);
        setMode(payload.mode === "live" ? "live" : "demo");
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const visible = useMemo(() => listings.filter((listing) => {
    if (filter === "all") return true;
    if (filter === "closed") return listing.status !== "Active";
    if (listing.status !== "Active") return false;
    const isLease = listing.transactionType.toLowerCase().includes("lease");
    return filter === "lease" ? isLease : !isLease;
  }), [filter, listings]);
  const selected = listings.find((listing) => listing.id === selectedId) ?? listings[0];

  function selectListing(id: string) {
    setSelectedId(id);
    document.getElementById("top")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function markImageFailed(id: string) {
    setFailedImages((current) => new Set(current).add(id));
  }

  function imageAlt(listing: PublicListing) {
    return listing.address === "Address withheld by seller" ? "Property listing photo" : `Property at ${listing.address}`;
  }

  if (!selected) return null;

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Northstar PropTx Lab home"><img src="/northstar-logo.png" alt="" width="40" height="40" /><span><strong>Northstar Home Search</strong><small>Toronto homes, explained.</small></span></a>
        <nav aria-label="Primary navigation"><a href="#listings">Search</a><a href="#comparison">About the lab</a></nav>
        <span className="mode-chip"><i /> PropTx Lab · {mode === "live" ? "Live IDX + VOW" : "Private preview"}</span>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <span className="lab-label">Private prototype · PropTx live-feed lab</span>
          <h1>Find your next home in Toronto.</h1>
          <p className="lede">A Northstar-branded experiment with live, display-approved PropTx listings—built outside WordPress.</p>
          <a className="search-bar" href="#listings"><span className="search-icon">⌕</span><span>Search by neighbourhood, address, or property type</span><strong>Search</strong></a>
          <div className="quick-links"><a href="#listings">Buy</a><a href="#listings">Rent</a><a href="#comparison">How this compares</a></div>
        </div>
        <div className="featured-wrap">
          <div className="featured-copy"><span className="status-tag">{selected.status === "Active" ? selected.transactionType : selected.status}</span><p>{selected.propertyType} · {selected.city}</p><h2>{selected.address}</h2><div className="featured-facts"><strong>{money(selected)}</strong><span>{facts(selected)}</span></div></div>
          <div className={`hero-visual ${tones[Math.max(0, listings.findIndex((listing) => listing.id === selected.id)) % tones.length]}`}>
            {selected.imageUrl && !failedImages.has(selected.id) ? <img src={selected.imageUrl} alt={imageAlt(selected)} decoding="async" fetchPriority="high" referrerPolicy="no-referrer" onError={() => markImageFailed(selected.id)} /> : <><span className="visual-label">Northstar selected home</span><div className="sun" /><div className="building building-one" /><div className="building building-two" /></>}
          </div>
        </div>
      </section>

      <section className="trust-row" aria-label="Prototype capabilities"><span>Live IDX + VOW</span><span>Credentials kept server-side</span><span>Display consent enforced</span><span>No WordPress</span></section>

      <section className="listing-section" id="listings">
        <div className="section-heading">
          <div><p className="eyebrow">Fresh from the feed</p><h2>New on Northstar.</h2></div>
          <div className="filter-row" aria-label="Listing filters">
            {(["all", "sale", "lease", "closed"] as Filter[]).map((value) => <button key={value} className={filter === value ? "active" : ""} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value === "all" ? "All" : value === "sale" ? "For sale" : value === "lease" ? "For lease" : "Sold / leased (VOW)"}</button>)}
          </div>
        </div>
        <div className="listing-grid">
          {visible.map((listing, index) => <article className="listing-card" key={listing.id}>
            <div className={`listing-art ${tones[index % tones.length]}`}>{listing.imageUrl && !failedImages.has(listing.id) ? <img src={listing.imageUrl} alt={imageAlt(listing)} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => markImageFailed(listing.id)} /> : <><span>{String(index + 1).padStart(2, "0")}</span><div className="mini-building" /></>}<span className="listing-tag">{listing.status === "Active" ? listing.transactionType : listing.status}</span></div>
            <div className="card-body"><div className="card-meta"><span>{listing.propertyType}</span><span>{listing.city}</span></div><h3>{listing.address}</h3><p className="facts">{facts(listing)}</p>
            <div className="card-footer"><strong>{money(listing)}</strong><button aria-label={`Feature ${listing.address}`} onClick={() => selectListing(listing.id)}>View</button></div></div>
          </article>)}
        </div>
        {visible.length === 0 && <p className="empty-state">No listings in this slice yet.</p>}
        <p className="demo-note">{mode === "live" ? "Live active IDX and closed VOW records. Whole-listing and address consent are enforced before display. Photos appear only when an eligible PropTx media record is available." : "These records and architectural images are wholly synthetic. The private hosted Site switches to live display-approved records."}</p>
      </section>
    </>
  );
}
