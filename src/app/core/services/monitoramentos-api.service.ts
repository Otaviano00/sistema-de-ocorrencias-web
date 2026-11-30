import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {API_URL} from '../tokens/api-url.token';
import {Category} from './categorias-api.service';
import {ManagedRegion} from './regioes-api.service';

export interface Monitoring {
  id: number;
  userId?: number;
  regionId: number | null;
  categoryId: number | null;
  occurrenceId?: number | null;
  isActive: boolean;
  createdAt?: string;
  region?: ManagedRegion | null;
  category?: Category | null;
}

export interface CreateMonitoringRequest {
  regionId?: number;
  categoryId?: number;
}

@Injectable({providedIn: 'root'})
export class MonitoramentosApiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/monitorings`;

  list() {
    return this.http.get<Monitoring[]>(this.url);
  }

  getById(id: number) {
    return this.http.get<Monitoring>(`${this.url}/${id}`);
  }

  create(payload: CreateMonitoringRequest) {
    return this.http.post<Monitoring>(this.url, payload);
  }

  cancel(id: number) {
    return this.http.delete<Monitoring>(`${this.url}/${id}`);
  }
}
