import {HttpErrorResponse} from '@angular/common/http';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideRouter, Router} from '@angular/router';
import {of, Subject, throwError} from 'rxjs';
import {
  CategoriasApiService,
  Category,
} from '../../core/services/categorias-api.service';
import {
  GeolocalizacaoService,
  GeolocationOutcome,
} from '../../core/services/geolocalizacao.service';
import {
  RegioesApiService,
  RegionVerification,
} from '../../core/services/regioes-api.service';
import {OcorrenciasApiService} from '../../core/services/ocorrencias-api.service';
import {RegistroOcorrenciaApiService} from '../../core/services/registro-ocorrencia-api.service';
import {RegistrarOcorrenciaPageComponent} from './registrar-ocorrencia.component';

describe('RegistrarOcorrenciaPageComponent', () => {
  let fixture: ComponentFixture<RegistrarOcorrenciaPageComponent>;
  let component: RegistrarOcorrenciaPageComponent;
  let router: Router;
  const geolocalizacao = {obterLocalizacaoAtual: vi.fn()};
  const regioes = {verifyCoordinates: vi.fn()};
  const categoriasApi = {listActive: vi.fn()};
  const registroApi = {preflight: vi.fn()};
  const ocorrenciasApi = {create: vi.fn()};

  const activeCategories: Category[] = [
    {id: 3, name: 'Drenagem', isActive: true},
    {id: 5, name: 'Iluminação', isActive: true},
  ];

  const located: GeolocationOutcome = {
    ok: true,
    coordinates: {latitude: -15.7939, longitude: -47.8828, accuracy: 8},
  };

  const verifiedLocation = {
    neighborhood: 'Asa Norte',
    municipality: 'Brasília',
    state: 'Distrito Federal',
    displayAddress: 'Asa Norte, Brasília - DF',
  };

  const allowedVerification: RegionVerification = {
    allowed: true,
    region: {
      id: 1,
      providerId: '123',
      name: 'Asa Norte',
      municipality: 'Brasília',
      state: 'Distrito Federal',
      isActive: true,
    },
    location: verifiedLocation,
  };

  const blockedVerification: RegionVerification = {
    allowed: false,
    reason: 'REGION_NOT_ATTENDED',
    message: 'O bairro não está atendido ou a região está inativa.',
    location: {...verifiedLocation, neighborhood: 'Lago Sul'},
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    geolocalizacao.obterLocalizacaoAtual.mockResolvedValue(located);
    regioes.verifyCoordinates.mockReturnValue(of(allowedVerification));
    categoriasApi.listActive.mockReturnValue(of(activeCategories));
    registroApi.preflight.mockReturnValue(
      of({
        allowed: true,
        region: allowedVerification.region,
        category: activeCategories[0],
        location: verifiedLocation,
      }),
    );
    ocorrenciasApi.create.mockReturnValue(of({id: 9, status: 'PENDING'}));

    await TestBed.configureTestingModule({
      imports: [RegistrarOcorrenciaPageComponent],
      providers: [
        provideRouter([]),
        {provide: GeolocalizacaoService, useValue: geolocalizacao},
        {provide: RegioesApiService, useValue: regioes},
        {provide: CategoriasApiService, useValue: categoriasApi},
        {provide: RegistroOcorrenciaApiService, useValue: registroApi},
        {provide: OcorrenciasApiService, useValue: ocorrenciasApi},
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(RegistrarOcorrenciaPageComponent);
    component = fixture.componentInstance;
  });

  async function render() {
    fixture.detectChanges();
    await Promise.resolve();
    fixture.detectChanges();
  }

  function element(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function findButton(label: string): HTMLButtonElement | undefined {
    return Array.from(element().querySelectorAll('button')).find(button =>
      button.textContent?.includes(label),
    );
  }

  function submitButton(): HTMLButtonElement {
    const button = element().querySelector('button[type="submit"]');
    if (!button) {
      throw new Error('Botão de confirmação não encontrado');
    }
    return button as HTMLButtonElement;
  }

  it('captura a localização ao abrir e libera a confirmação', async () => {
    await render();

    expect(geolocalizacao.obterLocalizacaoAtual).toHaveBeenCalledTimes(1);
    expect(component.location().status).toBe('located');
    expect(component.location().coordsText).toContain('-15.79390');
    expect(submitButton().disabled).toBe(false);
  });

  it('mantém a confirmação bloqueada enquanto captura', async () => {
    let resolveOutcome!: (outcome: GeolocationOutcome) => void;
    geolocalizacao.obterLocalizacaoAtual.mockReturnValue(
      new Promise(resolve => {
        resolveOutcome = resolve;
      }),
    );

    fixture.detectChanges();

    expect(component.location().status).toBe('loading');
    expect(submitButton().disabled).toBe(true);
    expect(findButton('Tentar novamente')).toBeUndefined();

    resolveOutcome(located);
    await Promise.resolve();
    fixture.detectChanges();

    expect(component.location().status).toBe('located');
    expect(submitButton().disabled).toBe(false);
  });

  it.each([
    ['PERMISSION_DENIED', 'negada'],
    ['POSITION_UNAVAILABLE', 'GPS'],
    ['TIMEOUT', 'demorou'],
    ['UNSUPPORTED', 'suporte'],
    ['INVALID_COORDINATES', 'inválidas'],
  ] as const)('mostra a mensagem do erro %s', async (code, fragment) => {
    geolocalizacao.obterLocalizacaoAtual.mockResolvedValue({ok: false, code});

    await render();

    expect(component.location().status).toBe('error');
    expect(component.location().errorMessage).toContain(fragment);
    expect(submitButton().disabled).toBe(true);
  });

  it('bloqueia a confirmação quando a permissão é negada', async () => {
    geolocalizacao.obterLocalizacaoAtual.mockResolvedValue({
      ok: false,
      code: 'PERMISSION_DENIED',
    });

    await render();

    expect(findButton('Tentar novamente')).toBeTruthy();
    expect(element().textContent).toContain('Permissão de localização negada');

    component.openConfirmModal(new Event('submit'));
    expect(component.showConfirmModal()).toBe(false);
  });

  it('trata rejeição inesperada do serviço sem travar a tela', async () => {
    geolocalizacao.obterLocalizacaoAtual.mockRejectedValue(
      new Error('unexpected'),
    );

    await render();

    expect(component.location().status).toBe('error');
    expect(submitButton().disabled).toBe(true);
    expect(findButton('Tentar novamente')).toBeTruthy();
  });

  it('permite tentar novamente após uma falha', async () => {
    geolocalizacao.obterLocalizacaoAtual.mockResolvedValueOnce({
      ok: false,
      code: 'TIMEOUT',
    });

    await render();
    expect(component.location().status).toBe('error');

    findButton('Tentar novamente')?.click();
    await Promise.resolve();
    fixture.detectChanges();

    expect(geolocalizacao.obterLocalizacaoAtual).toHaveBeenCalledTimes(2);
    expect(component.location().status).toBe('located');
    expect(submitButton().disabled).toBe(false);
  });

  it('volta a bloquear quando a atualização falha', async () => {
    await render();
    expect(submitButton().disabled).toBe(false);

    geolocalizacao.obterLocalizacaoAtual.mockResolvedValueOnce({
      ok: false,
      code: 'POSITION_UNAVAILABLE',
    });
    findButton('Atualizar localização')?.click();
    await Promise.resolve();
    fixture.detectChanges();

    expect(component.location().status).toBe('error');
    expect(submitButton().disabled).toBe(true);
  });

  it('mostra a revisão e cria somente após a confirmação do servidor', async () => {
    await render();
    component.titulo.set('Buraco na via');
    component.descricao.set('Próximo ao semáforo.');

    component.openConfirmModal(new Event('submit'));
    fixture.detectChanges();
    expect(component.showConfirmModal()).toBe(true);
    expect(element().querySelector('[role="dialog"]')?.textContent).toContain(
      'Lat -15.79390',
    );
    expect(ocorrenciasApi.create).not.toHaveBeenCalled();

    component.confirmRegistration();

    expect(ocorrenciasApi.create).toHaveBeenCalledExactlyOnceWith({
      title: 'Buraco na via',
      description: 'Próximo ao semáforo.',
      latitude: -15.7939,
      longitude: -47.8828,
      categoryId: 3,
    });
    expect(component.registroConfirmado()).toEqual({id: 9, status: 'PENDING'});
    expect(router.navigate).toHaveBeenCalledWith(['/mapa', 9]);
    expect(component.showConfirmModal()).toBe(false);
  });

  it('bloqueia um segundo envio enquanto a confirmação está pendente', async () => {
    const pending = new Subject<{id: number; status: string}>();
    ocorrenciasApi.create.mockReturnValue(pending);
    await render();
    component.openConfirmModal(new Event('submit'));
    fixture.detectChanges();

    component.confirmRegistration();
    component.confirmRegistration();
    fixture.detectChanges();

    expect(ocorrenciasApi.create).toHaveBeenCalledTimes(1);
    expect(component.registrationPending()).toBe(true);
  });

  it('mantém a revisão aberta e não anuncia sucesso quando o POST falha', async () => {
    ocorrenciasApi.create.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 401,
            error: {message: 'Sessão inválida.'},
          }),
      ),
    );
    await render();
    component.openConfirmModal(new Event('submit'));

    component.confirmRegistration();
    fixture.detectChanges();

    expect(component.registroConfirmado()).toBeNull();
    expect(component.showConfirmModal()).toBe(true);
    expect(component.registrationError()).toBe(
      'Sua sessão expirou. Entre novamente.',
    );
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('uses a manual point within 10 meters for preflight and creation', async () => {
    await render();
    component.openManualPicker();
    expect(component.manualPickerOpen()).toBe(true);

    const manual = {
      latitude: -15.79395,
      longitude: -47.88282,
    };
    component.selectManualLocation(manual);
    component.openConfirmModal(new Event('submit'));
    fixture.detectChanges();
    expect(element().querySelector('[role="dialog"]')?.textContent).toContain(
      'Lat -15.79395',
    );
    component.confirmRegistration();

    expect(registroApi.preflight).toHaveBeenLastCalledWith({
      ...manual,
      categoryId: 3,
    });
    expect(ocorrenciasApi.create).toHaveBeenCalledWith(
      expect.objectContaining(manual),
    );
  });

  it('descarta uma captura antiga que resolve depois da nova', async () => {
    let resolveFirst!: (outcome: GeolocationOutcome) => void;
    let resolveSecond!: (outcome: GeolocationOutcome) => void;
    geolocalizacao.obterLocalizacaoAtual
      .mockReturnValueOnce(
        new Promise(resolve => {
          resolveFirst = resolve;
        }),
      )
      .mockReturnValueOnce(
        new Promise(resolve => {
          resolveSecond = resolve;
        }),
      );

    fixture.detectChanges();
    void component.capturarLocalizacao();

    const newest = {latitude: -22.9068, longitude: -43.1729, accuracy: 5};
    resolveSecond({ok: true, coordinates: newest});
    await Promise.resolve();
    fixture.detectChanges();
    expect(component.location().coordinates).toEqual(newest);

    resolveFirst(located);
    await Promise.resolve();
    fixture.detectChanges();
    expect(component.location().coordinates).toEqual(newest);
  });

  it('não confirma o registro sem coordenadas', async () => {
    geolocalizacao.obterLocalizacaoAtual.mockResolvedValue({
      ok: false,
      code: 'PERMISSION_DENIED',
    });
    await render();

    component.confirmRegistration();

    expect(component.registroConfirmado()).toBeNull();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  describe('verificação da região', () => {
    async function settle() {
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
      fixture.detectChanges();
    }

    it('verifica as coordenadas capturadas e mostra o carregamento', async () => {
      const pending = new Subject<RegionVerification>();
      regioes.verifyCoordinates.mockReturnValue(pending);

      fixture.detectChanges();
      await settle();

      expect(regioes.verifyCoordinates).toHaveBeenCalledWith({
        latitude: -15.7939,
        longitude: -47.8828,
      });
      expect(component.regionCheck().status).toBe('checking');
      expect(element().textContent).toContain('Verificando região...');
    });

    it('mostra o bairro e a região atendida quando liberada', async () => {
      fixture.detectChanges();
      await settle();

      expect(component.regionCheck()).toEqual({
        status: 'allowed',
        neighborhood: 'Asa Norte',
        regionName: 'Asa Norte',
      });
      expect(element().textContent).toContain('Bairro identificado: Asa Norte');
      expect(element().textContent).toContain('Região atendida: Asa Norte');
    });

    it('explica o bloqueio quando a região não é atendida', async () => {
      regioes.verifyCoordinates.mockReturnValue(of(blockedVerification));

      fixture.detectChanges();
      await settle();

      expect(component.regionCheck()).toEqual({
        status: 'blocked',
        neighborhood: 'Lago Sul',
        message: 'O bairro não está atendido ou a região está inativa.',
      });
      expect(element().textContent).toContain('Bairro identificado: Lago Sul');
      expect(element().textContent).toContain(
        'O bairro não está atendido ou a região está inativa.',
      );
      expect(findButton('Tentar novamente')).toBeTruthy();
    });

    it('bloqueia com serviço indisponível quando a verificação falha', async () => {
      regioes.verifyCoordinates.mockReturnValue(
        throwError(() => new Error('503')),
      );

      fixture.detectChanges();
      await settle();

      expect(component.regionCheck().status).toBe('blocked');
      expect(element().textContent).toContain('serviço indisponível');
      expect(findButton('Tentar novamente')).toBeTruthy();
    });

    it('não verifica a região quando a localização falha', async () => {
      geolocalizacao.obterLocalizacaoAtual.mockResolvedValue({
        ok: false,
        code: 'PERMISSION_DENIED',
      });

      fixture.detectChanges();
      await settle();

      expect(regioes.verifyCoordinates).not.toHaveBeenCalled();
      expect(component.regionCheck()).toEqual({status: 'idle'});
    });

    it('captura e verifica novamente ao tentar de novo após bloqueio', async () => {
      regioes.verifyCoordinates
        .mockReturnValueOnce(of(blockedVerification))
        .mockReturnValueOnce(of(allowedVerification));

      fixture.detectChanges();
      await settle();
      expect(component.regionCheck().status).toBe('blocked');

      findButton('Tentar novamente')?.click();
      await settle();

      expect(geolocalizacao.obterLocalizacaoAtual).toHaveBeenCalledTimes(2);
      expect(regioes.verifyCoordinates).toHaveBeenCalledTimes(2);
      expect(component.regionCheck().status).toBe('allowed');
    });

    it('descarta uma verificação antiga que chega depois da nova', async () => {
      const first = new Subject<RegionVerification>();
      const second = new Subject<RegionVerification>();
      regioes.verifyCoordinates
        .mockReturnValueOnce(first)
        .mockReturnValueOnce(second);

      fixture.detectChanges();
      await settle();
      void component.capturarLocalizacao();
      await settle();
      expect(regioes.verifyCoordinates).toHaveBeenCalledTimes(2);

      second.next(allowedVerification);
      second.complete();
      await settle();
      expect(component.regionCheck().status).toBe('allowed');

      first.next(blockedVerification);
      first.complete();
      await settle();
      expect(component.regionCheck().status).toBe('allowed');
    });
  });

  describe('liberação do registro pela região', () => {
    async function settle() {
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
      fixture.detectChanges();
    }

    it('bloqueia a confirmação enquanto a região é verificada', async () => {
      regioes.verifyCoordinates.mockReturnValue(
        new Subject<RegionVerification>(),
      );

      fixture.detectChanges();
      await settle();

      expect(component.regionCheck().status).toBe('checking');
      expect(submitButton().disabled).toBe(true);
      component.openConfirmModal(new Event('submit'));
      expect(component.showConfirmModal()).toBe(false);
    });

    it('bloqueia a confirmação quando a região não é atendida', async () => {
      regioes.verifyCoordinates.mockReturnValue(of(blockedVerification));

      fixture.detectChanges();
      await settle();

      expect(component.regionCheck().status).toBe('blocked');
      expect(submitButton().disabled).toBe(true);
      component.openConfirmModal(new Event('submit'));
      expect(component.showConfirmModal()).toBe(false);
    });

    it('não confirma o registro em região bloqueada', async () => {
      regioes.verifyCoordinates.mockReturnValue(of(blockedVerification));

      fixture.detectChanges();
      await settle();
      component.confirmRegistration();

      expect(component.registroConfirmado()).toBeNull();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('oferece login quando a API exige uma sessão para verificar a região', async () => {
      regioes.verifyCoordinates.mockReturnValue(
        throwError(() => new HttpErrorResponse({status: 401})),
      );
      await render();

      expect(component.regionCheck().status).toBe('login-required');
      expect(submitButton().disabled).toBe(true);
      findButton('Entrar para continuar')?.click();
      expect(router.navigate).toHaveBeenCalledWith(['/login'], {
        queryParams: {continuar: 'registro'},
      });
    });

    it('bloqueia a confirmação quando a verificação está indisponível', async () => {
      regioes.verifyCoordinates.mockReturnValue(
        throwError(() => new Error('503')),
      );

      fixture.detectChanges();
      await settle();

      expect(component.regionCheck().status).toBe('blocked');
      expect(submitButton().disabled).toBe(true);
      component.openConfirmModal(new Event('submit'));
      expect(component.showConfirmModal()).toBe(false);
    });
  });

  describe('escolha da categoria', () => {
    async function settle() {
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
      fixture.detectChanges();
    }

    function categorySelect(): HTMLSelectElement {
      const select = element().querySelector('#occ-categoria');
      if (!select) {
        throw new Error('Seletor de categoria não encontrado');
      }
      return select as HTMLSelectElement;
    }

    it('aguarda a verificação da região antes de carregar categorias', async () => {
      regioes.verifyCoordinates.mockReturnValue(
        new Subject<RegionVerification>(),
      );

      fixture.detectChanges();
      await settle();

      expect(categoriasApi.listActive).not.toHaveBeenCalled();
      expect(categorySelect().disabled).toBe(true);
      expect(element().textContent).toContain(
        'Aguardando a verificação da região.',
      );
    });

    it('não carrega categorias quando a região é bloqueada', async () => {
      regioes.verifyCoordinates.mockReturnValue(of(blockedVerification));

      fixture.detectChanges();
      await settle();

      expect(categoriasApi.listActive).not.toHaveBeenCalled();
      expect(categorySelect().disabled).toBe(true);
      expect(categorySelect().options.length).toBe(0);
    });

    it('carrega as categorias ativas quando a região é liberada', async () => {
      fixture.detectChanges();
      await settle();

      expect(categoriasApi.listActive).toHaveBeenCalledTimes(1);
      const options = Array.from(categorySelect().options).map(option =>
        option.textContent?.trim(),
      );
      expect(options).toEqual(['Drenagem', 'Iluminação']);
      expect(element().textContent).not.toContain('Calçadas e vias');
      expect(component.categoriaId()).toBe(3);
      expect(categorySelect().disabled).toBe(false);
    });

    it('guarda a categoria escolhida e a mostra na revisão', async () => {
      fixture.detectChanges();
      await settle();

      const select = categorySelect();
      select.value = '5';
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(component.categoriaId()).toBe(5);

      component.openConfirmModal(new Event('submit'));
      fixture.detectChanges();
      expect(element().querySelector('[role="dialog"]')?.textContent).toContain(
        'Iluminação',
      );

      component.confirmRegistration();
      expect(ocorrenciasApi.create).toHaveBeenCalledWith(
        expect.objectContaining({categoryId: 5}),
      );
    });

    it('informa quando nenhuma categoria está disponível', async () => {
      categoriasApi.listActive.mockReturnValue(of([]));

      fixture.detectChanges();
      await settle();

      expect(element().textContent).toContain(
        'Nenhuma categoria disponível no momento.',
      );
      expect(component.categoriaId()).toBeNull();
      expect(categorySelect().disabled).toBe(true);
    });

    it('mostra erro ao carregar categorias e permite recarregar', async () => {
      categoriasApi.listActive
        .mockReturnValueOnce(throwError(() => new Error('500')))
        .mockReturnValueOnce(of(activeCategories));

      fixture.detectChanges();
      await settle();

      expect(element().textContent).toContain(
        'Não foi possível carregar as categorias.',
      );
      expect(categorySelect().disabled).toBe(true);

      findButton('Recarregar categorias')?.click();
      await settle();

      expect(categoriasApi.listActive).toHaveBeenCalledTimes(2);
      expect(component.categoriaId()).toBe(3);
      expect(categorySelect().disabled).toBe(false);
    });
  });

  describe('preflight antes da revisão', () => {
    async function settle() {
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
      fixture.detectChanges();
    }

    function httpError(status: number, body: unknown) {
      return throwError(() => new HttpErrorResponse({status, error: body}));
    }

    it('valida no servidor e abre a revisão quando aprovado', async () => {
      fixture.detectChanges();
      await settle();

      component.openConfirmModal(new Event('submit'));
      fixture.detectChanges();

      expect(registroApi.preflight).toHaveBeenCalledWith({
        latitude: -15.7939,
        longitude: -47.8828,
        categoryId: 3,
      });
      expect(component.showConfirmModal()).toBe(true);
    });

    it('bloqueia novo envio enquanto o preflight está pendente', async () => {
      registroApi.preflight.mockReturnValue(new Subject());

      fixture.detectChanges();
      await settle();

      component.openConfirmModal(new Event('submit'));
      fixture.detectChanges();

      expect(component.showConfirmModal()).toBe(false);
      expect(submitButton().disabled).toBe(true);

      component.openConfirmModal(new Event('submit'));
      expect(registroApi.preflight).toHaveBeenCalledTimes(1);
    });

    it.each([
      [400, 'A categoria selecionada não está ativa.'],
      [404, 'Categoria não encontrada.'],
    ])(
      'recarrega as categorias quando o servidor rejeita a categoria (%i)',
      async (status, message) => {
        registroApi.preflight.mockReturnValue(httpError(status, {message}));

        fixture.detectChanges();
        await settle();
        expect(categoriasApi.listActive).toHaveBeenCalledTimes(1);

        component.openConfirmModal(new Event('submit'));
        await settle();

        expect(component.showConfirmModal()).toBe(false);
        expect(element().textContent).toContain(message);
        expect(categoriasApi.listActive).toHaveBeenCalledTimes(2);
        expect(component.categoriaId()).toBeNull();
      },
    );

    it('bloqueia a região quando o servidor rejeita a localização (422)', async () => {
      registroApi.preflight.mockReturnValue(
        httpError(422, blockedVerification),
      );

      fixture.detectChanges();
      await settle();

      component.openConfirmModal(new Event('submit'));
      await settle();

      expect(component.showConfirmModal()).toBe(false);
      expect(component.regionCheck()).toEqual({
        status: 'blocked',
        neighborhood: 'Lago Sul',
        message: 'O bairro não está atendido ou a região está inativa.',
      });
      expect(submitButton().disabled).toBe(true);
    });

    it('mostra erro genérico em falha inesperada e mantém a categoria', async () => {
      registroApi.preflight.mockReturnValue(httpError(500, null));

      fixture.detectChanges();
      await settle();

      component.openConfirmModal(new Event('submit'));
      await settle();

      expect(component.showConfirmModal()).toBe(false);
      expect(element().textContent).toContain(
        'Não foi possível validar o registro agora. Tente novamente.',
      );
      expect(component.categoriaId()).toBe(3);
    });

    it('exige uma categoria antes de validar o registro', async () => {
      categoriasApi.listActive.mockReturnValue(of([]));

      fixture.detectChanges();
      await settle();

      component.openConfirmModal(new Event('submit'));
      fixture.detectChanges();

      expect(registroApi.preflight).not.toHaveBeenCalled();
      expect(component.showConfirmModal()).toBe(false);
      expect(element().textContent).toContain('Selecione uma categoria.');
    });
  });

  describe('foto da ocorrência', () => {
    const createObjectURL = vi.fn();
    const revokeObjectURL = vi.fn();

    beforeEach(() => {
      let next = 0;
      createObjectURL
        .mockReset()
        .mockImplementation(() => `blob:foto-${++next}`);
      revokeObjectURL.mockReset();
      vi.stubGlobal(
        'URL',
        Object.assign(URL, {createObjectURL, revokeObjectURL}),
      );
    });

    afterEach(() => vi.unstubAllGlobals());

    async function settle() {
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
      fixture.detectChanges();
    }

    function selectFile(file: File) {
      const input = element().querySelector<HTMLInputElement>('#occ-foto');
      if (!input) {
        throw new Error('Campo de foto não encontrado');
      }
      Object.defineProperty(input, 'files', {
        value: [file],
        configurable: true,
      });
      input.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    }

    function photoAlert(): HTMLElement | null {
      return element().querySelector<HTMLElement>('#occ-foto-erro');
    }

    async function confirmWithPhoto() {
      component.titulo.set('Buraco na via');
      component.descricao.set('Próximo ao semáforo.');
      component.openConfirmModal(new Event('submit'));
      fixture.detectChanges();
      component.confirmRegistration();
    }

    it('envia a foto escolhida junto com o registro', async () => {
      fixture.detectChanges();
      await settle();
      const photo = new File(['png'], 'buraco.png', {type: 'image/png'});

      selectFile(photo);

      expect(element().textContent).toContain('buraco.png');
      expect(
        element().querySelector<HTMLImageElement>('img[alt="buraco.png"]')?.src,
      ).toContain('blob:foto-1');

      await confirmWithPhoto();

      expect(ocorrenciasApi.create).toHaveBeenCalledExactlyOnceWith({
        title: 'Buraco na via',
        description: 'Próximo ao semáforo.',
        latitude: -15.7939,
        longitude: -47.8828,
        categoryId: 3,
        image: photo,
      });
    });

    it('recusa arquivos que não são PNG, JPG ou WEBP', async () => {
      fixture.detectChanges();
      await settle();

      selectFile(new File(['%PDF'], 'laudo.pdf', {type: 'application/pdf'}));

      expect(photoAlert()?.getAttribute('role')).toBe('alert');
      expect(photoAlert()?.textContent?.trim()).toBe(
        'Envie uma imagem PNG, JPG ou WEBP.',
      );
      expect(component.photo()).toBeNull();
      expect(createObjectURL).not.toHaveBeenCalled();
    });

    it('recusa imagens maiores que 5 MB', async () => {
      fixture.detectChanges();
      await settle();

      selectFile(
        new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'grande.jpg', {
          type: 'image/jpeg',
        }),
      );

      expect(photoAlert()?.textContent?.trim()).toBe(
        'A imagem deve ter no máximo 5 MB.',
      );
      expect(component.photo()).toBeNull();
      expect(createObjectURL).not.toHaveBeenCalled();
    });

    it('remove a foto e envia somente a nova escolha', async () => {
      fixture.detectChanges();
      await settle();
      const first = new File(['png'], 'primeira.png', {type: 'image/png'});
      const second = new File(['webp'], 'segunda.webp', {type: 'image/webp'});

      selectFile(first);
      findButton('Remover')?.click();
      fixture.detectChanges();
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:foto-1');
      expect(component.photo()).toBeNull();

      selectFile(second);
      await confirmWithPhoto();

      expect(ocorrenciasApi.create).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({image: second}),
      );
    });

    it('limpa o aviso ao escolher uma imagem válida depois de uma inválida', async () => {
      fixture.detectChanges();
      await settle();

      selectFile(new File(['gif'], 'animada.gif', {type: 'image/gif'}));
      expect(photoAlert()).not.toBeNull();

      selectFile(new File(['jpg'], 'buraco.jpg', {type: 'image/jpeg'}));

      expect(photoAlert()).toBeNull();
      expect(component.photo()?.file.name).toBe('buraco.jpg');
    });
  });
});
