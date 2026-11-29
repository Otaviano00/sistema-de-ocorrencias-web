import type {LatLngTuple} from 'leaflet';

export const MAP_CONFIG = {
  center: [-15.7939, -47.8828] as LatLngTuple,
  zoom: 12,
  tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  tileOptions: {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    updateWhenIdle: true,
    keepBuffer: 0,
  },
};
