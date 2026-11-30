import {HttpErrorResponse} from '@angular/common/http';
import {apiErrorMessage} from './api-error';

describe('apiErrorMessage', () => {
  it('returns the server message', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: {message: 'Categoria inválida.'},
    });
    expect(apiErrorMessage(error, 'Falha genérica.')).toBe(
      'Categoria inválida.',
    );
  });

  it('joins validation messages', () => {
    const error = new HttpErrorResponse({
      status: 422,
      error: {message: ['Nome obrigatório', 'Região inválida']},
    });
    expect(apiErrorMessage(error, 'Falha.')).toBe(
      'Nome obrigatório. Região inválida',
    );
  });

  it('provides actionable authorization messages', () => {
    expect(
      apiErrorMessage(new HttpErrorResponse({status: 401}), 'Falha.'),
    ).toBe('Sua sessão expirou. Entre novamente.');
    expect(
      apiErrorMessage(new HttpErrorResponse({status: 403}), 'Falha.'),
    ).toBe('Você não tem permissão para realizar esta ação.');
  });
});
