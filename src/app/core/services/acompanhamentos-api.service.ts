import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {API_URL} from '../tokens/api-url.token';

export interface OccurrenceFollowUp {
  id: number;
  userId: number;
  occurrenceId: number;
  isActive: boolean;
  createdAt: string;
  occurrence: {
    id: number;
    title: string;
    status: 'PENDING' | 'CONCLUDED';
    category: {id: number; name: string};
    region: {id: number; name: string};
  };
}

@Injectable({providedIn: 'root'})
export class AcompanhamentosApiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/occurrence-follow-ups`;

  list() {
    return this.http.get<OccurrenceFollowUp[]>(this.url);
  }

  follow(occurrenceId: number) {
    return this.http.post<OccurrenceFollowUp>(
      `${this.url}/${occurrenceId}`,
      {},
    );
  }

  cancel(occurrenceId: number) {
    return this.http.delete<OccurrenceFollowUp>(`${this.url}/${occurrenceId}`);
  }
}
