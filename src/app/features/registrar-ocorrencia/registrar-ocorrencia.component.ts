import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {HttpErrorResponse} from '@angular/common/http';
import {Router} from '@angular/router';
import {Subscription, take} from 'rxjs';
import {
  CategoriasApiService,
  Category,
} from '../../core/services/categorias-api.service';
import {
  DeviceCoordinates,
  GeolocalizacaoService,
  GeolocationErrorCode,
  GeolocationOutcome,
} from '../../core/services/geolocalizacao.service';
import {
  RegioesApiService,
  RegionVerification,
} from '../../core/services/regioes-api.service';
import {
  CreatedOccurrence,
  OcorrenciasApiService,
} from '../../core/services/ocorrencias-api.service';
import {RegistroOcorrenciaApiService} from '../../core/services/registro-ocorrencia-api.service';
import {Coordinates} from '../../core/services/location-policy.service';
import {apiErrorMessage} from '../../core/http/api-error';
import {SidebarComponent} from '../../shared/components/sidebar/sidebar.component';
import {ManualLocationPickerComponent} from './manual-location-picker.component';
import {AppHeaderComponent} from '../../shared/components/app-header/app-header.component';

export type RegionCheckState =
  | {status: 'idle'}
  | {status: 'checking'}
  | {status: 'login-required'}
  | {status: 'allowed'; neighborhood: string | null; regionName: string}
  | {status: 'blocked'; neighborhood: string | null; message: string};

export type CategoriesStatus = 'idle' | 'loading' | 'loaded' | 'error';

export const CATEGORY_REQUIRED_MESSAGE = 'Selecione uma categoria.';
export const CATEGORY_UNAVAILABLE_MESSAGE =
  'A categoria selecionada não está mais disponível.';
export const PREFLIGHT_UNAVAILABLE_MESSAGE =
  'Não foi possível validar o registro agora. Tente novamente.';

export const REGION_CHECK_UNAVAILABLE_MESSAGE =
  'Não foi possível verificar a região agora: serviço indisponível. Tente novamente.';

export interface CurrentLocationInfo {
  label: string;
  coordsText: string;
  status: 'loading' | 'located' | 'error';
  coordinates: DeviceCoordinates | null;
  errorMessage: string | null;
}

export interface OccurrencePhotoPreview {
  file: File;
  fileName: string;
  previewUrl: string;
}

const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const LOCATION_ERROR_MESSAGES: Record<GeolocationErrorCode, string> = {
  PERMISSION_DENIED:
    'Permissão de localização negada. Autorize o acesso nas configurações do navegador e tente novamente.',
  POSITION_UNAVAILABLE:
    'Não foi possível obter sua localização agora. Verifique o GPS ou a conexão e tente novamente.',
  TIMEOUT: 'A obtenção da localização demorou demais. Tente novamente.',
  UNSUPPORTED: 'Seu navegador não oferece suporte à geolocalização.',
  INVALID_COORDINATES:
    'O dispositivo retornou coordenadas inválidas. Tente novamente.',
};

const LOADING_LOCATION: CurrentLocationInfo = Object.freeze({
  label: 'Obtendo localização',
  coordsText: 'Capturando coordenadas do dispositivo...',
  status: 'loading',
  coordinates: null,
  errorMessage: null,
});

@Component({
  selector: 'app-registrar-ocorrencia-page',
  imports: [
    SidebarComponent,
    AppHeaderComponent,
    ManualLocationPickerComponent,
  ],
  template: `
    <div
      class="flex min-h-dvh bg-gray-50 text-slate-800 lg:h-dvh lg:overflow-hidden"
    >
      <app-sidebar
        activeItem="registrar"
        class="hidden w-64 shrink-0 lg:block"
      />

      <div class="flex-1 flex flex-col min-w-0">
        <app-header
          activeItem="registrar"
          [locationLabel]="location().label"
          context="Registrar ocorrência"
        />

        <!-- Conteúdo Principal -->
        <main class="flex-1 p-3 sm:p-6 lg:overflow-y-auto lg:p-8">
          <div class="max-w-3xl mx-auto">
            <div
              class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"
            >
              <div>
                <span
                  class="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block mb-1"
                >
                  Participação cidadã
                </span>
                <h1
                  class="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight"
                >
                  Registrar ocorrência
                </h1>
                <p class="text-xs sm:text-sm text-gray-500 mt-1">
                  A ocorrência será vinculada automaticamente à sua localização
                  atual.
                </p>
              </div>

              <button
                type="button"
                (click)="goToMap()"
                class="bg-white hover:bg-gray-50 border border-gray-200 text-slate-800 font-medium px-4 py-2 rounded-lg text-sm transition min-h-11 cursor-pointer self-start sm:self-auto"
              >
                ← Voltar ao mapa
              </button>
            </div>

            <!-- Banner da Localização Atual -->
            <div
              class="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              aria-live="polite"
              [attr.aria-busy]="location().status === 'loading'"
            >
              <div class="flex items-start gap-3">
                <span class="text-base mt-0.5" aria-hidden="true">📍</span>
                <div>
                  <p class="text-xs font-bold text-emerald-950">
                    {{ location().label }}
                  </p>
                  @if (location().status === 'error') {
                    <p class="text-[11px] text-rose-700 mt-0.5">
                      {{ location().errorMessage }}
                    </p>
                  } @else {
                    <p class="text-[11px] text-emerald-800 mt-0.5">
                      @if (manualCoordinates(); as manual) {
                        Ajuste manual: Lat {{ manual.latitude.toFixed(5) }}, Lng
                        {{ manual.longitude.toFixed(5) }} (até 10 m da origem)
                      } @else {
                        {{ location().coordsText }}
                      }
                    </p>
                  }
                </div>
              </div>

              @if (location().status === 'error') {
                <button
                  type="button"
                  (click)="capturarLocalizacao()"
                  class="text-xs font-semibold text-rose-700 hover:text-rose-900 underline-offset-2 hover:underline min-h-11 cursor-pointer shrink-0"
                >
                  Tentar novamente
                </button>
              } @else if (location().status === 'located') {
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <button
                    type="button"
                    (click)="openManualPicker()"
                    class="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline-offset-2 hover:underline min-h-11 cursor-pointer shrink-0"
                  >
                    Escolher no mapa
                  </button>
                  <button
                    type="button"
                    (click)="capturarLocalizacao()"
                    class="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline-offset-2 hover:underline min-h-11 cursor-pointer shrink-0"
                  >
                    Atualizar localização
                  </button>
                </div>
              }
            </div>

            @if (manualPickerOpen() && location().coordinates; as origin) {
              <div class="mb-6 rounded-2xl border border-gray-200 bg-white p-4">
                <div class="mb-3 flex items-center justify-between gap-3">
                  <h2 class="text-sm font-bold text-slate-900">
                    Ajustar localização manualmente
                  </h2>
                  <button
                    type="button"
                    (click)="closeManualPicker()"
                    class="min-h-11 px-2 text-xs font-semibold text-slate-600"
                  >
                    Fechar
                  </button>
                </div>
                <app-manual-location-picker
                  [origin]="origin"
                  [selected]="manualCoordinates() ?? undefined"
                  (locationSelected)="selectManualLocation($event)"
                  (selectionRejected)="manualSelectionError.set(true)"
                />
                @if (manualSelectionError()) {
                  <p role="alert" class="mt-2 text-xs text-rose-700">
                    Escolha um ponto dentro de 10 metros da localização atual.
                  </p>
                }
              </div>
            }

            <!-- Verificação da Região -->
            @if (regionCheck(); as check) {
              @if (check.status !== 'idle') {
                <div
                  class="bg-white border border-gray-200 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  aria-live="polite"
                  [attr.aria-busy]="check.status === 'checking'"
                >
                  <div class="text-xs">
                    @switch (check.status) {
                      @case ('checking') {
                        <p class="font-semibold text-slate-700">
                          Verificando região...
                        </p>
                      }
                      @case ('allowed') {
                        @if (check.neighborhood) {
                          <p class="font-bold text-emerald-950">
                            Bairro identificado: {{ check.neighborhood }}
                          </p>
                        }
                        <p class="text-emerald-800 mt-0.5">
                          Região atendida: {{ check.regionName }}
                        </p>
                      }
                      @case ('login-required') {
                        <p class="font-semibold text-slate-700">
                          Entre na sua conta do Zelar para verificar a região e
                          registrar a ocorrência.
                        </p>
                      }
                      @case ('blocked') {
                        @if (check.neighborhood) {
                          <p class="font-bold text-slate-900">
                            Bairro identificado: {{ check.neighborhood }}
                          </p>
                        }
                        <p class="text-rose-700 mt-0.5">{{ check.message }}</p>
                      }
                    }
                  </div>

                  @if (check.status === 'login-required') {
                    <button
                      type="button"
                      (click)="goToLogin()"
                      class="min-h-11 shrink-0 rounded-lg bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      Entrar para continuar
                    </button>
                  } @else if (check.status === 'blocked') {
                    <button
                      type="button"
                      (click)="capturarLocalizacao()"
                      class="text-xs font-semibold text-rose-700 hover:text-rose-900 underline-offset-2 hover:underline min-h-11 cursor-pointer shrink-0"
                    >
                      Tentar novamente
                    </button>
                  }
                </div>
              }
            }

            <!-- Formulário de Registro -->
            <form
              (submit)="openConfirmModal($event)"
              class="bg-white border border-gray-200 rounded-2xl p-4 shadow-2xs space-y-5 sm:p-6"
            >
              <div class="flex flex-col gap-1.5">
                <label
                  for="occ-titulo"
                  class="text-sm font-semibold text-slate-800"
                >
                  Título da ocorrência
                </label>
                <input
                  id="occ-titulo"
                  type="text"
                  placeholder="Ex.: Buraco na calçada próximo à travessia"
                  [value]="titulo()"
                  (input)="titulo.set(readInputValue($event))"
                  required
                  class="bg-white border border-gray-200 min-h-11 min-w-0 w-full rounded-lg px-3.5 py-2.5 text-base text-slate-900 lg:text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div class="flex flex-col gap-1.5">
                <label
                  for="occ-categoria"
                  class="text-sm font-semibold text-slate-800"
                >
                  Categoria
                </label>
                <select
                  id="occ-categoria"
                  [disabled]="!categoriaHabilitada()"
                  (change)="selecionarCategoria(readSelectValue($event))"
                  class="bg-white border border-gray-200 min-h-11 min-w-0 w-full rounded-lg px-3.5 py-2.5 text-base text-slate-900 lg:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  @for (item of categorias(); track item.id) {
                    <option
                      [value]="item.id"
                      [selected]="item.id === categoriaId()"
                    >
                      {{ item.name }}
                    </option>
                  }
                </select>
                @switch (categoriasStatus()) {
                  @case ('idle') {
                    <p class="text-[11px] text-gray-500">
                      Aguardando a verificação da região.
                    </p>
                  }
                  @case ('loading') {
                    <p class="text-[11px] text-gray-500">
                      Carregando categorias...
                    </p>
                  }
                  @case ('loaded') {
                    @if (categorias().length === 0) {
                      <p class="text-[11px] text-amber-700">
                        Nenhuma categoria disponível no momento.
                      </p>
                    }
                  }
                  @case ('error') {
                    <div class="flex items-center justify-between gap-3">
                      <p class="text-[11px] text-rose-700">
                        Não foi possível carregar as categorias.
                      </p>
                      <button
                        type="button"
                        (click)="carregarCategorias()"
                        class="text-[11px] font-semibold text-rose-700 hover:text-rose-900 hover:underline cursor-pointer"
                      >
                        Recarregar categorias
                      </button>
                    </div>
                  }
                }
              </div>

              <div class="flex flex-col gap-1.5">
                <label
                  for="occ-descricao"
                  class="text-sm font-semibold text-slate-800"
                >
                  Descrição
                </label>
                <textarea
                  id="occ-descricao"
                  rows="4"
                  placeholder="Descreva o problema encontrado na sua localização atual..."
                  [value]="descricao()"
                  (input)="descricao.set(readTextareaValue($event))"
                  required
                  class="bg-white border border-gray-200 min-h-11 min-w-0 w-full rounded-lg px-3.5 py-2.5 text-base text-slate-900 lg:text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                ></textarea>
              </div>

              <!-- Foto (Opcional) -->
              <div class="flex flex-col gap-2">
                <div class="flex items-center justify-between">
                  <label
                    for="occ-foto"
                    class="text-sm font-semibold text-slate-800"
                  >
                    Foto da ocorrência
                  </label>
                  <span class="text-[11px] text-gray-400">Opcional</span>
                </div>

                <label
                  for="occ-foto"
                  class="border border-dashed border-gray-300 hover:border-emerald-700 bg-gray-50/70 hover:bg-emerald-50/30 rounded-xl p-4 flex flex-col items-center justify-center text-center transition cursor-pointer"
                >
                  <span class="text-lg mb-1" aria-hidden="true">📷</span>
                  <span class="text-xs font-semibold text-slate-800">
                    Escolher uma imagem
                  </span>
                  <span class="text-[11px] text-gray-500 mt-0.5">
                    PNG, JPG ou WEBP · Ajuda na validação da ocorrência
                  </span>
                  <input
                    id="occ-foto"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    (change)="onPhotoSelected($event)"
                    class="sr-only"
                  />
                </label>

                @if (photoError(); as photoErrorMessage) {
                  <p
                    id="occ-foto-erro"
                    role="alert"
                    class="text-xs text-rose-700"
                  >
                    {{ photoErrorMessage }}
                  </p>
                }

                @if (photo(); as currentPhoto) {
                  <div
                    class="bg-gray-50 border border-gray-200 rounded-xl p-3 flex items-center justify-between gap-3"
                  >
                    <div class="flex items-center gap-3 min-w-0">
                      <img
                        [src]="currentPhoto.previewUrl"
                        [alt]="currentPhoto.fileName"
                        class="w-12 h-12 rounded-lg object-cover border border-gray-200 shrink-0"
                      />
                      <div class="min-w-0">
                        <p
                          class="text-xs font-semibold text-slate-900 truncate"
                        >
                          {{ currentPhoto.fileName }}
                        </p>
                        <p class="text-[11px] text-emerald-700">
                          Foto selecionada
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      (click)="removePhoto()"
                      class="min-h-11 text-xs font-medium text-rose-600 hover:text-rose-700 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition min-h-11 cursor-pointer shrink-0"
                    >
                      Remover
                    </button>
                  </div>
                }
              </div>

              @if (
                !showConfirmModal() && registrationError();
                as errorMessage
              ) {
                <p
                  role="alert"
                  class="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5"
                >
                  {{ errorMessage }}
                </p>
              }

              <div class="flex flex-wrap gap-2 pt-2 sm:justify-end sm:gap-3">
                <button
                  type="button"
                  (click)="goToMap()"
                  class="bg-white hover:bg-gray-50 border border-gray-200 text-slate-700 font-medium min-h-11 grow px-4 py-2.5 rounded-lg text-sm transition cursor-pointer sm:grow-0"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  [disabled]="!registroLiberado() || preflightPending()"
                  class="bg-emerald-800 hover:bg-emerald-900 disabled:hover:bg-emerald-800 text-white font-semibold min-h-11 grow px-5 py-2.5 rounded-lg text-sm transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed sm:grow-0"
                >
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>

    <!-- Pop-up de Revisão e Confirmação -->
    @if (showConfirmModal()) {
      <dialog
        #confirmDialog
        class="fixed inset-x-0 bottom-0 m-0 mt-auto max-h-[calc(100dvh-1rem)] w-full max-w-none overflow-hidden rounded-t-2xl bg-white text-slate-800 shadow-xl backdrop:bg-slate-900/50 sm:inset-0 sm:m-auto sm:max-w-lg sm:rounded-2xl"
        role="dialog"
        aria-labelledby="confirm-modal-title"
        (cancel)="$event.preventDefault(); closeConfirmModal()"
      >
        <div class="flex max-h-[calc(100dvh-1rem)] flex-col sm:max-h-[90dvh]">
          <div
            class="min-h-0 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6"
          >
            <div>
              <span
                class="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block mb-1"
              >
                Revisão do registro
              </span>
              <h2
                id="confirm-modal-title"
                class="text-xl font-extrabold text-slate-900"
              >
                Revise e confirme sua ocorrência
              </h2>
              <p class="text-xs text-gray-500 mt-1">
                Confira os dados abaixo antes de confirmar o pedido de registro
                na sua localização atual.
              </p>
            </div>

            <div
              class="bg-gray-50 border border-gray-200/80 rounded-xl p-4 space-y-3 text-sm wrap-anywhere"
            >
              <div>
                <span
                  class="text-[11px] font-semibold text-gray-400 uppercase block"
                  >Título</span
                >
                <p class="font-semibold text-slate-900">{{ titulo() }}</p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span
                    class="text-[11px] font-semibold text-gray-400 uppercase block"
                    >Categoria</span
                  >
                  <p class="font-medium text-slate-800">
                    {{ categoriaSelecionada()?.name }}
                  </p>
                </div>
                <div>
                  <span
                    class="text-[11px] font-semibold text-gray-400 uppercase block"
                    >Localização atual</span
                  >
                  <p class="font-medium text-slate-800">
                    @if (manualCoordinates(); as manual) {
                      Lat {{ manual.latitude.toFixed(5) }}, Lng
                      {{ manual.longitude.toFixed(5) }}
                    } @else {
                      {{ location().coordsText }}
                    }
                  </p>
                </div>
              </div>

              <div>
                <span
                  class="text-[11px] font-semibold text-gray-400 uppercase block"
                  >Descrição</span
                >
                <p
                  class="text-gray-700 text-xs leading-relaxed whitespace-pre-line"
                >
                  {{ descricao() }}
                </p>
              </div>

              <div>
                <span
                  class="text-[11px] font-semibold text-gray-400 uppercase block mb-1"
                  >Foto</span
                >
                @if (photo(); as currentPhoto) {
                  <div class="flex items-center gap-3">
                    <img
                      [src]="currentPhoto.previewUrl"
                      [alt]="currentPhoto.fileName"
                      class="w-14 h-14 rounded-lg object-cover border border-gray-200 shrink-0"
                    />
                    <span class="text-xs font-medium text-slate-800 truncate">
                      {{ currentPhoto.fileName }}
                    </span>
                  </div>
                } @else {
                  <p class="text-xs text-gray-500">
                    Nenhuma foto anexada (opcional).
                  </p>
                }
              </div>
            </div>
          </div>

          <div
            class="flex shrink-0 flex-wrap gap-2 border-t border-gray-200 bg-white p-4 sm:justify-end sm:px-6"
          >
            @if (registrationError(); as errorMessage) {
              <p
                role="alert"
                class="w-full rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
              >
                {{ errorMessage }}
              </p>
            }
            <button
              type="button"
              autofocus
              [disabled]="registrationPending()"
              (click)="closeConfirmModal()"
              class="bg-white hover:bg-gray-50 border border-gray-200 text-slate-700 font-medium min-h-11 px-4 py-2.5 rounded-lg text-sm transition cursor-pointer grow sm:grow-0 disabled:opacity-50"
            >
              Revisar novamente
            </button>

            <button
              type="button"
              (click)="confirmRegistration()"
              [disabled]="registrationPending()"
              class="bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold min-h-11 px-5 py-2.5 rounded-lg text-sm transition cursor-pointer grow sm:grow-0"
            >
              {{
                registrationPending() ? 'Registrando...' : 'Confirmar registro'
              }}
            </button>
          </div>
        </div>
      </dialog>
    }
  `,
})
export class RegistrarOcorrenciaPageComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private geolocalizacao = inject(GeolocalizacaoService);
  private regioes = inject(RegioesApiService);
  private categoriasApi = inject(CategoriasApiService);
  private registroApi = inject(RegistroOcorrenciaApiService);
  private ocorrenciasApi = inject(OcorrenciasApiService);

  titulo = signal('');
  categorias = signal<Category[]>([]);
  categoriasStatus = signal<CategoriesStatus>('idle');
  categoriaId = signal<number | null>(null);
  categoriaSelecionada = computed(
    () =>
      this.categorias().find(item => item.id === this.categoriaId()) ?? null,
  );
  descricao = signal('');
  photo = signal<OccurrencePhotoPreview | null>(null);
  photoError = signal<string | null>(null);
  showConfirmModal = signal(false);
  private readonly confirmDialog =
    viewChild<ElementRef<HTMLDialogElement>>('confirmDialog');
  registroConfirmado = signal<CreatedOccurrence | null>(null);
  registrationPending = signal(false);
  manualPickerOpen = signal(false);
  manualCoordinates = signal<Coordinates | null>(null);
  manualSelectionError = signal(false);

  location = signal<CurrentLocationInfo>(LOADING_LOCATION);
  localizacaoCapturada = computed(() => this.location().status === 'located');
  regionCheck = signal<RegionCheckState>({status: 'idle'});
  registroLiberado = computed(
    () =>
      this.localizacaoCapturada() && this.regionCheck().status === 'allowed',
  );

  categoriaHabilitada = computed(
    () => this.registroLiberado() && this.categorias().length > 0,
  );

  preflightPending = signal(false);
  registrationError = signal<string | null>(null);

  private regionSubscription?: Subscription;
  private categoriesSubscription?: Subscription;
  private preflightSubscription?: Subscription;
  private registrationSubscription?: Subscription;

  private locationRequestId = 0;
  private isDestroyed = false;

  constructor() {
    afterRenderEffect(() => {
      const dialog = this.confirmDialog()?.nativeElement;
      if (dialog && !dialog.open) dialog.showModal();
    });
  }

  ngOnInit() {
    void this.capturarLocalizacao();
  }

  ngOnDestroy() {
    this.isDestroyed = true;
    this.regionSubscription?.unsubscribe();
    this.categoriesSubscription?.unsubscribe();
    this.preflightSubscription?.unsubscribe();
    this.registrationSubscription?.unsubscribe();
    this.revokeCurrentPhotoUrl();
  }

  async capturarLocalizacao(): Promise<void> {
    const requestId = ++this.locationRequestId;
    this.location.set(LOADING_LOCATION);
    this.manualCoordinates.set(null);
    this.manualPickerOpen.set(false);
    this.manualSelectionError.set(false);
    this.regionSubscription?.unsubscribe();
    this.regionCheck.set({status: 'idle'});
    this.resetCategorias();
    this.preflightSubscription?.unsubscribe();
    this.preflightPending.set(false);
    this.registrationError.set(null);

    let outcome: GeolocationOutcome;
    try {
      outcome = await this.geolocalizacao.obterLocalizacaoAtual();
    } catch {
      outcome = {ok: false, code: 'POSITION_UNAVAILABLE'};
    }

    if (this.isDestroyed || requestId !== this.locationRequestId) {
      return;
    }

    if (!outcome.ok) {
      this.location.set({
        label: 'Localização indisponível',
        coordsText: '',
        status: 'error',
        coordinates: null,
        errorMessage: LOCATION_ERROR_MESSAGES[outcome.code],
      });
      return;
    }

    const {latitude, longitude} = outcome.coordinates;
    this.location.set({
      label: 'Localização atual',
      coordsText: `Lat ${latitude.toFixed(5)}, Lng ${longitude.toFixed(5)}`,
      status: 'located',
      coordinates: outcome.coordinates,
      errorMessage: null,
    });

    this.verificarRegiao(requestId, {latitude, longitude});
  }

  private verificarRegiao(
    requestId: number,
    coordinates: {latitude: number; longitude: number},
  ): void {
    this.regionCheck.set({status: 'checking'});

    const isCurrent = () =>
      !this.isDestroyed && requestId === this.locationRequestId;

    this.regionSubscription = this.regioes
      .verifyCoordinates(coordinates)
      .pipe(take(1))
      .subscribe({
        next: verification => {
          if (!isCurrent()) {
            return;
          }
          this.regionCheck.set(toRegionCheckState(verification));
          if (verification.allowed) {
            this.carregarCategorias();
          }
        },
        error: (error: unknown) => {
          if (!isCurrent()) return;
          if (error instanceof HttpErrorResponse && error.status === 401) {
            this.regionCheck.set({status: 'login-required'});
            return;
          }
          this.regionCheck.set({
            status: 'blocked',
            neighborhood: null,
            message: apiErrorMessage(error, REGION_CHECK_UNAVAILABLE_MESSAGE),
          });
        },
      });
  }

  carregarCategorias(preselectFirst = true): void {
    if (!this.registroLiberado()) {
      return;
    }
    this.categoriesSubscription?.unsubscribe();
    this.categoriasStatus.set('loading');

    this.categoriesSubscription = this.categoriasApi
      .listActive()
      .pipe(take(1))
      .subscribe({
        next: categories => {
          this.categorias.set(categories);
          this.categoriaId.set(
            preselectFirst ? (categories[0]?.id ?? null) : null,
          );
          this.categoriasStatus.set('loaded');
        },
        error: error => {
          this.categorias.set([]);
          this.categoriaId.set(null);
          this.categoriasStatus.set('error');
          this.registrationError.set(
            apiErrorMessage(error, 'Não foi possível carregar as categorias.'),
          );
        },
      });
  }

  openManualPicker(): void {
    if (!this.location().coordinates) return;
    this.manualPickerOpen.set(true);
    this.manualSelectionError.set(false);
  }

  closeManualPicker(): void {
    this.manualPickerOpen.set(false);
  }

  selectManualLocation(coordinates: Coordinates): void {
    this.manualCoordinates.set(coordinates);
    this.manualSelectionError.set(false);
    this.manualPickerOpen.set(false);
    this.resetCategorias();
    this.verificarRegiao(++this.locationRequestId, coordinates);
  }

  selecionarCategoria(value: string): void {
    const id = Number(value);
    const exists = this.categorias().some(item => item.id === id);
    this.categoriaId.set(exists ? id : null);
  }

  private resetCategorias(): void {
    this.categoriesSubscription?.unsubscribe();
    this.categorias.set([]);
    this.categoriaId.set(null);
    this.categoriasStatus.set('idle');
  }

  onPhotoSelected(event: Event) {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (!file) {
      return;
    }
    inputEl.value = '';

    if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
      this.photoError.set('Envie uma imagem PNG, JPG ou WEBP.');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      this.photoError.set('A imagem deve ter no máximo 5 MB.');
      return;
    }

    this.photoError.set(null);
    this.revokeCurrentPhotoUrl();
    this.photo.set({
      file,
      fileName: file.name,
      previewUrl: URL.createObjectURL(file),
    });
  }

  removePhoto() {
    this.revokeCurrentPhotoUrl();
    this.photo.set(null);
    this.photoError.set(null);
  }

  openConfirmModal(event: Event) {
    event.preventDefault();
    const coordinates = this.manualCoordinates() ?? this.location().coordinates;
    if (!this.registroLiberado() || this.preflightPending() || !coordinates) {
      return;
    }

    const categoryId = this.categoriaId();
    if (categoryId === null) {
      this.registrationError.set(CATEGORY_REQUIRED_MESSAGE);
      return;
    }

    this.registrationError.set(null);
    this.preflightPending.set(true);
    this.preflightSubscription?.unsubscribe();
    this.preflightSubscription = this.registroApi
      .preflight({
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        categoryId,
      })
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.preflightPending.set(false);
          this.showConfirmModal.set(true);
        },
        error: (error: unknown) => {
          this.preflightPending.set(false);
          this.handlePreflightError(error);
        },
      });
  }

  private handlePreflightError(error: unknown): void {
    const status = error instanceof HttpErrorResponse ? error.status : 0;
    const body: unknown =
      error instanceof HttpErrorResponse ? error.error : null;

    if (status === 401) {
      this.resetCategorias();
      this.regionCheck.set({status: 'login-required'});
      return;
    }

    if (status === 400 || status === 404) {
      this.registrationError.set(
        readMessage(body) ?? CATEGORY_UNAVAILABLE_MESSAGE,
      );
      this.carregarCategorias(false);
      return;
    }

    if (status === 422) {
      this.resetCategorias();
      this.regionCheck.set({
        status: 'blocked',
        neighborhood: readNeighborhood(body),
        message: readMessage(body) ?? REGION_CHECK_UNAVAILABLE_MESSAGE,
      });
      return;
    }

    this.registrationError.set(PREFLIGHT_UNAVAILABLE_MESSAGE);
  }

  closeConfirmModal() {
    if (this.registrationPending()) return;

    this.confirmDialog()?.nativeElement.close();
    this.showConfirmModal.set(false);
  }

  confirmRegistration() {
    const coordinates = this.manualCoordinates() ?? this.location().coordinates;
    const categoryId = this.categoriaId();
    if (
      !coordinates ||
      categoryId === null ||
      !this.registroLiberado() ||
      this.registrationPending()
    ) {
      return;
    }

    this.registrationPending.set(true);
    this.registrationError.set(null);
    this.registrationSubscription?.unsubscribe();
    const image = this.photo()?.file;
    this.registrationSubscription = this.ocorrenciasApi
      .create({
        title: this.titulo(),
        description: this.descricao(),
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        categoryId,
        ...(image && {image}),
      })
      .pipe(take(1))
      .subscribe({
        next: occurrence => {
          this.registrationPending.set(false);
          this.registroConfirmado.set(occurrence);
          this.showConfirmModal.set(false);
          void this.router.navigate(['/mapa', occurrence.id]);
        },
        error: (error: unknown) => {
          this.registrationPending.set(false);
          this.registrationError.set(
            apiErrorMessage(
              error,
              readRegistrationError(error) ??
                'Não foi possível registrar a ocorrência. Tente novamente.',
            ),
          );
        },
      });
  }

  goToLogin(): void {
    void this.router.navigate(['/login'], {
      queryParams: {continuar: 'registro'},
    });
  }

  goToMap() {
    void this.router.navigate(['/mapa']);
  }

  navigateTo(route: string) {
    void this.router.navigate([route]);
  }

  private revokeCurrentPhotoUrl() {
    const current = this.photo();
    if (current?.previewUrl) {
      URL.revokeObjectURL(current.previewUrl);
    }
  }

  protected readInputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected readSelectValue(event: Event): string {
    return (event.target as HTMLSelectElement).value;
  }

  protected readTextareaValue(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }
}

function toRegionCheckState(
  verification: RegionVerification,
): RegionCheckState {
  const neighborhood = verification.location?.neighborhood ?? null;
  if (verification.allowed) {
    return {
      status: 'allowed',
      neighborhood,
      regionName: verification.region.name,
    };
  }
  return {status: 'blocked', neighborhood, message: verification.message};
}

function readMessage(body: unknown): string | null {
  if (typeof body === 'object' && body !== null && 'message' in body) {
    const {message} = body;
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }
  return null;
}

function readRegistrationError(error: unknown): string | null {
  if (!(error instanceof HttpErrorResponse)) return null;
  return readMessage(error.error);
}

function readNeighborhood(body: unknown): string | null {
  if (typeof body === 'object' && body !== null && 'location' in body) {
    const {location} = body;
    if (
      typeof location === 'object' &&
      location !== null &&
      'neighborhood' in location &&
      typeof location.neighborhood === 'string'
    ) {
      return location.neighborhood;
    }
  }
  return null;
}
