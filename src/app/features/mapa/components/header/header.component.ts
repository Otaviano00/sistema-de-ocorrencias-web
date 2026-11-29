import {CommonModule} from '@angular/common';
import {Component} from '@angular/core';
import {AccountMenuComponent} from '../../../../shared/components/account-menu/account-menu.component';

@Component({
  selector: 'app-header',
  imports: [CommonModule, AccountMenuComponent],
  template: `
    <header
      class="flex min-h-16 shrink-0 items-center justify-between gap-2 border-b border-gray-200 bg-white px-4 sm:px-6"
    >
      <div class="flex items-center gap-4 text-sm text-gray-600">
        <span class="font-medium text-slate-900">📍 Brasília, DF</span
        ><span class="hidden xl:inline">Plataforma de participação cidadã</span>
      </div>
      <app-account-menu />
    </header>
  `,
})
export class HeaderComponent {}
