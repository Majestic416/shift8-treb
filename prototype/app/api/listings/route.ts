import { syntheticListings, toPublicListings } from "../../lib/listings";

const APPROVED_ORIGIN = "https://query.ampre.ca";
const APPROVED_PATH = "/odata/Property";
const SELECT_FIELDS = [
  "ListingKey",
  "UnparsedAddress",
  "ListPrice",
  "BedroomsTotal",
  "BathroomsTotalInteger",
  "LivingAreaRange",
  "PropertySubType",
  "PropertyType",
  "TransactionType",
  "City",
  "PublicRemarks",
  "StandardStatus",
  "ContractStatus",
  "InternetEntireListingDisplayYN",
  "InternetAddressDisplayYN",
];

type RouteEnvironment = {
  PROPTX_IDX_TOKEN?: string;
  PROPTX_ACCESS_TOKEN?: string;
  PROPTX_LISTINGS_URL?: string;
};

export function approvedListingsUrl(value: string | undefined): URL | null {
  try {
    const url = new URL(value || `${APPROVED_ORIGIN}${APPROVED_PATH}`);
    if (
      url.protocol !== "https:" ||
      url.origin !== APPROVED_ORIGIN ||
      url.pathname.replace(/\/$/, "") !== APPROVED_PATH ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) return null;
    return url;
  } catch {
    return null;
  }
}

function demoPayload() {
  return { mode: "demo" as const, listings: syntheticListings };
}

export async function fetchPublicListings(
  environment: RouteEnvironment,
  fetchImplementation: typeof fetch = fetch,
  timeoutMs = 8_000,
) {
  const token = environment.PROPTX_IDX_TOKEN || environment.PROPTX_ACCESS_TOKEN;
  const baseUrl = approvedListingsUrl(environment.PROPTX_LISTINGS_URL);
  if (!token || !baseUrl) return demoPayload();

  const filter = encodeURIComponent("StandardStatus eq 'Active' and ContractStatus eq 'Available'");
  const url = `${baseUrl.toString()}?$top=36&$orderby=ModificationTimestamp desc&$filter=${filter}&$select=${SELECT_FIELDS.join(",")}`;

  try {
    const response = await fetchImplementation(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return demoPayload();
    const payload = await response.json() as { value?: unknown[] };
    const listings = toPublicListings(Array.isArray(payload.value) ? payload.value : [], 9);
    return listings.length > 0 ? { mode: "live" as const, listings } : demoPayload();
  } catch {
    return demoPayload();
  }
}

export async function GET() {
  const payload = await fetchPublicListings(process.env);
  return Response.json(payload, { headers: { "Cache-Control": "private, no-store" } });
}
