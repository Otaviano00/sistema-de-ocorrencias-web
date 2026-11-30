import {Component, computed, input, output} from '@angular/core';
import {paginationRange} from '../../../core/pagination/pagination';

@Component({
  selector: 'app-pagination',
  template: `
    @if (total() > pageSize()) {
      <nav
        class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 text-xs text-gray-500"
        aria-label="Paginação"
      >
        <span>{{ range().start }}–{{ range().end }} de {{ total() }}</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            [disabled]="currentPage() <= 1"
            (click)="pageChange.emit(currentPage() - 1)"
            class="min-h-11 rounded-lg border border-gray-200 px-2.5 py-1.5 font-medium sm:px-3 lg:min-h-0 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Anterior
          </button>
          <span>Página {{ currentPage() }} de {{ totalPages() }}</span>
          <button
            type="button"
            [disabled]="currentPage() >= totalPages()"
            (click)="pageChange.emit(currentPage() + 1)"
            class="min-h-11 rounded-lg border border-gray-200 px-2.5 py-1.5 font-medium sm:px-3 lg:min-h-0 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Próxima
          </button>
        </div>
      </nav>
    }
  `,
})
export class PaginationComponent {
  readonly page = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly total = input.required<number>();
  readonly pageChange = output<number>();
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.pageSize())),
  );
  readonly range = computed(() =>
    paginationRange(this.page(), this.total(), this.pageSize()),
  );
  readonly currentPage = computed(() => this.range().page);
}
