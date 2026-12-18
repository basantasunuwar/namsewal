export type LatLng = { lat: number; lng: number };

/** Straight-line distance in km (haversine). */
export function distanceKm(a: LatLng, b: LatLng) {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** "1.2 km" / "350 m". */
export const kmLabel = (km: number) =>
  km < 1 ? `${Math.round(km * 100) * 10} m` : `${km.toFixed(1)} km`;

/** A Google Maps link that opens a pin at these coordinates. */
export const mapsPin = ({ lat, lng }: LatLng) =>
  `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
