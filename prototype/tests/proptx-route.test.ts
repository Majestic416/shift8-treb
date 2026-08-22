import assert from "node:assert/strict";
import test from "node:test";
import { approvedListingsUrl, fetchPublicListings } from "../app/api/listings/route";

const secret = "unit-test-secret-that-must-not-escape";
const validRaw = {
  ListingKey: "T100",
  StandardStatus: "Active",
  ContractStatus: "Available",
  InternetEntireListingDisplayYN: true,
  InternetAddressDisplayYN: true,
  UnparsedAddress: "100 Test Street",
  ListPrice: 765000,
  BedroomsTotal: 2,
  BathroomsTotalInteger: 2,
  LivingAreaRange: "800-899",
  PropertySubType: "Condo Apartment",
  TransactionType: "For Sale",
  City: "Toronto",
  PublicRemarks: "Public remarks only",
};

test("URL allowlist accepts only the exact HTTPS PropTx endpoint", () => {
  assert.equal(approvedListingsUrl("https://query.ampre.ca/odata/Property")?.toString(), "https://query.ampre.ca/odata/Property");
  assert.equal(approvedListingsUrl("https://query.ampre.ca/odata/Property/")?.toString(), "https://query.ampre.ca/odata/Property/");
  for (const value of [
    "http://query.ampre.ca/odata/Property",
    "https://evil.example/odata/Property",
    "https://query.ampre.ca/odata/Media",
    "https://query.ampre.ca/odata/Property?next=https://evil.example",
    "https://user:pass@query.ampre.ca/odata/Property",
    "not-a-url",
  ]) assert.equal(approvedListingsUrl(value), null);
});

test("live request is constrained, timeout-bounded, and strictly projected", async () => {
  let capturedUrl = "";
  let capturedAuthorization = "";
  let hasAbortSignal = false;
  const fetchMock = (async (input: string | URL | Request, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedAuthorization = new Headers(init?.headers).get("authorization") || "";
    hasAbortSignal = init?.signal instanceof AbortSignal;
    return Response.json({ value: [{ ...validRaw, PrivateRemarks: "never return", ShowingInstructions: "never return" }] });
  }) as typeof fetch;

  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, fetchMock);
  assert.equal(result.mode, "live");
  assert.equal(result.listings.length, 1);
  assert.equal(capturedAuthorization, `Bearer ${secret}`);
  assert.equal(hasAbortSignal, true);
  assert.equal(capturedUrl.startsWith("https://query.ampre.ca/odata/Property?"), true);
  assert.match(decodeURIComponent(capturedUrl), /ContractStatus eq 'Available'/);
  assert.doesNotMatch(capturedUrl, new RegExp(secret));
  assert.doesNotMatch(JSON.stringify(result), new RegExp(secret));
  assert.deepEqual(Object.keys(result.listings[0]), ["id", "address", "price", "bedrooms", "bathrooms", "livingArea", "propertyType", "transactionType", "city", "description", "status", "source"]);
});

test("invalid origin never receives the token", async () => {
  let called = false;
  const fetchMock = (async () => { called = true; return Response.json({ value: [validRaw] }); }) as typeof fetch;
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret, PROPTX_LISTINGS_URL: "https://evil.example/odata/Property" }, fetchMock);
  assert.equal(called, false);
  assert.equal(result.mode, "demo");
  assert.doesNotMatch(JSON.stringify(result), new RegExp(secret));
});

test("non-2xx and malformed upstream responses fail soft without disclosure", async () => {
  const noLogs: string[] = [];
  const originalError = console.error;
  console.error = (...args: unknown[]) => { noLogs.push(args.join(" ")); };
  try {
    const failed = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, (async () => new Response(`upstream error ${secret}`, { status: 500 })) as typeof fetch);
    const malformed = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, (async () => new Response("not-json", { status: 200 })) as typeof fetch);
    assert.equal(failed.mode, "demo");
    assert.equal(malformed.mode, "demo");
    assert.doesNotMatch(JSON.stringify([failed, malformed]), new RegExp(secret));
    assert.deepEqual(noLogs, []);
  } finally {
    console.error = originalError;
  }
});

test("stalled upstream request is aborted and falls back", async () => {
  const hangingFetch = ((_input: string | URL | Request, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
    const keepAlive = setTimeout(() => undefined, 1_000);
    init?.signal?.addEventListener("abort", () => {
      clearTimeout(keepAlive);
      reject(init.signal?.reason);
    }, { once: true });
  })) as typeof fetch;
  const started = Date.now();
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, hangingFetch, 5);
  assert.equal(result.mode, "demo");
  assert.ok(Date.now() - started < 500);
});
