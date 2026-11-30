import {Component, input} from '@angular/core';
import {AccountMenuComponent} from '../account-menu/account-menu.component';

@Component({
  selector: 'app-header',
  imports: [AccountMenuComponent],
  template: `
    <header
      class="flex min-h-16 shrink-0 items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8"
    >
      <div class="min-w-0 text-sm text-gray-600">
        <div class="flex items-center gap-3">
          <span class="font-medium text-slate-900 whitespace-nowrap"
            >📍 {{ locationLabel() }}</span
          >
          @if (context()) {
            <span class="hidden truncate text-gray-400 sm:inline">{{
              context()
            }}</span>
          }
        </div>
      </div>
      <app-account-menu />
    </header>
  `,
})
export class AppHeaderComponent {
  readonly locationLabel = input('Brasília, DF');
  readonly context = input('Plataforma de participação cidadã');
}
