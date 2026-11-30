import {HttpClient, HttpParams} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {API_URL} from '../tokens/api-url.token';

export type StatisticsStatus = 'PENDING' | 'CONCLUDED';

export interface OccurrenceStatisticsFilters {
  from?: string;
  to?: string;
  regionId?: number;
  status?: StatisticsStatus;
}

export interface OccurrenceStatistics {
  summary: {
    total: number;
    pending: number;
    concluded: number;
    completionRate: number;
  };
  evolution: Array<{
    period: string;
    total: number;
    pending: number;
    concluded: number;
  }>;
  categories: Array<{id: number; name: string; total: number}>;
  regions: Array<{
    id: number;
    name: string;
    total: number;
    pending: number;
    concluded: number;
  }>;
}

@Injectable({providedIn: 'root'})
export class EstatisticasApiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/occurrences/statistics`;

  getStatistics(filters: OccurrenceStatisticsFilters = {}) {
    return this.http.get<OccurrenceStatistics>(this.url, {
      params: this.toParams(filters),
    });
  }

  exportPdf(filters: OccurrenceStatisticsFilters = {}) {
    return this.http.get(`${this.url}/pdf`, {
      params: this.toParams(filters),
      responseType: 'blob',
    });
  }

  private toParams(filters: OccurrenceStatisticsFilters) {
    let params = new HttpParams();
    if (filters.from) params = params.set('from', filters.from);
    if (filters.to) params = params.set('to', filters.to);
    if (filters.regionId !== undefined)
      params = params.set('regionId', filters.regionId);
    if (filters.status) params = params.set('status', filters.status);
    return params;
  }
}
