import {provideHttpClient} from '@angular/common/http';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {AcompanhamentosApiService} from '../../../../core/services/acompanhamentos-api.service';
import {API_URL} from '../../../../core/tokens/api-url.token';
import {OccurrenceDetail} from '../../occurrences.service';
import {OccurrenceDetailComponent} from './occurrence-detail.component';

describe('OccurrenceDetailComponent', () => {
  let fixture: ComponentFixture<OccurrenceDetailComponent>;

  const occurrence: OccurrenceDetail = {
    id: 9,
    latitude: -15.7939,
    longitude: -47.8828,
    status: 'PENDING',
    description: 'Buraco próximo ao semáforo.',
    category: 'Vias',
    region: 'Asa Norte',
    cover: 'buraco.png',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OccurrenceDetailComponent],
      providers: [
        provideHttpClient(),
        {provide: API_URL, useValue: 'http://api.test'},
        {provide: AcompanhamentosApiService, useValue: {follow: vi.fn()}},
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OccurrenceDetailComponent);
  });

  function show(detail: OccurrenceDetail) {
    fixture.componentRef.setInput('ocorrencia', detail);
    fixture.detectChanges();
  }

  function photo(): HTMLImageElement | null {
    return (fixture.nativeElement as HTMLElement).querySelector('img');
  }

  it('mostra a foto pública da ocorrência quando ela tem imagem', () => {
    show(occurrence);

    expect(photo()?.getAttribute('src')).toBe(
      'http://api.test/occurrences/9/cover',
    );
    expect(photo()?.getAttribute('alt')).toBe('Foto da ocorrência #9');
  });

  it('mostra a foto somente para ocorrências que têm imagem', () => {
    show({...occurrence, id: 8, cover: null});
    expect(photo()).toBeNull();

    show(occurrence);
    expect(photo()?.getAttribute('src')).toBe(
      'http://api.test/occurrences/9/cover',
    );
  });

  it('esconde a foto quando ela não carrega', () => {
    show(occurrence);
    const image = photo();
    expect(image).not.toBeNull();

    image?.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(photo()).toBeNull();
  });

  it('volta a mostrar a foto ao abrir outra ocorrência depois de uma falha', () => {
    show(occurrence);
    photo()?.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    show({...occurrence, id: 10, cover: 'poste.jpg'});

    expect(photo()?.getAttribute('src')).toBe(
      'http://api.test/occurrences/10/cover',
    );
  });
});
