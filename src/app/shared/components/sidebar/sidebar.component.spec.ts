import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {SessionService, UserRole} from '../../../core/services/session.service';
import {SidebarComponent} from './sidebar.component';

describe('SidebarComponent management access', () => {
  const session = {role: vi.fn<() => UserRole | null>()};

  function render(role: UserRole | null) {
    session.role.mockReturnValue(role);
    TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [
        provideRouter([]),
        {provide: SessionService, useValue: session},
      ],
    });
    const fixture: ComponentFixture<SidebarComponent> =
      TestBed.createComponent(SidebarComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('hides management from visitors and citizens', () => {
    const visitor = render(null);
    expect(visitor.textContent).not.toContain('Gestão');
  });

  it('shows only moderation to moderators', () => {
    TestBed.resetTestingModule();
    const moderator = render('MODERATOR');
    expect(moderator.textContent).toContain('Moderação');
    expect(moderator.textContent).not.toContain('Administração');
  });

  it('shows moderation and administration to administrators', () => {
    TestBed.resetTestingModule();
    const admin = render('ADMIN');
    expect(admin.textContent).toContain('Moderação');
    expect(admin.textContent).toContain('Administração');
  });
});
