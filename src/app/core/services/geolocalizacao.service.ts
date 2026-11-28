import {Injectable} from '@angular/core';

export type GeolocationErrorCode =
  | 'UNSUPPORTED'
  | 'PERMISSION_DENIED'
  | 'POSITION_UNAVAILABLE'
  | 'TIMEOUT'
  | 'INVALID_COORDINATES';

export interface DeviceCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number | null;
}

export type GeolocationOutcome =
  | {ok: true; coordinates: DeviceCoordinates}
  | {ok: false; code: GeolocationErrorCode};

const GEOLOCATION_TIMEOUT_MS = 8000;
const DEFENSIVE_TIMEOUT_MS = GEOLOCATION_TIMEOUT_MS + 1000;

const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: GEOLOCATION_TIMEOUT_MS,
  maximumAge: 0,
};

const POSITION_ERROR_CODES = {
  PERMISSION_DENIED: 1,
  POSITION_UNAVAILABLE: 2,
  TIMEOUT: 3,
} as const;

@Injectable({providedIn: 'root'})
export class GeolocalizacaoService {
  obterLocalizacaoAtual(): Promise<GeolocationOutcome> {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return Promise.resolve({ok: false, code: 'UNSUPPORTED'});
    }

    return new Promise(resolve => {
      const state: {
        settled: boolean;
        timer?: ReturnType<typeof setTimeout>;
      } = {settled: false};

      const finish = (outcome: GeolocationOutcome) => {
        if (state.settled) {
          return;
        }
        state.settled = true;
        clearTimeout(state.timer);
        resolve(outcome);
      };

      state.timer = setTimeout(
        () => finish({ok: false, code: 'TIMEOUT'}),
        DEFENSIVE_TIMEOUT_MS,
      );

      try {
        navigator.geolocation.getCurrentPosition(
          position => finish(this.toOutcome(position)),
          error => finish({ok: false, code: this.mapError(error)}),
          GEOLOCATION_OPTIONS,
        );
      } catch {
        finish({ok: false, code: 'POSITION_UNAVAILABLE'});
      }
    });
  }

  private toOutcome(position: GeolocationPosition): GeolocationOutcome {
    const {latitude, longitude, accuracy} = position.coords;
    const validLatitude = isValidCoordinate(latitude, 90);
    const validLongitude = isValidCoordinate(longitude, 180);

    if (!validLatitude || !validLongitude) {
      return {ok: false, code: 'INVALID_COORDINATES'};
    }

    return {
      ok: true,
      coordinates: {
        latitude,
        longitude,
        accuracy: isValidAccuracy(accuracy) ? accuracy : null,
      },
    };
  }

  private mapError(error: GeolocationPositionError): GeolocationErrorCode {
    switch (error.code) {
      case POSITION_ERROR_CODES.PERMISSION_DENIED:
        return 'PERMISSION_DENIED';
      case POSITION_ERROR_CODES.TIMEOUT:
        return 'TIMEOUT';
      default:
        return 'POSITION_UNAVAILABLE';
    }
  }
}

function isValidCoordinate(value: number, limit: number): boolean {
  return Number.isFinite(value) && value >= -limit && value <= limit;
}

function isValidAccuracy(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}
