import { InjectionToken } from '@angular/core';
import { conteudo } from './conteudo';
import { Conteudo } from './conteudo.model';

/** A fonte única de conteúdo do site. */
export const CONTEUDO = new InjectionToken<Conteudo>('CONTEUDO', {
  providedIn: 'root',
  factory: () => conteudo,
});
