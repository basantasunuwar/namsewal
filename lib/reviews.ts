/**
 * Live Google ratings and reviews for each branch, loaded on the server from
 * the Google Places API (New) and cached for a day. Nothing is ever invented:
 * without GOOGLE_PLACES_API_KEY (or if Google can't find the bakery) this
 * returns null for that branch and the UI shows a "review us" card instead.
 *
 * Server-only: the API key must never reach the browser.
 */
import { branches, type Branch, type BranchId } from "@/data/branches";

export type GoogleReview = {
  rating: number;
  text: string;
  when: string; // "2 months ago" (as Google phrases it)
  publishTime?: string;
  author: string;
  authorUri?: string;
  authorPhoto?: string;
  uri?: string;
  branch: BranchId;
  city: string;
};

export type BranchRating = {
  branch: BranchId;
  city: string;
  name: string;
  rating: number;
  count: number;
  mapsUri?: string;
  writeReviewUri?: string;
  reviews: GoogleReview[];
};

const API = "https://places.googleapis.com/v1";
const DAY = 60 * 60 * 24;

type PlaceReview = {
  rating?: number;
  text?: { text?: string };
  originalText?: { text?: string };
  relativePublishTimeDescription?: string;
  publishTime?: string;
  googleMapsUri?: string;
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
};

async function findPlaceId(b: Branch, key: string) {
  if (b.googlePlaceId) return b.googlePlaceId;
  const res = await fetch(`${API}/places:searchText`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id,places.displayName",
    },
    body: JSON.stringify({
      textQuery: `Namsewal Bakery ${b.city}`,
      ...(b.geo && {
        locationBias: {
          circle: {
            center: { latitude: b.geo.lat, longitude: b.geo.lng },
            radius: 3000,
          },
        },
      }),
    }),
    next: { revalidate: DAY },
  });
  if (!res.ok) return undefined;
  const data = (await res.json()) as {
    places?: { id: string; displayName?: { text?: string } }[];
  };
  // Only accept a result that really is Namsewal: never show another shop.
  return data.places?.find((p) =>
    p.displayName?.text?.toLowerCase().includes("namsewal"),
  )?.id;
}

async function branchRating(
  b: Branch,
  key: string,
): Promise<BranchRating | null> {
  const id = await findPlaceId(b, key);
  if (!id) return null;
  const res = await fetch(`${API}/places/${id}`, {
    headers: {
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask":
        "id,displayName,rating,userRatingCount,googleMapsUri,reviews",
    },
    next: { revalidate: DAY },
  });
  if (!res.ok) return null;
  const p = (await res.json()) as {
    rating?: number;
    userRatingCount?: number;
    googleMapsUri?: string;
    reviews?: PlaceReview[];
  };
  if (!p.rating || !p.userRatingCount) return null;
  return {
    branch: b.id,
    city: b.city,
    name: b.name,
    rating: p.rating,
    count: p.userRatingCount,
    mapsUri: p.googleMapsUri ?? b.mapUrl,
    writeReviewUri: `https://search.google.com/local/writereview?placeid=${id}`,
    reviews: (p.reviews ?? [])
      .map((r) => ({
        rating: r.rating ?? 0,
        text: (r.originalText?.text ?? r.text?.text ?? "").trim(),
        when: r.relativePublishTimeDescription ?? "",
        publishTime: r.publishTime,
        author: r.authorAttribution?.displayName ?? "Google user",
        authorUri: r.authorAttribution?.uri,
        authorPhoto: r.authorAttribution?.photoUri,
        uri: r.googleMapsUri,
        branch: b.id,
        city: b.city,
      }))
      .filter((r) => r.text),
  };
}

export async function getGoogleRatings(): Promise<
  { branch: Branch; data: BranchRating | null }[]
> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  return Promise.all(
    branches.map(async (branch) => ({
      branch,
      data: key ? await branchRating(branch, key).catch(() => null) : null,
    })),
  );
}
