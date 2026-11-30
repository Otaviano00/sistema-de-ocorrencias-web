import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {API_URL} from '../tokens/api-url.token';

export interface CreateOccurrenceRequest {
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  categoryId: number;
  image?: File;
}

export interface OccurrenceMarker {
  id: number;
  latitude: number;
  longitude: number;
  status: 'PENDING' | 'CONCLUDED';
}

export interface OccurrenceDetail {
  id: number;
  title?: string;
  validated?: boolean;
  description: string;
  category: string;
  region: string;
  latitude: number;
  longitude: number;
  status: 'PENDING' | 'CONCLUDED';
  cover: string | null;
}

export interface CreatedOccurrence {
  id: number;
  title?: string;
  description?: string;
  categoryId?: number;
  regionId?: number;
  latitude?: number;
  longitude?: number;
  validated?: boolean;
  status: 'PENDING' | 'CONCLUDED';
  concludedAt?: string | null;
  cover?: string | null;
}

@Injectable({providedIn: 'root'})
export class OcorrenciasApiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/occurrences`;

  list() {
    return this.http.get<OccurrenceMarker[]>(this.url);
  }

  getById(id: number) {
    return this.http.get<OccurrenceDetail>(`${this.url}/${id}`);
  }

  validate(id: number) {
    return this.http.patch<CreatedOccurrence>(`${this.url}/${id}/validate`, {});
  }

  conclude(id: number) {
    return this.http.patch<CreatedOccurrence>(`${this.url}/${id}/conclude`, {});
  }

  create(payload: CreateOccurrenceRequest) {
    const {image, ...fields} = payload;
    if (!image) return this.http.post<CreatedOccurrence>(this.url, payload);

    const body = new FormData();
    for (const [name, value] of Object.entries(fields)) {
      body.append(name, String(value));
    }
    body.append('image', image, image.name);
    return this.http.post<CreatedOccurrence>(this.url, body);
  }

  coverUrl(id: number) {
    return `${this.url}/${id}/cover`;
  }
}
