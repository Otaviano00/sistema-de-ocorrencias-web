import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {Category} from './categorias-api.service';
import {ManagedRegion, RegionVerificationLocation} from './regioes-api.service';

export interface RegistrationPreflightRequest {
  latitude: number;
  longitude: number;
  categoryId: number;
}

export interface RegistrationPreflight {
  allowed: true;
  region: ManagedRegion;
  category: Category;
  location: RegionVerificationLocation;
}

@Injectable({providedIn: 'root'})
export class RegistroOcorrenciaApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/occurrence-registration';

  preflight({latitude, longitude, categoryId}: RegistrationPreflightRequest) {
    return this.http.post<RegistrationPreflight>(`${this.baseUrl}/preflight`, {
      latitude,
      longitude,
      categoryId,
    });
  }
}
