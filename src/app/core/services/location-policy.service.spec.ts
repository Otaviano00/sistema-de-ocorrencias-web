import {
  distanceInMeters,
  isWithinManualRadius,
} from './location-policy.service';

describe('location manual policy', () => {
  const origin = {latitude: -15.7939, longitude: -47.8828};

  it('allows a location inside the 10 meter radius', () => {
    expect(
      isWithinManualRadius(origin, {
        latitude: origin.latitude + 0.00005,
        longitude: origin.longitude,
      }),
    ).toBe(true);
  });

  it('rejects a location farther than 10 meters', () => {
    expect(
      isWithinManualRadius(origin, {
        latitude: origin.latitude + 0.0002,
        longitude: origin.longitude,
      }),
    ).toBe(false);
  });

  it('calculates zero meters for the same coordinates', () => {
    expect(distanceInMeters(origin, origin)).toBe(0);
  });
});
