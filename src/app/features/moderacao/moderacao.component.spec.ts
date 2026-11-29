import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {of} from 'rxjs';
import {OcorrenciasApiService} from '../../core/services/ocorrencias-api.service';
import {ModeracaoPageComponent} from './moderacao.component';

const detail = {
  id: 9,
  description: 'Buraco na via',
  category: 'Vias',
  region: 'Asa Norte',
  latitude: -15.763,
  longitude: -47.878,
  status: 'PENDING' as const,
  cover: null,
};
const api = {
  list: vi.fn(),
  getById: vi.fn(),
  validate: vi.fn(),
  conclude: vi.fn(),
};

describe('ModeracaoPageComponent', () => {
  let fixture: ComponentFixture<ModeracaoPageComponent>;
  let component: ModeracaoPageComponent;

  beforeEach(async () => {
    vi.clearAllMocks();
    api.list.mockReturnValue(
      of([{id: 9, latitude: -15.763, longitude: -47.878, status: 'PENDING'}]),
    );
    api.getById.mockReturnValue(of(detail));
    api.validate.mockReturnValue(of({...detail, validated: true}));
    api.conclude.mockReturnValue(of({...detail, status: 'CONCLUDED'}));
    await TestBed.configureTestingModule({
      imports: [ModeracaoPageComponent],
      providers: [
        provideRouter([]),
        {provide: OcorrenciasApiService, useValue: api},
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ModeracaoPageComponent);
    component = fixture.componentInstance;
  });

  it('loads pending occurrences and their detail', () => {
    fixture.detectChanges();
    expect(component.occurrences()).toHaveLength(1);
    expect(api.getById).toHaveBeenCalledWith(9);
  });

  it.each(['validate', 'conclude'] as const)(
    '%s the selected occurrence',
    action => {
      fixture.detectChanges();
      component[action]();
      expect(api[action]).toHaveBeenCalledWith(9);
    },
  );
});
