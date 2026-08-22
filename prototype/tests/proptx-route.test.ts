import assert from "node:assert/strict";
import test from "node:test";
import { approvedListingsUrl, approvedMediaUrl, fetchPreferredImages, fetchPublicListings, selectPreferredImages } from "../app/api/listings/route";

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

const validClosed = {
  ...validRaw,
  ListingKey: "S100",
  StandardStatus: "Closed",
  ContractStatus: "Unavailable",
  UnparsedAddress: "200 Sold Street",
  ListPrice: 899000,
  ClosePrice: 875000,
  CloseDate: "2026-08-01",
  OriginalListPrice: 915000,
  DaysOnMarket: 21,
};

function propertyResponse(value: unknown[] = [validRaw]) {
  return Response.json({ value });
}

function mediaRow(overrides: Record<string, unknown> = {}) {
  return {
    ResourceRecordKey: "T100",
    MediaURL: "https://images.example.test/home.jpg",
    Order: 1,
    PreferredPhotoYN: true,
    ...overrides,
  };
}

test("URL allowlists accept only the exact HTTPS PropTx resources", () => {
  assert.equal(approvedListingsUrl("https://query.ampre.ca/odata/Property")?.toString(), "https://query.ampre.ca/odata/Property");
  assert.equal(approvedMediaUrl("https://query.ampre.ca/odata/Media")?.toString(), "https://query.ampre.ca/odata/Media");
  for (const value of [
    "http://query.ampre.ca/odata/Property",
    "https://evil.example/odata/Property",
    "https://query.ampre.ca/odata/Media",
    "https://query.ampre.ca/odata/Property?next=https://evil.example",
    "https://user:pass@query.ampre.ca/odata/Property",
    "not-a-url",
  ]) assert.equal(approvedListingsUrl(value), null);
  for (const value of [
    "http://query.ampre.ca/odata/Media",
    "https://evil.example/odata/Media",
    "https://query.ampre.ca/odata/Property",
    "https://query.ampre.ca/odata/Media?x=1",
  ]) assert.equal(approvedMediaUrl(value), null);
});

test("live requests are constrained, timeout-bounded, strictly projected, and token-safe", async () => {
  const calls: Array<{ url: string; authorization: string; hasAbortSignal: boolean }> = [];
  const fetchMock = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    calls.push({
      url,
      authorization: new Headers(init?.headers).get("authorization") || "",
      hasAbortSignal: init?.signal instanceof AbortSignal,
    });
    return url.includes("/odata/Media")
      ? Response.json({ value: [mediaRow({ SecretCaption: "never return" })] })
      : propertyResponse([{ ...validRaw, PrivateRemarks: "never return", ShowingInstructions: "never return" }]);
  }) as typeof fetch;

  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, fetchMock);
  assert.equal(result.mode, "live");
  assert.equal(result.listings.length, 1);
  assert.equal(result.listings[0].imageUrl, "https://images.example.test/home.jpg");
  assert.equal(calls.length, 2);
  assert.equal(calls.every((call) => call.authorization === `Bearer ${secret}` && call.hasAbortSignal), true);
  assert.equal(calls[0].url.startsWith("https://query.ampre.ca/odata/Property?"), true);
  assert.equal(calls[1].url.startsWith("https://query.ampre.ca/odata/Media?"), true);
  assert.doesNotMatch(calls[1].url, /%24/);
  assert.match(decodeURIComponent(calls[0].url), /ContractStatus eq 'Available'/);
  assert.equal(new URL(calls[1].url).searchParams.get("$select"), "ResourceRecordKey,MediaURL,Order,PreferredPhotoYN");
  assert.equal(new URL(calls[1].url).searchParams.get("$orderby"), "Order");
  assert.doesNotMatch(calls.map((call) => call.url).join(" "), new RegExp(secret));
  assert.doesNotMatch(JSON.stringify(result), /SecretCaption|PrivateRemarks|ShowingInstructions/);
  assert.deepEqual(Object.keys(result.listings[0]), ["id", "address", "price", "bedrooms", "bathrooms", "livingArea", "propertyType", "transactionType", "city", "description", "imageUrl", "status", "soldPrice", "soldDate", "originalListPrice", "daysOnMarket", "source"]);
});

test("IDX, VOW, and Media requests use separate credentials and bounded projections", async () => {
  const idxSecret = "idx-secret";
  const vowSecret = "vow-secret";
  const mediaSecret = "media-secret";
  const calls: Array<{ url: string; authorization: string }> = [];
  const fetchMock = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, authorization: new Headers(init?.headers).get("authorization") || "" });
    if (url.includes("/odata/Media")) {
      return Response.json({ value: [
        mediaRow({ ResourceRecordKey: "T100", MediaURL: "https://images.example.test/T100.jpg" }),
        mediaRow({ ResourceRecordKey: "S100", MediaURL: "https://images.example.test/S100.jpg" }),
      ] });
    }
    const filter = new URL(url).searchParams.get("$filter") ?? "";
    return filter.includes("Closed") ? propertyResponse([validClosed]) : propertyResponse();
  }) as typeof fetch;

  const result = await fetchPublicListings({
    PROPTX_IDX_TOKEN: idxSecret,
    PROPTX_VOW_TOKEN: vowSecret,
    PROPTX_MEDIA_TOKEN: mediaSecret,
  }, fetchMock);
  assert.equal(result.mode, "live");
  assert.deepEqual(result.listings.map((listing) => listing.status), ["Active", "Sold"]);
  assert.equal(result.listings[1].soldPrice, 875000);
  assert.equal(result.listings[1].soldDate, "2026-08-01");
  assert.equal(calls[0].authorization, `Bearer ${idxSecret}`);
  assert.equal(calls[1].authorization, `Bearer ${vowSecret}`);
  assert.equal(calls.slice(2).every((call) => call.authorization === `Bearer ${mediaSecret}`), true);
  assert.equal(new URL(calls[1].url).searchParams.get("$top"), "9");
  assert.equal(new URL(calls[1].url).searchParams.get("$orderby"), "CloseDate desc,ModificationTimestamp desc");
  assert.match(new URL(calls[1].url).searchParams.get("$select") ?? "", /ClosePrice,CloseDate,OriginalListPrice,DaysOnMarket/);
  assert.doesNotMatch(calls.map((call) => call.url).join(" "), /idx-secret|vow-secret|media-secret/);
});

test("VOW consent rejection omits the row and its key from Media", async () => {
  const mediaFilters: string[] = [];
  const fetchMock = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url.includes("/odata/Media")) {
      mediaFilters.push(new URL(url).searchParams.get("$filter") ?? "");
      return Response.json({ value: [] });
    }
    const filter = new URL(url).searchParams.get("$filter") ?? "";
    return filter.includes("Closed")
      ? propertyResponse([validClosed, { ...validClosed, ListingKey: "REJECTED-SOLD", InternetEntireListingDisplayYN: false }])
      : propertyResponse();
  }) as typeof fetch;
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: "idx", PROPTX_VOW_TOKEN: "vow", PROPTX_DLA_TOKEN: "dla" }, fetchMock);
  assert.equal(result.listings.length, 2);
  assert.equal(mediaFilters.length, 1);
  assert.doesNotMatch(mediaFilters.join(" "), /REJECTED-SOLD/);
});

test("failed or empty IDX makes no VOW or Media request", async () => {
  for (const idxResponse of [new Response("no", { status: 503 }), propertyResponse([])]) {
    let calls = 0;
    const result = await fetchPublicListings({
      PROPTX_IDX_TOKEN: "idx",
      PROPTX_VOW_TOKEN: "vow",
      PROPTX_MEDIA_TOKEN: "media",
    }, (async () => { calls += 1; return idxResponse.clone(); }) as typeof fetch);
    assert.equal(result.mode, "demo");
    assert.equal(calls, 1);
  }
});

test("a VOW failure preserves active IDX listings and DLA photos", async () => {
  const fetchMock = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    if (url.includes("/odata/Media")) {
      assert.equal(new Headers(init?.headers).get("authorization"), "Bearer dla");
      return Response.json({ value: [mediaRow()] });
    }
    return (new URL(url).searchParams.get("$filter") ?? "").includes("Closed")
      ? new Response("unavailable", { status: 503 })
      : propertyResponse();
  }) as typeof fetch;
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: "idx", PROPTX_VOW_TOKEN: "vow", PROPTX_DLA_TOKEN: "dla" }, fetchMock);
  assert.equal(result.mode, "live");
  assert.equal(result.listings.length, 1);
  assert.equal(result.listings[0].imageUrl, "https://images.example.test/home.jpg");
});

test("Media credential precedence is dedicated, then DLA, then VOW, then IDX", async () => {
  const cases = [
    [{ PROPTX_MEDIA_TOKEN: "dedicated", PROPTX_DLA_TOKEN: "dla", PROPTX_VOW_TOKEN: "vow" }, "dedicated"],
    [{ PROPTX_DLA_TOKEN: "dla", PROPTX_VOW_TOKEN: "vow" }, "dla"],
    [{ PROPTX_VOW_TOKEN: "vow" }, "vow"],
    [{}, "idx"],
  ] as const;
  for (const [extra, expected] of cases) {
    const mediaAuthorizations: string[] = [];
    const fetchMock = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/odata/Media")) {
        mediaAuthorizations.push(new Headers(init?.headers).get("authorization") || "");
        return Response.json({ value: [] });
      }
      return (new URL(url).searchParams.get("$filter") ?? "").includes("Closed") ? propertyResponse([]) : propertyResponse();
    }) as typeof fetch;
    await fetchPublicListings({ PROPTX_IDX_TOKEN: "idx", ...extra }, fetchMock);
    assert.equal(mediaAuthorizations[0], `Bearer ${expected}`);
  }
});

test("one Media batch is capped at six active and six closed listings", async () => {
  const mediaUrls: string[] = [];
  const active = Array.from({ length: 9 }, (_, index) => ({ ...validRaw, ListingKey: `A${index}` }));
  const closed = Array.from({ length: 9 }, (_, index) => ({ ...validClosed, ListingKey: `S${index}` }));
  const fetchMock = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url.includes("/odata/Media")) {
      mediaUrls.push(url);
      return Response.json({ value: [] });
    }
    return (new URL(url).searchParams.get("$filter") ?? "").includes("Closed") ? propertyResponse(closed) : propertyResponse(active);
  }) as typeof fetch;
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: "idx", PROPTX_VOW_TOKEN: "vow", PROPTX_DLA_TOKEN: "dla" }, fetchMock);
  assert.equal(result.listings.length, 18);
  assert.equal(mediaUrls.length, 1);
  assert.equal(new URL(mediaUrls[0]).searchParams.get("$filter"), [...Array.from({ length: 6 }, (_, index) => `ResourceRecordKey eq 'A${index}'`), ...Array.from({ length: 6 }, (_, index) => `ResourceRecordKey eq 'S${index}'`)].join(" or "));
  assert.equal(new URL(mediaUrls[0]).searchParams.get("$top"), "1200");
});

test("media selection chooses the physical photo before its exact 960px variant", () => {
  const result = selectPreferredImages([
    mediaRow({ MediaURL: "http://images.example.test/http.jpg", PreferredPhotoYN: true, Order: 0 }),
    mediaRow({ ResourceRecordKey: "NOT-REQUESTED", MediaURL: "https://images.example.test/other.jpg" }),
    mediaRow({ MediaURL: "https://images.example.test/order-zero.jpg", PreferredPhotoYN: false, Order: 0 }),
    mediaRow({ MediaURL: "https://images.example.test/rs:fit:240:180/preferred.jpg", PreferredPhotoYN: true, Order: 2 }),
    mediaRow({ MediaURL: "https://images.example.test/rs:fit:960:720/preferred.jpg", PreferredPhotoYN: false, Order: 4 }),
    mediaRow({ MediaURL: "https://images.example.test/rs:fit:1920:1440/preferred.jpg", PreferredPhotoYN: false, Order: 4 }),
    mediaRow({ MediaURL: "https://images.example.test/rs:fit:3840:2880/preferred.jpg", PreferredPhotoYN: false, Order: 4 }),
    mediaRow({ MediaURL: "https://images.example.test/rs:fit:1920:1440/preferred-late.jpg", PreferredPhotoYN: true, Order: 9 }),
  ], ["T100"]);
  assert.deepEqual([...result], [["T100", "https://images.example.test/rs:fit:960:720/preferred.jpg"]]);
});

test("media variant fallback is smallest above, then largest below, then unknown", () => {
  const smallestAbove = selectPreferredImages([
    mediaRow({ MediaURL: "https://images.example.test/rs:fit:3840:2880/photo.jpg" }),
    mediaRow({ MediaURL: "https://images.example.test/rs:fit:1920:1440/photo.jpg" }),
  ], ["T100"]);
  assert.equal(smallestAbove.get("T100"), "https://images.example.test/rs:fit:1920:1440/photo.jpg");

  const largestBelow = selectPreferredImages([
    mediaRow({ MediaURL: "https://images.example.test/rs:fit:240:180/photo.jpg" }),
    mediaRow({ MediaURL: "https://images.example.test/rs:fit:640:480/photo.jpg" }),
  ], ["T100"]);
  assert.equal(largestBelow.get("T100"), "https://images.example.test/rs:fit:640:480/photo.jpg");

  const knownBeforeUnknown = selectPreferredImages([
    mediaRow({ MediaURL: "https://images.example.test/photo.jpg" }),
    mediaRow({ MediaURL: "https://images.example.test/rs:fit:240:180/photo.jpg" }),
  ], ["T100"]);
  assert.equal(knownBeforeUnknown.get("T100"), "https://images.example.test/rs:fit:240:180/photo.jpg");
  assert.equal(selectPreferredImages([mediaRow({ MediaURL: "https://images.example.test/photo.jpg" })], ["T100"]).get("T100"), "https://images.example.test/photo.jpg");
});

test("one-key Media batch escapes apostrophes, uses top 100, and omits rejected listing keys", async () => {
  let mediaUrl = "";
  const validWithQuote = { ...validRaw, ListingKey: "T'100" };
  const rejected = { ...validRaw, ListingKey: "REJECTED-KEY", InternetEntireListingDisplayYN: false };
  const fetchMock = (async (input: string | URL | Request) => {
    const url = String(input);
    if (url.includes("/odata/Media")) {
      mediaUrl = decodeURIComponent(url);
      return Response.json({ value: [] });
    }
    return propertyResponse([validWithQuote, rejected]);
  }) as typeof fetch;
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, fetchMock);
  assert.equal(result.mode, "live");
  assert.equal(new URL(mediaUrl).searchParams.get("$filter"), "ResourceRecordKey eq 'T''100'");
  assert.doesNotMatch(mediaUrl, /REJECTED-KEY/);
  assert.match(mediaUrl, /\$top=100/);
});

test("active-only Media batch is capped at six consent-eligible listings with global top 600", async () => {
  const mediaUrls: string[] = [];
  const records = Array.from({ length: 9 }, (_, index) => ({ ...validRaw, ListingKey: `T${index}` }));
  const fetchMock = (async (input: string | URL | Request) => {
    const url = String(input);
    if (!url.includes("/odata/Media")) return propertyResponse(records);
    mediaUrls.push(url);
    return Response.json({ value: [] });
  }) as typeof fetch;
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, fetchMock);
  assert.equal(result.mode, "live");
  assert.equal(result.listings.length, 9);
  assert.equal(mediaUrls.length, 1);
  assert.equal(new URL(mediaUrls[0]).searchParams.get("$filter"), Array.from({ length: 6 }, (_, index) => `ResourceRecordKey eq 'T${index}'`).join(" or "));
  assert.equal(new URL(mediaUrls[0]).searchParams.get("$top"), "600");
});

test("row-level Media gaps preserve photos for other requested listings", async () => {
  const second = { ...validRaw, ListingKey: "T200", UnparsedAddress: "200 Test Street" };
  const fetchMock = (async (input: string | URL | Request) => {
    const url = String(input);
    if (!url.includes("/odata/Media")) return propertyResponse([validRaw, second]);
    return Response.json({ value: [
      mediaRow({ ResourceRecordKey: "T200", MediaURL: "https://images.example.test/second.jpg" }),
      mediaRow({ ResourceRecordKey: "UNREQUESTED", MediaURL: "https://images.example.test/unrequested.jpg" }),
      mediaRow({ ResourceRecordKey: "T100", MediaURL: "http://images.example.test/invalid.jpg" }),
    ] });
  }) as typeof fetch;
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, fetchMock);
  assert.equal(result.mode, "live");
  assert.equal(result.listings[0].imageUrl, null);
  assert.equal(result.listings[1].imageUrl, "https://images.example.test/second.jpg");
});

test("Media 4xx and malformed responses preserve live listings with null images", async () => {
  for (const mediaResponse of [
    new Response("no", { status: 403 }),
    new Response("not-json", { status: 200 }),
    Response.json({ unexpected: [] }),
  ]) {
    let call = 0;
    const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, (async () => ++call === 1 ? propertyResponse() : mediaResponse.clone()) as typeof fetch);
    assert.equal(result.mode, "live");
    assert.equal(result.listings[0].address, "100 Test Street");
    assert.equal(result.listings[0].imageUrl, null);
    assert.doesNotMatch(JSON.stringify(result), new RegExp(secret));
  }
});

test("a stalled Media request aborts without downgrading live listing facts", async () => {
  let call = 0;
  const fetchMock = (async (_input: string | URL | Request, init?: RequestInit) => {
    if (++call === 1) return propertyResponse();
    return new Promise<Response>((_resolve, reject) => {
      const keepAlive = setTimeout(() => undefined, 1_000);
      init?.signal?.addEventListener("abort", () => {
        clearTimeout(keepAlive);
        reject(init.signal?.reason);
      }, { once: true });
    });
  }) as typeof fetch;
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, fetchMock, 5);
  assert.equal(result.mode, "live");
  assert.equal(result.listings[0].imageUrl, null);
});

test("invalid Property origins never receive the token", async () => {
  let called = false;
  const fetchMock = (async () => { called = true; return propertyResponse(); }) as typeof fetch;
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret, PROPTX_LISTINGS_URL: "https://evil.example/odata/Property" }, fetchMock);
  assert.equal(result.mode, "demo");
  assert.equal(called, false);
});

test("invalid Media configuration receives no token and preserves valid live listings", async () => {
  const calls: string[] = [];
  const fetchMock = (async (input: string | URL | Request) => {
    calls.push(String(input));
    return propertyResponse();
  }) as typeof fetch;
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret, PROPTX_MEDIA_URL: "https://evil.example/odata/Media" }, fetchMock);
  assert.equal(result.mode, "live");
  assert.equal(result.listings[0].imageUrl, null);
  assert.equal(calls.length, 1);
  assert.match(calls[0], /^https:\/\/query\.ampre\.ca\/odata\/Property\?/);
});

test("non-2xx and malformed Property responses fail soft without disclosure", async () => {
  const noLogs: string[] = [];
  const originalError = console.error;
  console.error = (...args: unknown[]) => { noLogs.push(args.join(" ")); };
  try {
    const failed = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, (async () => new Response(`upstream error ${secret}`, { status: 500 })) as typeof fetch);
    const malformed = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, (async () => new Response("not-json", { status: 200 })) as typeof fetch);
    assert.equal(failed.mode, "demo");
    assert.equal(malformed.mode, "demo");
    assert.deepEqual(noLogs, []);
  } finally {
    console.error = originalError;
  }
});

test("direct media helper rejects overlong keys before a request", async () => {
  let called = false;
  const result = await fetchPreferredImages([{ id: "x".repeat(129) }], secret, new URL("https://query.ampre.ca/odata/Media"), (async () => { called = true; return Response.json({ value: [] }); }) as typeof fetch, 5);
  assert.equal(called, false);
  assert.equal(result.size, 0);
});

test("direct Media batching de-duplicates keys in order and caps twelve unique keys at top 1200", async () => {
  let mediaUrl = "";
  const listings = [
    { id: "A" },
    { id: "A" },
    ...Array.from({ length: 14 }, (_, index) => ({ id: `K${index}` })),
  ];
  await fetchPreferredImages(listings, secret, new URL("https://query.ampre.ca/odata/Media"), (async (input) => {
    mediaUrl = String(input);
    return Response.json({ value: [] });
  }) as typeof fetch, 5);
  const parsed = new URL(mediaUrl);
  assert.equal(parsed.searchParams.get("$top"), "1200");
  assert.equal(parsed.searchParams.get("$filter"), ["ResourceRecordKey eq 'A'", ...Array.from({ length: 11 }, (_, index) => `ResourceRecordKey eq 'K${index}'`)].join(" or "));
});

test("stalled Property request is aborted and falls back", async () => {
  const hangingFetch = ((_input: string | URL | Request, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
    const keepAlive = setTimeout(() => undefined, 1_000);
    init?.signal?.addEventListener("abort", () => {
      clearTimeout(keepAlive);
      reject(init.signal?.reason);
    }, { once: true });
  })) as typeof fetch;
  const result = await fetchPublicListings({ PROPTX_IDX_TOKEN: secret }, hangingFetch, 5);
  assert.equal(result.mode, "demo");
});
