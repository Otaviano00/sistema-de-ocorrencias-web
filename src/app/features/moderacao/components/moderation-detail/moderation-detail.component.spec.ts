import {provideHttpClient} from '@angular/common/http';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {OccurrenceDetail} from '../../../../core/services/ocorrencias-api.service';
import {API_URL} from '../../../../core/tokens/api-url.token';
import {ModerationDetailComponent} from './moderation-detail.component';

describe('ModerationDetailComponent', () => {
  let fixture: ComponentFixture<ModerationDetailComponent>;

  const occurrence: OccurrenceDetail = {
    id: 9,
    description: 'Buraco próximo ao semáforo.',
    category: 'Vias',
    region: 'Asa Norte',
    latitude: -15.7939,
    longitude: -47.8828,
    status: 'PENDING',
    cover: 'buraco.png',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModerationDetailComponent],
      providers: [
        provideHttpClient(),
        {provide: API_URL, useValue: 'http://api.test'},
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ModerationDetailComponent);
  });

  function show(detail: OccurrenceDetail) {
    fixture.componentRef.setInput('ocorrencia', detail);
    fixture.detectChanges();
  }

  function photo(): HTMLImageElement | null {
    return (fixture.nativeElement as HTMLElement).querySelector('img');
  }

  it('mostra a foto da ocorrência para a moderação', () => {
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
});
