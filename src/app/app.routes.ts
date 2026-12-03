import { Routes } from '@angular/router';
import { Inicio } from './inicio/inicio';

export const routes: Routes = [
  { path: '', component: Inicio },
  // Fora da trava da Contagem Regressiva: os Convidados escrevem antes da data.
  {
    path: 'convite',
    title: 'Convite · Dhu Faz',
    loadComponent: () => import('./convite/convite').then((m) => m.Convite),
  },
  { path: '**', redirectTo: '' },
];
