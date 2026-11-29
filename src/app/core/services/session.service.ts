import {computed, Injectable, signal} from '@angular/core';

export type UserRole = 'CITIZEN' | 'MODERATOR' | 'ADMIN';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

interface JwtPayload {
  sub?: number;
  role?: UserRole;
}

const TOKEN_KEY = 'access_token';
const PROFILE_KEY = 'user_profile';

@Injectable({providedIn: 'root'})
export class SessionService {
  readonly token = signal(this.readToken());
  readonly profile = signal<UserProfile | null>(this.readProfile());
  readonly role = computed(
    () => this.profile()?.role ?? this.decodeToken(this.token()).role ?? null,
  );
  readonly isAuthenticated = computed(() => this.token() !== null);
  readonly displayName = computed(() => this.profile()?.name ?? 'Minha conta');
  readonly roleLabel = computed(() => {
    switch (this.role()) {
      case 'ADMIN':
        return 'Administrador';
      case 'MODERATOR':
        return 'Moderador';
      case 'CITIZEN':
        return 'Cidadão';
      default:
        return 'Visitante';
    }
  });

  start(token: string, profile?: UserProfile, remember = false): void {
    this.clear();
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, token);
    this.token.set(token);
    if (profile) {
      storage.setItem(PROFILE_KEY, JSON.stringify(profile));
      this.profile.set(profile);
    }
  }

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(PROFILE_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(PROFILE_KEY);
    this.token.set(null);
    this.profile.set(null);
  }

  getToken(): string | null {
    return this.token();
  }

  private readToken(): string | null {
    return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
  }

  private readProfile(): UserProfile | null {
    const raw =
      localStorage.getItem(PROFILE_KEY) ?? sessionStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserProfile;
    } catch {
      return null;
    }
  }

  private decodeToken(token: string | null): JwtPayload {
    if (!token) return {};
    try {
      const payload = token.split('.')[1];
      const normalized = payload.replaceAll('-', '+').replaceAll('_', '/');
      const padded = normalized.padEnd(
        Math.ceil(normalized.length / 4) * 4,
        '=',
      );
      return JSON.parse(atob(padded)) as JwtPayload;
    } catch {
      return {};
    }
  }
}
