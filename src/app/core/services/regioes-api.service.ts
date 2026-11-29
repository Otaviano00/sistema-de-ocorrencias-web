import {HttpClient, HttpParams} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {API_URL} from '../tokens/api-url.token';

export interface RecognizedRegion {
  providerId: string;
  name: string;
  municipality: string | null;
  state: string | null;
}

export interface ManagedRegion extends RecognizedRegion {
  id: number;
  isActive: boolean;
}

export interface RegionVerificationLocation {
  neighborhood: string | null;
  municipality: string | null;
  state: string | null;
  displayAddress: string | null;
}

export type RegionBlockReason =
  | 'EXTERNAL_FAILURE'
  | 'LOCATION_NOT_FOUND'
  | 'INCONCLUSIVE_NEIGHBORHOOD'
  | 'REGION_NOT_ATTENDED';

export type RegionVerification =
  | {
      allowed: true;
      region: ManagedRegion;
      location: RegionVerificationLocation;
    }
  | {
      allowed: false;
      reason: RegionBlockReason;
      message: string;
      location?: RegionVerificationLocation;
    };

export interface VerificationCoordinates {
  latitude: number;
  longitude: number;
}

@Injectable({providedIn: 'root'})
export class RegioesApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_URL)}/regions`;

  list() {
    return this.http.get<ManagedRegion[]>(this.baseUrl);
  }

  search(query: string) {
    const params = new HttpParams().set('q', query);
    return this.http.get<RecognizedRegion[]>(`${this.baseUrl}/search`, {
      params,
    });
  }

  verifyCoordinates({latitude, longitude}: VerificationCoordinates) {
    return this.http.post<RegionVerification>(`${this.baseUrl}/check`, {
      latitude,
      longitude,
    });
  }

  activate(region: RecognizedRegion) {
    return this.http.post<ManagedRegion>(this.baseUrl, region);
  }

  deactivate(id: number) {
    return this.http.patch<ManagedRegion>(`${this.baseUrl}/${id}`, {
      isActive: false,
    });
  }

  reactivate(id: number) {
    return this.http.patch<ManagedRegion>(`${this.baseUrl}/${id}`, {
      isActive: true,
    });
  }
}
