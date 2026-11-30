import {TestBed} from '@angular/core/testing';
import {GeolocalizacaoService} from './geolocalizacao.service';

type PositionCallback = (position: GeolocationPosition) => void;
type PositionErrorCallback = (error: GeolocationPositionError) => void;

describe('GeolocalizacaoService', () => {
  let service: GeolocalizacaoService;
  let originalGeolocation: PropertyDescriptor | undefined;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GeolocalizacaoService);
    originalGeolocation = Object.getOwnPropertyDescriptor(
      navigator,
      'geolocation',
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    if (originalGeolocation) {
      Object.defineProperty(navigator, 'geolocation', originalGeolocation);
    } else {
      Reflect.deleteProperty(navigator, 'geolocation');
    }
  });

  function stubGeolocation(
    getCurrentPosition: (
      success: PositionCallback,
      error: PositionErrorCallback,
      options?: PositionOptions,
    ) => void,
  ) {
    Object.defineProperty(navigator, 'geolocation', {
      value: {getCurrentPosition},
      configurable: true,
    });
  }

  function position(
    latitude: number,
    longitude: number,
    accuracy = 10,
  ): GeolocationPosition {
    return {coords: {latitude, longitude, accuracy}} as GeolocationPosition;
  }

  it('retorna as coordenadas e solicita captura precisa', async () => {
    const getCurrentPosition = vi.fn((success: PositionCallback) =>
      success(position(-15.7939, -47.8828, 12)),
    );
    stubGeolocation(getCurrentPosition);

    await expect(service.obterLocalizacaoAtual()).resolves.toEqual({
      ok: true,
      coordinates: {latitude: -15.7939, longitude: -47.8828, accuracy: 12},
    });
    expect(getCurrentPosition).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      {enableHighAccuracy: true, timeout: 8000, maximumAge: 0},
    );
  });

  it.each([
    [1, 'PERMISSION_DENIED'],
    [2, 'POSITION_UNAVAILABLE'],
    [3, 'TIMEOUT'],
    [4, 'POSITION_UNAVAILABLE'],
  ] as const)('mapeia o erro %i para %s', async (code, expected) => {
    stubGeolocation((_success, error) =>
      error({code} as GeolocationPositionError),
    );

    await expect(service.obterLocalizacaoAtual()).resolves.toEqual({
      ok: false,
      code: expected,
    });
  });

  it.each([2, 3])(
    'tenta a captura sem alta precisão após o erro %i',
    async code => {
      const getCurrentPosition = vi.fn(
        (
          success: PositionCallback,
          error: PositionErrorCallback,
          options?: PositionOptions,
        ) => {
          if (options?.enableHighAccuracy) {
            error({code} as GeolocationPositionError);
          } else {
            success(position(-15.7939, -47.8828, 40));
          }
        },
      );
      stubGeolocation(getCurrentPosition);

      await expect(service.obterLocalizacaoAtual()).resolves.toEqual({
        ok: true,
        coordinates: {latitude: -15.7939, longitude: -47.8828, accuracy: 40},
      });
      expect(getCurrentPosition).toHaveBeenNthCalledWith(
        2,
        expect.any(Function),
        expect.any(Function),
        {enableHighAccuracy: false, timeout: 5000, maximumAge: 0},
      );
    },
  );

  it('não repete a solicitação quando a permissão é negada', async () => {
    const getCurrentPosition = vi.fn(
      (_success: PositionCallback, error: PositionErrorCallback) =>
        error({code: 1} as GeolocationPositionError),
    );
    stubGeolocation(getCurrentPosition);

    await expect(service.obterLocalizacaoAtual()).resolves.toEqual({
      ok: false,
      code: 'PERMISSION_DENIED',
    });
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
  });

  it('informa navegador sem suporte quando não há geolocalização', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      value: undefined,
      configurable: true,
    });

    await expect(service.obterLocalizacaoAtual()).resolves.toEqual({
      ok: false,
      code: 'UNSUPPORTED',
    });
  });

  it('resolve TIMEOUT quando o navegador não responde', async () => {
    vi.useFakeTimers();
    stubGeolocation(() => {});

    const outcome = service.obterLocalizacaoAtual();
    await vi.advanceTimersByTimeAsync(15000);

    await expect(outcome).resolves.toEqual({ok: false, code: 'TIMEOUT'});
  });

  it('ignora resposta tardia do navegador após o TIMEOUT defensivo', async () => {
    vi.useFakeTimers();
    const callbacks: PositionCallback[] = [];
    stubGeolocation(success => {
      callbacks.push(success);
    });

    const outcome = service.obterLocalizacaoAtual();
    await vi.advanceTimersByTimeAsync(9000);
    callbacks[0](position(0, 0));
    await vi.advanceTimersByTimeAsync(6000);

    await expect(outcome).resolves.toEqual({ok: false, code: 'TIMEOUT'});
  });

  it('limpa o timer defensivo após uma resposta', async () => {
    vi.useFakeTimers();
    stubGeolocation(success => success(position(0, 0)));

    await service.obterLocalizacaoAtual();

    expect(vi.getTimerCount()).toBe(0);
  });

  it('trata exceção síncrona do navegador como indisponibilidade', async () => {
    stubGeolocation(() => {
      throw new Error('permissions policy');
    });

    await expect(service.obterLocalizacaoAtual()).resolves.toEqual({
      ok: false,
      code: 'POSITION_UNAVAILABLE',
    });
  });

  it.each([
    [Number.NaN, 0],
    [Number.POSITIVE_INFINITY, 0],
    [91, 0],
    [0, 181],
  ])('rejeita coordenadas inválidas (%s, %s)', async (latitude, longitude) => {
    stubGeolocation(success => success(position(latitude, longitude)));

    await expect(service.obterLocalizacaoAtual()).resolves.toEqual({
      ok: false,
      code: 'INVALID_COORDINATES',
    });
  });

  it.each([
    [0, 0],
    [90, 180],
    [-90, -180],
  ])('aceita coordenadas nos limites (%s, %s)', async (latitude, longitude) => {
    stubGeolocation(success => success(position(latitude, longitude, 0)));

    await expect(service.obterLocalizacaoAtual()).resolves.toEqual({
      ok: true,
      coordinates: {latitude, longitude, accuracy: 0},
    });
  });

  it('normaliza precisão inválida para nulo', async () => {
    stubGeolocation(success => success(position(0, 0, Number.NaN)));

    await expect(service.obterLocalizacaoAtual()).resolves.toEqual({
      ok: true,
      coordinates: {latitude: 0, longitude: 0, accuracy: null},
    });
  });
});
