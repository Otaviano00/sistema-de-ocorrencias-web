import {Component, input, output, signal} from '@angular/core';
import type {
  OccurrenceStatisticsFilters,
  StatisticsStatus,
} from '../../../../core/services/estatisticas-api.service';
import type {ManagedRegion} from '../../../../core/services/regioes-api.service';

@Component({
  selector: 'app-filters-bar',
  template: `
    <div
      class="mb-4 grid grid-cols-1 items-end gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:mb-6 sm:grid-cols-2 xl:grid-cols-5"
    >
      <select
        aria-label="Filtrar por região"
        class="bg-gray-50 border border-gray-200 min-h-11 w-full min-w-0 rounded-lg px-3 py-2 text-base text-gray-700 lg:text-sm"
        [value]="regionId()"
        (change)="setRegion($event)"
      >
        <option value="">Todas as regiões</option>
        @for (region of regions(); track region.id) {
          <option [value]="region.id">{{ region.name }}</option>
        }
      </select>

      <label class="flex min-w-0 flex-col gap-1 text-xs text-gray-600">
        Data inicial
        <input
          aria-label="Data inicial"
          type="date"
          class="bg-gray-50 border border-gray-200 min-h-11 w-full min-w-0 rounded-lg px-3 py-2 text-base text-gray-700 lg:text-sm"
          [value]="from()"
          (change)="setFrom($event)"
        />
      </label>

      <label class="flex min-w-0 flex-col gap-1 text-xs text-gray-600">
        Data final
        <input
          aria-label="Data final"
          type="date"
          class="bg-gray-50 border border-gray-200 min-h-11 w-full min-w-0 rounded-lg px-3 py-2 text-base text-gray-700 lg:text-sm"
          [value]="to()"
          (change)="setTo($event)"
        />
      </label>

      <select
        aria-label="Filtrar por status"
        class="bg-gray-50 border border-gray-200 min-h-11 w-full min-w-0 rounded-lg px-3 py-2 text-base text-gray-700 lg:text-sm"
        [value]="status()"
        (change)="setStatus($event)"
      >
        <option value="">Todos os status</option>
        <option value="PENDING">Pendentes</option>
        <option value="CONCLUDED">Concluídas</option>
      </select>

      <button
        type="button"
        class="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium min-h-11 rounded-lg px-3 py-2.5 text-sm shadow-sm transition sm:col-span-2 xl:col-span-1"
        [disabled]="loading() || invalidPeriod()"
        (click)="applyFilters()"
      >
        {{ loading() ? 'Carregando...' : 'Aplicar filtros' }}
      </button>
      @if (invalidPeriod()) {
        <p class="col-span-full text-xs text-red-600" role="status">
          A data inicial deve ser anterior ou igual à data final.
        </p>
      }
    </div>
  `,
})
export class FiltersBarComponent {
  readonly regions = input<ManagedRegion[]>([]);
  readonly loading = input(false);
  readonly filtersApplied = output<OccurrenceStatisticsFilters>();

  readonly from = signal('');
  readonly to = signal('');
  readonly regionId = signal('');
  readonly status = signal<'' | StatisticsStatus>('');
  readonly invalidPeriod = signal(false);

  setFrom(event: Event) {
    this.from.set((event.target as HTMLInputElement).value);
    this.validatePeriod();
  }

  setTo(event: Event) {
    this.to.set((event.target as HTMLInputElement).value);
    this.validatePeriod();
  }

  setRegion(event: Event) {
    this.regionId.set((event.target as HTMLSelectElement).value);
  }

  setStatus(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    if (value === '' || value === 'PENDING' || value === 'CONCLUDED') {
      this.status.set(value);
    }
  }

  applyFilters() {
    const filters: OccurrenceStatisticsFilters = {};
    if (this.from()) filters.from = this.from();
    if (this.to()) filters.to = this.to();
    if (this.regionId()) filters.regionId = Number(this.regionId());
    const status = this.status();
    if (status) filters.status = status;
    this.filtersApplied.emit(filters);
  }

  private validatePeriod() {
    this.invalidPeriod.set(
      Boolean(this.from() && this.to() && this.from() > this.to()),
    );
  }
}
