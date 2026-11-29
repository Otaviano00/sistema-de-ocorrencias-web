import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';

@Component({
  selector: 'app-header',
  imports: [CommonModule],
  template: `
    <header
      class="flex min-h-16 shrink-0 items-center justify-between gap-2 border-b border-gray-200 bg-white px-4 sm:px-6"
    >
      <div class="flex items-center gap-4 text-sm text-gray-600">
        <span class="flex items-center gap-1 font-medium text-slate-900"
          >📍 Brasília, DF</span
        >
        <span class="hidden text-gray-300 xl:inline">|</span>
        <span class="hidden xl:inline">Plataforma de participação cidadã</span>
      </div>
      <div class="flex items-center gap-4">
        <span
          class="hidden cursor-pointer text-sm text-gray-600 hover:text-black sm:inline"
          >Consulta pública</span
        >
        <button
          class="bg-gray-100 hover:bg-gray-200 text-slate-800 text-sm font-medium px-4 py-2 rounded-lg transition"
        >
          Entrar na plataforma
        </button>
      </div>
    </header>
  `,
})
export class HeaderComponent {}
