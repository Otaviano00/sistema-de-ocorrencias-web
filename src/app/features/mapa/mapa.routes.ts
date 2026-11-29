import {Routes} from '@angular/router';
import {MapaPageComponent} from './mapa.component';

export const MAPA_ROUTES: Routes = [
  {
    // Mantém a mesma instância do mapa ao abrir ou fechar um detalhe.
    matcher: segments => {
      if (segments.length > 1) return null;

      const [id] = segments;
      return id
        ? {consumed: segments, posParams: {ocorrenciaId: id}}
        : {consumed: segments};
    },
    component: MapaPageComponent,
  },
];
