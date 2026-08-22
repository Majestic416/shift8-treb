"use client";

import { useEffect, useMemo, useState } from "react";
import type { PublicListing } from "../lib/listings";

type Filter = "all" | "sale" | "lease";
const tones = ["coral", "blue", "ochre", "sage", "rose", "steel"];

function money(listing: PublicListing) {
  const suffix = listing.transactionType.toLowerCase().includes("lease") ? "/mo" : "";
  return `${new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(listing.price)}${suffix}`;
}

function facts(listing: PublicListing) {
  return [listing.bedrooms !== null ? `${listing.bedrooms} bed` : null, listing.bathrooms !== null ? `${listing.bathrooms} bath` : null, listing.livingArea]
    .filter(Boolean)
    .join("  ·  ");
}

export function ListingExplorer({ initialListings }: { initialListings: PublicListing[] }) {
  const [listings, setListings] = useState(initialListings);
  const [selectedId, setSelectedId] = useState(initialListings[0]?.id ?? "");
  const [filter, setFilter] = useState<Filter>("all");
  const [mode, setMode] = useState<"demo" | "live">("demo");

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
    const isLease = listing.transactionType.toLowerCase().includes("lease");
    return filter === "lease" ? isLease : !isLease;
  }), [filter, listings]);
  const selected = listings.find((listing) => listing.id === selectedId) ?? listings[0];

  function selectListing(id: string) {
    setSelectedId(id);
    document.getElementById("top")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (!selected) return null;

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="PropTx Lab home"><span className="brand-mark">P</span><span>PropTx Lab</span></a>
        <nav aria-label="Primary navigation"><a href="#listings">Explorer</a><a href="#comparison">What we learned</a></nav>
        <span className="mode-chip"><i /> {mode === "live" ? "Live PropTx IDX" : "Synthetic preview"}</span>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">{selected.propertyType} / {selected.city}</p>
          <h1>{selected.address === "Address withheld by seller" ? "A home worth a closer look." : selected.address}</h1>
          <p className="lede">{selected.description || "A display-approved active listing from the PropTx IDX feed."}</p>
          <div className="hero-actions"><a className="primary-button" href="#listings">Browse the collection <span>↘</span></a><span className="text-link">{facts(selected)}</span></div>
        </div>
        <div className={`hero-visual ${tones[Math.max(0, listings.findIndex((listing) => listing.id === selected.id)) % tones.length]}`} aria-label="Abstract architectural placeholder">
          <span className="visual-label">{selected.transactionType} / {selected.id}</span><div className="sun" /><div className="building building-one" /><div className="building building-two" />
          <div className="price-stamp"><small>{selected.transactionType}</small><strong>{money(selected).replace("$", "$").replace(",000", "k")}</strong></div>
        </div>
      </section>

      <section className="ticker" aria-label="Prototype capabilities"><span>LIVE IDX READY</span><b>·</b><span>SERVER-SIDE TOKEN</span><b>·</b><span>CONSENT FILTERS</span><b>·</b><span>NO WORDPRESS</span></section>

      <section className="listing-section" id="listings">
        <div className="section-heading">
          <div><p className="eyebrow">Current collection</p><h2>Places with a point of view.</h2></div>
          <div className="filter-row" aria-label="Listing filters">
            {(["all", "sale", "lease"] as Filter[]).map((value) => <button key={value} className={filter === value ? "active" : ""} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value === "all" ? "All" : value === "sale" ? "For sale" : "For lease"}</button>)}
          </div>
        </div>
        <div className="listing-grid">
          {visible.map((listing, index) => <article className="listing-card" key={listing.id}>
            <div className={`listing-art ${tones[index % tones.length]}`}><span>{String(index + 1).padStart(2, "0")}</span><div className="mini-building" /></div>
            <div className="card-meta"><span>{listing.propertyType}</span><span>{listing.city}</span></div><h3>{listing.address}</h3><p className="facts">{facts(listing)}</p>
            <div className="card-footer"><strong>{money(listing)}</strong><button aria-label={`Feature ${listing.address}`} onClick={() => selectListing(listing.id)}>↗</button></div>
          </article>)}
        </div>
        {visible.length === 0 && <p className="empty-state">No listings in this slice yet.</p>}
        <p className="demo-note">{mode === "live" ? "Live active IDX records. Whole-listing and address consent are enforced before display." : "These records are wholly synthetic. Add the private IDX credential to switch this view to live display-approved records."}</p>
      </section>
    </>
  );
}
