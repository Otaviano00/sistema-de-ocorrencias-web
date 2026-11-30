import {HttpErrorResponse} from '@angular/common/http';

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) return fallback;
  if (error.status === 401) return 'Sua sessão expirou. Entre novamente.';
  if (error.status === 403)
    return 'Você não tem permissão para realizar esta ação.';
  if (error.status >= 500)
    return (
      readServerMessage(error.error) ??
      'O serviço está indisponível. Tente novamente.'
    );
  return readServerMessage(error.error) ?? fallback;
}

function readServerMessage(body: unknown): string | null {
  if (typeof body === 'object' && body !== null && 'message' in body) {
    const message = (body as {message: unknown}).message;
    if (typeof message === 'string' && message.trim()) return message.trim();
    if (Array.isArray(message)) {
      const messages = message.filter(
        (item): item is string =>
          typeof item === 'string' && item.trim() !== '',
      );
      if (messages.length) return messages.join('. ');
    }
  }
  return null;
}
