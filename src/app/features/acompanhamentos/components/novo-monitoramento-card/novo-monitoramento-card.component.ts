import {CommonModule} from '@angular/common';
import {Component, inject, OnInit, output, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {
  CategoriasApiService,
  Category,
} from '../../../../core/services/categorias-api.service';
import {
  ManagedRegion,
  RegioesApiService,
} from '../../../../core/services/regioes-api.service';
import {MonitoramentosApiService} from '../../../../core/services/monitoramentos-api.service';
import {apiErrorMessage} from '../../../../core/http/api-error';

@Component({
  selector: 'app-novo-monitoramento-card',
  imports: [CommonModule, FormsModule],
  template: `
    <div
      class="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between"
    >
      <div>
        <h2 class="text-lg font-bold text-slate-900">Novo monitoramento</h2>
        <p class="text-xs text-gray-500 mb-6">
          Receba avisos de novas ocorrências.
        </p>
        <div class="flex flex-col gap-1.5 mb-4">
          <label
            for="regiao"
            class="text-xs font-bold text-gray-700 uppercase tracking-wider"
            >Região</label
          >
          <select
            id="regiao"
            [(ngModel)]="regionId"
            class="bg-gray-50 border border-gray-200 min-h-11 min-w-0 w-full rounded-lg px-3 py-2.5 text-base text-slate-800 lg:text-sm"
          >
            <option [ngValue]="null">Todas as regiões</option>
            @for (region of regions(); track region.id) {
              <option [ngValue]="region.id">{{ region.name }}</option>
            }
          </select>
        </div>
        <div class="flex flex-col gap-1.5 mb-4">
          <label
            for="categoria-monitoramento"
            class="text-xs font-bold text-gray-700 uppercase tracking-wider"
            >Categoria</label
          >
          <select
            id="categoria-monitoramento"
            [(ngModel)]="categoryId"
            class="bg-gray-50 border border-gray-200 min-h-11 min-w-0 w-full rounded-lg px-3 py-2.5 text-base text-slate-800 lg:text-sm"
          >
            <option [ngValue]="null">Todas as categorias</option>
            @for (category of categories(); track category.id) {
              <option [ngValue]="category.id">{{ category.name }}</option>
            }
          </select>
        </div>
        <p class="text-[11px] text-gray-400 mb-4">
          Escolha uma região, uma categoria ou ambas.
        </p>
        @if (error()) {
          <p role="alert" class="text-xs text-rose-700 mb-4">{{ error() }}</p>
        }
      </div>
      <button
        type="button"
        [disabled]="saving() || (!regionId() && !categoryId())"
        (click)="save()"
        class="w-full bg-emerald-700 disabled:opacity-50 text-white font-medium py-3 px-4 rounded-xl text-sm"
      >
        {{ saving() ? 'Ativando...' : 'Ativar monitoramento' }}
      </button>
    </div>
  `,
})
export class NovoMonitoramentoCardComponent implements OnInit {
  private readonly monitorings = inject(MonitoramentosApiService);
  private readonly regionsApi = inject(RegioesApiService);
  private readonly categoriesApi = inject(CategoriasApiService);

  readonly monitoringCreated = output<void>();
  readonly regionId = signal<number | null>(null);
  readonly categoryId = signal<number | null>(null);
  readonly regions = signal<ManagedRegion[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly saving = signal(false);
  readonly error = signal('');

  ngOnInit(): void {
    this.regionsApi.list().subscribe({
      next: regions =>
        this.regions.set(regions.filter(region => region.isActive)),
      error: error =>
        this.error.set(
          apiErrorMessage(error, 'Não foi possível carregar as regiões.'),
        ),
    });
    this.categoriesApi.listActive().subscribe({
      next: categories => this.categories.set(categories),
      error: error =>
        this.error.set(
          apiErrorMessage(error, 'Não foi possível carregar as categorias.'),
        ),
    });
  }

  save(): void {
    const regionId = this.regionId();
    const categoryId = this.categoryId();
    if (regionId === null && categoryId === null) return;
    this.saving.set(true);
    this.error.set('');
    this.monitorings
      .create({
        ...(regionId === null ? {} : {regionId}),
        ...(categoryId === null ? {} : {categoryId}),
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.regionId.set(null);
          this.categoryId.set(null);
          this.monitoringCreated.emit();
        },
        error: error => {
          this.saving.set(false);
          this.error.set(
            apiErrorMessage(error, 'Não foi possível ativar o monitoramento.'),
          );
        },
      });
  }
}
