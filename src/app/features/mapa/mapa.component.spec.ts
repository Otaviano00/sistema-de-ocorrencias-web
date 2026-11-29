import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {of, throwError} from 'rxjs';
import {OcorrenciasApiService} from '../../core/services/ocorrencias-api.service';
import {MapaPageComponent} from './mapa.component';

const api = {
  list: vi.fn(),
  getById: vi.fn(),
};

describe('MapaPageComponent', () => {
  let fixture: ComponentFixture<MapaPageComponent>;
  let component: MapaPageComponent;

  beforeEach(async () => {
    vi.clearAllMocks();
    api.list.mockReturnValue(
      of([{id: 9, latitude: -15.763, longitude: -47.878, status: 'PENDING'}]),
    );
    api.getById.mockReturnValue(
      of({
        id: 9,
        description: 'Buraco na via',
        category: 'Vias',
        region: 'Asa Norte',
        latitude: -15.763,
        longitude: -47.878,
        status: 'PENDING',
        cover: null,
      }),
    );
    await TestBed.configureTestingModule({
      imports: [MapaPageComponent],
      providers: [
        provideRouter([]),
        {provide: OcorrenciasApiService, useValue: api},
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(MapaPageComponent);
    component = fixture.componentInstance;
  });

  it('loads markers and selects the first occurrence', () => {
    fixture.detectChanges();

    expect(component.markers()).toHaveLength(1);
    expect(api.getById).toHaveBeenCalledWith(9);
    expect(component.activeOccurrence()?.description).toBe('Buraco na via');
  });

  it('loads the detail for the route id', () => {
    fixture.componentRef.setInput('ocorrenciaId', '9');
    fixture.detectChanges();

    expect(api.getById).toHaveBeenCalledWith(9);
  });

  it('keeps an explicit error and no fake occurrence on failure', () => {
    api.list.mockReturnValue(throwError(() => new Error('offline')));

    fixture.detectChanges();

    expect(component.markers()).toEqual([]);
    expect(component.errorMessage()).toContain('carregar');
    expect(component.activeOccurrence()).toBeNull();
  });
});
