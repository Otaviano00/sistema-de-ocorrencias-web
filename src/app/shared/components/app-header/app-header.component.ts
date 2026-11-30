import {Component, input, signal} from '@angular/core';
import {AccountMenuComponent} from '../account-menu/account-menu.component';
import {NavItemId, SidebarComponent} from '../sidebar/sidebar.component';

@Component({
  selector: 'app-header',
  imports: [AccountMenuComponent, SidebarComponent],
  template: `
    <header
      class="flex min-h-16 shrink-0 items-center gap-2 border-b border-gray-200 bg-white px-3 sm:gap-4 sm:px-6 lg:px-8"
      (window:resize)="closeDesktopMenu(menu, menuButton)"
      (window:popstate)="closeMenu(menu)"
    >
      <button
        #menuButton
        type="button"
        class="min-h-11 shrink-0 rounded-lg bg-gray-100 px-3 text-sm font-semibold text-slate-800 hover:bg-gray-200 lg:hidden"
        aria-controls="mobile-navigation"
        [attr.aria-expanded]="menuOpen()"
        (click)="openMenu(menu, menuButton)"
      >
        Menu
      </button>
      <div class="flex min-w-0 flex-1 items-center gap-3 text-sm">
        <span class="shrink truncate font-medium text-slate-900">
          📍 {{ locationLabel() }}
        </span>
        @if (context()) {
          <span class="hidden truncate text-gray-500 md:inline">{{
            context()
          }}</span>
        }
      </div>
      <app-account-menu class="shrink-0" />
    </header>

    <dialog
      #menu
      id="mobile-navigation"
      aria-labelledby="mobile-navigation-title"
      class="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-64 max-w-full overflow-hidden bg-white text-slate-800 backdrop:bg-slate-900/50"
      (close)="menuOpen.set(menu.open)"
      (cancel)="closeMenu(menu); $event.preventDefault()"
    >
      <div class="flex h-full flex-col">
        <div
          class="flex shrink-0 items-center justify-between gap-2 border-b border-gray-200 px-4 py-2"
        >
          <h2 id="mobile-navigation-title" class="text-sm font-semibold">
            Navegação
          </h2>
          <button
            type="button"
            class="min-h-11 rounded-lg px-3 text-sm font-semibold hover:bg-gray-100"
            autofocus
            (click)="closeMenu(menu)"
          >
            Fechar
          </button>
        </div>
        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <app-sidebar
            class="block min-h-full"
            [activeItem]="activeItem()"
            (navigationSelected)="closeMenu(menu)"
          />
        </div>
      </div>
    </dialog>
  `,
})
export class AppHeaderComponent {
  readonly activeItem = input.required<NavItemId>();
  readonly locationLabel = input('Brasília, DF');
  readonly context = input('Plataforma de participação cidadã');
  readonly menuOpen = signal(false);

  openMenu(dialog: HTMLDialogElement, trigger: HTMLButtonElement): void {
    trigger.focus({preventScroll: true});
    dialog.showModal();
    this.menuOpen.set(true);
  }

  closeMenu(dialog: HTMLDialogElement): void {
    if (dialog.open) dialog.close();
    this.menuOpen.set(false);
  }

  closeDesktopMenu(
    dialog: HTMLDialogElement,
    trigger: HTMLButtonElement,
  ): void {
    if (dialog.open && trigger.getClientRects().length === 0)
      this.closeMenu(dialog);
  }
}
