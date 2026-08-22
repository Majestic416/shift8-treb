import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request(`http://localhost${pathname}`, { headers: { accept: pathname.startsWith("/api/") ? "application/json" : "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the complete Northstar PropTx Lab shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>Northstar PropTx Lab — Toronto Listing Explorer<\/title>/i);
  assert.match(html, /Find your next home in Toronto/);
  assert.match(html, /New on Northstar/);
  assert.match(html, /PropTx plumbing/);
  assert.match(html, /Private prototype/);
  assert.match(html, /Forest Hill Real Estate Inc Brokerage Boutique/);
  assert.match(html, /401-900 Yonge St/);
  assert.match(html, /416-766-1600/);
  assert.match(html, /northstar-logo\.png/);
  assert.match(html, /og:image/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Your site is taking shape/i);
});

test("API falls back to a strict synthetic response without a credential", async () => {
  const response = await render("/api/listings");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control") ?? "", /private/);
  const json = await response.json();
  assert.equal(json.mode, "demo");
  assert.ok(Array.isArray(json.listings));
  assert.ok(json.listings.length > 0);
  assert.deepEqual(Object.keys(json.listings[0]), ["id", "address", "price", "bedrooms", "bathrooms", "livingArea", "propertyType", "transactionType", "city", "description", "imageUrl", "status", "soldPrice", "soldDate", "originalListPrice", "daysOnMarket", "source"]);
});

test("starter preview code and dependency are removed", async () => {
  const [page, layout, explorer, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/listing-explorer.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);
  assert.match(page, /ListingExplorer/);
  assert.match(layout, /PropTx Lab/);
  assert.match(explorer, /fetchPriority="high"/);
  assert.match(explorer, /loading="lazy" decoding="async"/);
  assert.doesNotMatch(page + layout + packageJson, /codex-preview|react-loading-skeleton|SkeletonPreview/);
});
