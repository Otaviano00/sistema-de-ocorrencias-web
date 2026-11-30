import {ComponentFixture, TestBed} from '@angular/core/testing';
import {PaginationComponent} from './pagination.component';

describe('PaginationComponent', () => {
  let fixture: ComponentFixture<PaginationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginationComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(PaginationComponent);
    fixture.componentRef.setInput('page', 1);
    fixture.componentRef.setInput('pageSize', 5);
    fixture.componentRef.setInput('total', 12);
    fixture.detectChanges();
  });

  it('shows the visible range and emits next page', () => {
    const component = fixture.componentInstance;
    const emitted = vi.fn();
    component.pageChange.subscribe(emitted);
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('1–5 de 12');
    const buttons = Array.from(element.querySelectorAll('button'));
    buttons.at(-1)?.click();
    expect(emitted).toHaveBeenCalledWith(2);
  });
});
