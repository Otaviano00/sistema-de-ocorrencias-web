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
    vi.advanceTimersByTime(9000);

    await expect(outcome).resolves.toEqual({ok: false, code: 'TIMEOUT'});
  });

  it('ignora resposta tardia do navegador após o TIMEOUT defensivo', async () => {
    vi.useFakeTimers();
    let lateSuccess!: PositionCallback;
    stubGeolocation(success => {
      lateSuccess = success;
    });

    const outcome = service.obterLocalizacaoAtual();
    vi.advanceTimersByTime(9000);
    lateSuccess(position(0, 0));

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
