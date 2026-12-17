import { Routes } from '@angular/router';
import { Inicio } from './inicio/inicio';

export const routes: Routes = [
  { path: '', component: Inicio },
  {
    path: 'painel',
    loadComponent: () => import('./painel/painel').then((m) => m.Painel),
  },
  { path: '**', redirectTo: '' },
];
