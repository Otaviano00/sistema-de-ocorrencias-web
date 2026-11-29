import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {API_URL} from '../tokens/api-url.token';
import {UserProfile} from './session.service';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name: string;
}

export interface LoginResponse {
  accessToken: string;
}

export interface RegisterResponse extends LoginResponse {
  user: UserProfile;
}

@Injectable({providedIn: 'root'})
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/auth`;

  login(payload: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.url}/login`, payload);
  }

  register(payload: RegisterRequest) {
    return this.http.post<RegisterResponse>(`${this.url}/register`, payload);
  }
}
