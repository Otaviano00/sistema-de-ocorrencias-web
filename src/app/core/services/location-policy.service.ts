export interface Coordinates {
  latitude: number;
  longitude: number;
}

export const MANUAL_LOCATION_RADIUS_METERS = 10;
const EARTH_RADIUS_METERS = 6_371_000;

export function distanceInMeters(from: Coordinates, to: Coordinates): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitude) *
      Math.cos(toLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(haversine));
}

export function isWithinManualRadius(
  current: Coordinates,
  selected: Coordinates,
): boolean {
  return distanceInMeters(current, selected) <= MANUAL_LOCATION_RADIUS_METERS;
}
