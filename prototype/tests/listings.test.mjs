import assert from "node:assert/strict";
import test from "node:test";
import { LISTING_RESPONSE_FIELDS, normalizedConsent, toPublicListings } from "../app/lib/listings.ts";

const valid = {
  ListingKey: "X100",
  StandardStatus: "Active",
  ContractStatus: "Available",
  InternetEntireListingDisplayYN: true,
  InternetAddressDisplayYN: true,
  UnparsedAddress: "100 Test Street",
  ListPrice: 900000,
  BedroomsTotal: 2,
  BathroomsTotalInteger: 2,
  LivingAreaRange: "900-999",
  PropertySubType: "Condo Apartment",
  TransactionType: "For Sale",
  City: "Toronto",
  PublicRemarks: "Public copy",
  PrivateRemarks: "must never escape",
  ShowingInstructions: "must never escape",
};

test("consent normalization accepts explicit known values only", () => {
  for (const value of [true, 1, "true", "YES", "y", "1"]) assert.equal(normalizedConsent(value), true);
  for (const value of [false, 0, "false", "NO", "n", "0"]) assert.equal(normalizedConsent(value), false);
  for (const value of [undefined, null, "", "perhaps", 2, {}, []]) assert.equal(normalizedConsent(value), null);
});

test("whole-listing consent fails closed for false, missing, null, and malformed values", () => {
  for (const value of [false, undefined, null, "maybe"]) {
    assert.deepEqual(toPublicListings([{ ...valid, InternetEntireListingDisplayYN: value }]), []);
  }
});

test("only active and available records are eligible", () => {
  const variants = [
    { ...valid, ListingKey: "pending", StandardStatus: "Pending" },
    { ...valid, ListingKey: "closed", StandardStatus: "Closed" },
    { ...valid, ListingKey: "sold", StandardStatus: "Sold" },
    { ...valid, ListingKey: "unavailable", ContractStatus: "Unavailable" },
    { ...valid, ListingKey: "missing-contract", ContractStatus: undefined },
    { ...valid, ListingKey: "null-contract", ContractStatus: null },
    { ...valid, ListingKey: "empty-contract", ContractStatus: "" },
    { ...valid, ListingKey: "pending-contract", ContractStatus: "Pending" },
    { ...valid, ListingKey: "expired-contract", ContractStatus: "Expired" },
    { ...valid, ListingKey: "malformed-contract", ContractStatus: "probably" },
  ];
  assert.deepEqual(toPublicListings(variants), []);
});

test("address consent fails closed while the listing remains displayable", () => {
  for (const value of [false, undefined, null, "maybe"]) {
    const [listing] = toPublicListings([{ ...valid, InternetAddressDisplayYN: value }]);
    assert.equal(listing.address, "Address withheld by seller");
  }
});

test("projection uses PublicRemarks and returns only the strict browser allowlist", () => {
  const [listing] = toPublicListings([valid]);
  assert.equal(listing.description, "Public copy");
  assert.deepEqual(Object.keys(listing), [...LISTING_RESPONSE_FIELDS]);
  assert.equal("PrivateRemarks" in listing, false);
  assert.equal("ShowingInstructions" in listing, false);
});

test("response cap is bounded at twelve", () => {
  const records = Array.from({ length: 30 }, (_, index) => ({ ...valid, ListingKey: `X${index}` }));
  assert.equal(toPublicListings(records, 99).length, 12);
  assert.equal(toPublicListings(records, 4).length, 4);
});
