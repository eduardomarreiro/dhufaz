import { InjectionToken } from '@angular/core';
import { conteudo } from './conteudo';
import { Conteudo } from './conteudo.model';

/** A fonte única do conteúdo que o Autor escreve. */
export const CONTEUDO = new InjectionToken<Conteudo>('CONTEUDO', {
  providedIn: 'root',
  factory: () => conteudo,
});
