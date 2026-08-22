export const LISTING_RESPONSE_FIELDS = [
  "id",
  "address",
  "price",
  "bedrooms",
  "bathrooms",
  "livingArea",
  "propertyType",
  "transactionType",
  "city",
  "description",
  "imageUrl",
  "status",
  "soldPrice",
  "soldDate",
  "originalListPrice",
  "daysOnMarket",
  "source",
] as const;

export type PublicListing = {
  id: string;
  address: string;
  price: number;
  bedrooms: number | null;
  bathrooms: number | null;
  livingArea: string | null;
  propertyType: string;
  transactionType: string;
  city: string;
  description: string;
  imageUrl: string | null;
  status: "Active" | "Sold" | "Leased";
  soldPrice: number | null;
  soldDate: string | null;
  originalListPrice: number | null;
  daysOnMarket: number | null;
  source: "proptx" | "synthetic";
};

type RawListing = Record<string, unknown>;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function number(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value.replace(/[^0-9.-]/g, ""));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function normalizedConsent(value: unknown): boolean | null {
  if (value === true || value === 1) return true;
  if (value === false || value === 0) return false;
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  if (["true", "yes", "y", "1"].includes(normalized)) return true;
  if (["false", "no", "n", "0"].includes(normalized)) return false;
  return null;
}

function eligibleForIdxDisplay(raw: RawListing): boolean {
  if (text(raw.StandardStatus).toLowerCase() !== "active") return false;
  if (text(raw.ContractStatus).toLowerCase() !== "available") return false;
  return normalizedConsent(raw.InternetEntireListingDisplayYN) === true;
}

function publicAddress(raw: RawListing): string {
  if (normalizedConsent(raw.InternetAddressDisplayYN) !== true) {
    return "Address withheld by seller";
  }
  return text(raw.UnparsedAddress) || "Address not provided";
}

function normalizeActiveListing(raw: RawListing): PublicListing | null {
  if (!eligibleForIdxDisplay(raw)) return null;

  const id = text(raw.ListingKey) || text(raw.ListingId);
  if (!id) return null;
  const transactionType = text(raw.TransactionType) || "For Sale";
  const price = transactionType.toLowerCase().includes("lease")
    ? number(raw.LeaseAmount) ?? number(raw.ListPrice)
    : number(raw.ListPrice);

  return {
    id,
    address: publicAddress(raw),
    price: price ?? 0,
    bedrooms: number(raw.BedroomsTotal),
    bathrooms: number(raw.BathroomsTotalInteger),
    livingArea: text(raw.LivingAreaRange) || (number(raw.LivingArea) ? `${number(raw.LivingArea)} sq ft` : null),
    propertyType: text(raw.PropertySubType) || text(raw.PropertyType) || "Residential",
    transactionType,
    city: text(raw.City) || "Toronto",
    description: text(raw.PublicRemarks).slice(0, 420),
    imageUrl: null,
    status: "Active",
    soldPrice: null,
    soldDate: null,
    originalListPrice: null,
    daysOnMarket: null,
    source: "proptx",
  };
}

function normalizeClosedListing(raw: RawListing): PublicListing | null {
  const standardStatus = text(raw.StandardStatus).toLowerCase();
  if (!['closed', 'sold'].includes(standardStatus)) return null;
  if (normalizedConsent(raw.InternetEntireListingDisplayYN) !== true) return null;

  const id = text(raw.ListingKey) || text(raw.ListingId);
  if (!id) return null;
  const transactionType = text(raw.TransactionType) || "For Sale";
  const isLease = transactionType.toLowerCase().includes("lease");
  const soldPrice = number(raw.ClosePrice) ?? number(raw.SoldPrice);
  if (soldPrice === null || soldPrice <= 0) return null;
  const price = isLease
    ? number(raw.LeaseAmount) ?? number(raw.ListPrice)
    : number(raw.ListPrice);

  return {
    id,
    address: publicAddress(raw),
    price: price ?? 0,
    bedrooms: number(raw.BedroomsTotal),
    bathrooms: number(raw.BathroomsTotalInteger),
    livingArea: text(raw.LivingAreaRange) || (number(raw.LivingArea) ? `${number(raw.LivingArea)} sq ft` : null),
    propertyType: text(raw.PropertySubType) || text(raw.PropertyType) || "Residential",
    transactionType,
    city: text(raw.City) || "Toronto",
    description: text(raw.PublicRemarks).slice(0, 420),
    imageUrl: null,
    status: isLease ? "Leased" : "Sold",
    soldPrice,
    soldDate: text(raw.CloseDate) || text(raw.SoldDate) || null,
    originalListPrice: number(raw.OriginalListPrice),
    daysOnMarket: number(raw.DaysOnMarket),
    source: "proptx",
  };
}

export function toPublicListings(rawListings: unknown[], limit = 9): PublicListing[] {
  const safeLimit = Math.max(0, Math.min(12, Math.trunc(limit)));
  return rawListings
    .filter((item): item is RawListing => Boolean(item) && typeof item === "object" && !Array.isArray(item))
    .map(normalizeActiveListing)
    .filter((item): item is PublicListing => item !== null)
    .slice(0, safeLimit);
}

export function toVowListings(rawListings: unknown[], limit = 9): PublicListing[] {
  const safeLimit = Math.max(0, Math.min(9, Math.trunc(limit)));
  return rawListings
    .filter((item): item is RawListing => Boolean(item) && typeof item === "object" && !Array.isArray(item))
    .map(normalizeClosedListing)
    .filter((item): item is PublicListing => item !== null)
    .slice(0, safeLimit);
}

export const syntheticListings: PublicListing[] = [
  {
    id: "DEMO-001",
    address: "18 Harbourline Ave · Suite 3204",
    price: 1248000,
    bedrooms: 3,
    bathrooms: 2,
    livingArea: "1,080 sq ft",
    propertyType: "Condo Apartment",
    transactionType: "For Sale",
    city: "Toronto",
    description: "A wholly synthetic waterfront residence created for this interface preview.",
    imageUrl: null,
    status: "Active",
    soldPrice: null,
    soldDate: null,
    originalListPrice: null,
    daysOnMarket: null,
    source: "synthetic",
  },
  {
    id: "DEMO-002",
    address: "74 Linden Park Road",
    price: 2395000,
    bedrooms: 4,
    bathrooms: 4,
    livingArea: "2,420 sq ft",
    propertyType: "Detached",
    transactionType: "For Sale",
    city: "Toronto",
    description: "A fictional tree-lined family home used only to demonstrate the listing explorer.",
    imageUrl: null,
    status: "Active",
    soldPrice: null,
    soldDate: null,
    originalListPrice: null,
    daysOnMarket: null,
    source: "synthetic",
  },
  {
    id: "DEMO-003",
    address: "9 Foundry Lane · Loft 214",
    price: 899000,
    bedrooms: 2,
    bathrooms: 2,
    livingArea: "940 sq ft",
    propertyType: "Loft",
    transactionType: "For Sale",
    city: "Toronto",
    description: "A fictional brick-and-beam loft used as safe placeholder content for the prototype.",
    imageUrl: null,
    status: "Active",
    soldPrice: null,
    soldDate: null,
    originalListPrice: null,
    daysOnMarket: null,
    source: "synthetic",
  },
  {
    id: "DEMO-004",
    address: "120 Orchard Works · Suite 607",
    price: 4100,
    bedrooms: 2,
    bathrooms: 2,
    livingArea: "1,120 sq ft",
    propertyType: "Condo Apartment",
    transactionType: "For Lease",
    city: "Toronto",
    description: "A synthetic rental record that exercises the lease filter without using listing data.",
    imageUrl: null,
    status: "Active",
    soldPrice: null,
    soldDate: null,
    originalListPrice: null,
    daysOnMarket: null,
    source: "synthetic",
  },
];
