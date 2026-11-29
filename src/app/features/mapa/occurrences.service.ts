import {HttpClient} from '@angular/common/http';
import {Injectable, inject} from '@angular/core';
import {API_URL} from '../../core/tokens/api-url.token';

export const OCCURRENCE_STATUS_LABEL = {
  PENDING: 'Pendente',
  CONCLUDED: 'Concluída',
} as const;

export interface OccurrencePoint {
  id: number;
  latitude: number;
  longitude: number;
  status: keyof typeof OCCURRENCE_STATUS_LABEL;
}

export interface OccurrenceDetail extends OccurrencePoint {
  description: string;
  category: string;
  region: string;
  cover: string | null;
}

@Injectable({providedIn: 'root'})
export class OccurrencesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/occurrences`;

  list() {
    return this.http.get<OccurrencePoint[]>(this.url);
  }

  get(id: number) {
    return this.http.get<OccurrenceDetail>(`${this.url}/${id}`);
  }
}
