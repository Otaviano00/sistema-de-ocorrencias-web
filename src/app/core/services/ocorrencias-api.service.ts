import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';

export interface CreateOccurrenceRequest {
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  categoryId: number;
}

export interface CreatedOccurrence {
  id: number;
  status: string;
}

@Injectable({providedIn: 'root'})
export class OcorrenciasApiService {
  private readonly http = inject(HttpClient);

  create(payload: CreateOccurrenceRequest) {
    return this.http.post<CreatedOccurrence>('/api/occurrences', payload);
  }
}
