import { syntheticListings, toPublicListings, toVowListings } from "../../lib/listings";

const APPROVED_ORIGIN = "https://query.ampre.ca";
const APPROVED_PATH = "/odata/Property";
const APPROVED_MEDIA_PATH = "/odata/Media";
const SELECT_FIELDS = [
  "ListingKey",
  "UnparsedAddress",
  "ListPrice",
  "LeaseAmount",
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
const VOW_SELECT_FIELDS = [
  ...SELECT_FIELDS,
  "ClosePrice",
  "CloseDate",
  "OriginalListPrice",
  "DaysOnMarket",
];

type RouteEnvironment = {
  PROPTX_IDX_TOKEN?: string;
  PROPTX_ACCESS_TOKEN?: string;
  PROPTX_VOW_TOKEN?: string;
  PROPTX_DLA_TOKEN?: string;
  PROPTX_MEDIA_TOKEN?: string;
  PROPTX_LISTINGS_URL?: string;
  PROPTX_MEDIA_URL?: string;
};

function approvedUrl(value: string | undefined, path: string): URL | null {
  try {
    const url = new URL(value || `${APPROVED_ORIGIN}${path}`);
    if (
      url.protocol !== "https:" ||
      url.origin !== APPROVED_ORIGIN ||
      url.pathname.replace(/\/$/, "") !== path ||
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

export function approvedListingsUrl(value: string | undefined): URL | null {
  return approvedUrl(value, APPROVED_PATH);
}

export function approvedMediaUrl(value: string | undefined): URL | null {
  return approvedUrl(value, APPROVED_MEDIA_PATH);
}

type RawMedia = {
  ResourceRecordKey?: unknown;
  MediaURL?: unknown;
  Order?: unknown;
  PreferredPhotoYN?: unknown;
};

function safeImageUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function mediaOrder(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return Number.MAX_SAFE_INTEGER;
}

const TARGET_IMAGE_WIDTH = 960;

function imageVariantSize(url: string): number | null {
  const match = url.match(/rs:fit:(\d+):\d+/);
  return match ? Number(match[1]) : null;
}

function betterVariant(candidate: number | null, current: number | null): boolean {
  if (candidate === null) return false;
  if (current === null) return true;
  const candidateAbove = candidate >= TARGET_IMAGE_WIDTH;
  const currentAbove = current >= TARGET_IMAGE_WIDTH;
  if (candidateAbove !== currentAbove) return candidateAbove;
  return candidateAbove ? candidate < current : candidate > current;
}

export function selectPreferredImages(rows: unknown[], requestedKeys: string[]): Map<string, string> {
  const requested = new Set(requestedKeys);
  type PhotoCandidate = { url: string; preferred: boolean; order: number; size: number | null; sequence: number };
  const grouped = new Map<string, Map<string, PhotoCandidate>>();

  rows.forEach((value, sequence) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return;
    const row = value as RawMedia;
    const key = typeof row.ResourceRecordKey === "string" ? row.ResourceRecordKey : "";
    const url = safeImageUrl(row.MediaURL);
    if (!requested.has(key) || !url) return;
    const photos = grouped.get(key) ?? new Map<string, PhotoCandidate>();
    const basePath = url.substring(url.lastIndexOf("/"));
    const size = imageVariantSize(url);
    const order = mediaOrder(row.Order);
    const preferred = row.PreferredPhotoYN === true;
    const existing = photos.get(basePath);
    if (!existing) {
      photos.set(basePath, { url, preferred, order, size, sequence });
    } else {
      if (betterVariant(size, existing.size)) {
        existing.url = url;
        existing.size = size;
      }
      existing.preferred ||= preferred;
      existing.order = Math.min(existing.order, order);
    }
    grouped.set(key, photos);
  });

  const selected = new Map<string, string>();
  for (const [key, photos] of grouped) {
    const candidates = [...photos.values()];
    candidates.sort((a, b) => Number(b.preferred) - Number(a.preferred) || a.order - b.order || a.sequence - b.sequence);
    selected.set(key, candidates[0].url);
  }
  return selected;
}

export async function fetchPreferredImages(
  listings: Array<{ id: string }>,
  token: string,
  mediaBaseUrl: URL,
  fetchImplementation: typeof fetch,
  timeoutMs: number,
): Promise<Map<string, string>> {
  const keys: string[] = [];
  const seen = new Set<string>();
  for (const listing of listings) {
    const key = listing.id;
    if (!key || key.length > 128 || seen.has(key)) continue;
    seen.add(key);
    keys.push(key);
    if (keys.length === 12) break;
  }
  if (keys.length === 0) return new Map();
  const clauses = keys.map((key) => `ResourceRecordKey eq '${key.replaceAll("'", "''")}'`);
  const filter = encodeURIComponent(clauses.join(" or "));
  const top = Math.min(keys.length * 100, 1200);
  const query = `$filter=${filter}&$select=ResourceRecordKey,MediaURL,Order,PreferredPhotoYN&$orderby=Order&$top=${top}`;
  try {
    const response = await fetchImplementation(`${mediaBaseUrl.toString()}?${query}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return new Map();
    const payload = await response.json() as { value?: unknown[] };
    return selectPreferredImages(Array.isArray(payload.value) ? payload.value : [], keys);
  } catch {
    return new Map();
  }
}

function demoPayload() {
  return { mode: "demo" as const, listings: syntheticListings };
}

function mediaToken(environment: RouteEnvironment, idxToken: string): string {
  return environment.PROPTX_MEDIA_TOKEN
    || environment.PROPTX_DLA_TOKEN
    || environment.PROPTX_VOW_TOKEN
    || idxToken;
}

async function fetchJsonValue(
  url: string,
  token: string,
  fetchImplementation: typeof fetch,
  timeoutMs: number,
): Promise<unknown[] | null> {
  try {
    const response = await fetchImplementation(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    const payload = await response.json() as { value?: unknown[] };
    return Array.isArray(payload.value) ? payload.value : null;
  } catch {
    return null;
  }
}

export async function fetchPublicListings(
  environment: RouteEnvironment,
  fetchImplementation: typeof fetch = fetch,
  timeoutMs = 8_000,
) {
  const idxToken = environment.PROPTX_IDX_TOKEN || environment.PROPTX_ACCESS_TOKEN;
  const baseUrl = approvedListingsUrl(environment.PROPTX_LISTINGS_URL);
  const mediaBaseUrl = approvedMediaUrl(environment.PROPTX_MEDIA_URL);
  if (!idxToken || !baseUrl) return demoPayload();

  const filter = encodeURIComponent("StandardStatus eq 'Active' and ContractStatus eq 'Available'");
  const url = `${baseUrl.toString()}?$top=36&$orderby=ModificationTimestamp desc&$filter=${filter}&$select=${SELECT_FIELDS.join(",")}`;
  const idxRows = await fetchJsonValue(url, idxToken, fetchImplementation, timeoutMs);
  if (!idxRows) return demoPayload();
  const activeListings = toPublicListings(idxRows, 9);
  if (activeListings.length === 0) return demoPayload();

  let closedListings = [] as ReturnType<typeof toVowListings>;
  if (environment.PROPTX_VOW_TOKEN) {
    const vowFilter = encodeURIComponent("(StandardStatus eq 'Closed' or StandardStatus eq 'Sold')");
    const vowUrl = `${baseUrl.toString()}?$top=9&$orderby=CloseDate desc,ModificationTimestamp desc&$filter=${vowFilter}&$select=${VOW_SELECT_FIELDS.join(",")}`;
    const vowRows = await fetchJsonValue(vowUrl, environment.PROPTX_VOW_TOKEN, fetchImplementation, timeoutMs);
    if (vowRows) closedListings = toVowListings(vowRows, 9);
  }

  const listings = [...activeListings, ...closedListings];
  if (!mediaBaseUrl) return { mode: "live" as const, listings };
  const resolvedMediaToken = mediaToken(environment, idxToken);
  const mediaListings = [...activeListings.slice(0, 6), ...closedListings.slice(0, 6)];
  const images = await fetchPreferredImages(mediaListings, resolvedMediaToken, mediaBaseUrl, fetchImplementation, timeoutMs);
  return {
    mode: "live" as const,
    listings: listings.map((listing) => ({
      ...listing,
      imageUrl: images.get(listing.id) ?? null,
    })),
  };
}

export async function GET() {
  const payload = await fetchPublicListings(process.env);
  return Response.json(payload, { headers: { "Cache-Control": "private, no-store" } });
}
