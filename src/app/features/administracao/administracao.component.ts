// src/app/features/administracao/administracao.component.ts
import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {SidebarComponent} from '../../shared/components/sidebar/sidebar.component';
import {AppHeaderComponent} from '../../shared/components/app-header/app-header.component';
import {AdminHeaderComponent} from './components/admin-header/admin-header.component';
import {CategoriasManagerComponent} from './components/categorias-manager/categorias-manager.component';
import {RegioesManagerComponent} from './components/regioes-manager/regioes-manager.component';

@Component({
  selector: 'app-administracao-page',
  imports: [
    CommonModule,
    SidebarComponent,
    AdminHeaderComponent,
    CategoriasManagerComponent,
    RegioesManagerComponent,
    AppHeaderComponent,
  ],
  template: `
    <div class="flex h-dvh bg-gray-50 text-slate-800 overflow-hidden">
      <!-- Menu Lateral Global (já com Administração atualizado) -->
      <app-sidebar
        activeItem="administracao"
        class="hidden w-64 shrink-0 lg:block"
      />

      <!-- Conteúdo Principal -->
      <div class="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <!-- Header Superior -->
        <app-header
          activeItem="administracao"
          context="Administração do sistema"
        />

        <!-- Corpo da Página -->
        <main class="flex-1 p-8 max-w-7xl mx-auto w-full flex flex-col">
          <!-- Cabeçalho e Aviso da Página -->
          <app-admin-header />

          <!-- Grid Central (Categorias Esquerda + Regiões Direita) -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 flex-1">
            <app-categorias-manager />
            <app-regioes-manager />
          </div>

          <!-- Rodapé informativo -->
          <div class="text-center text-xs text-gray-400 pb-4">
            Ações administrativas são restritas à conta de administrador.
          </div>
        </main>
      </div>
    </div>
  `,
})
export class AdministracaoPageComponent {}
