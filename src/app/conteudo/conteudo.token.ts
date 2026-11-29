import { InjectionToken } from '@angular/core';
import { conteudo } from './conteudo';
import { Conteudo, DepoimentoCongelado } from './conteudo.model';
import { depoimentosCongelados } from './depoimentos-congelados';

/** A fonte única do conteúdo que o Autor escreve. Os Depoimentos vêm de `DEPOIMENTOS_CONGELADOS`. */
export const CONTEUDO = new InjectionToken<Conteudo>('CONTEUDO', {
  providedIn: 'root',
  factory: () => conteudo,
});

/**
 * Os Depoimentos que o Congelamento trouxe para dentro do site, na ordem em que
 * chegaram. O Perfil só lê daqui: nunca consulta o Supabase.
 */
export const DEPOIMENTOS_CONGELADOS = new InjectionToken<readonly DepoimentoCongelado[]>(
  'DEPOIMENTOS_CONGELADOS',
  { providedIn: 'root', factory: () => depoimentosCongelados },
);
