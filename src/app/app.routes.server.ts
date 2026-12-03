import { RenderMode, ServerRoute } from '@angular/ssr';

/** Todas as rotas viram páginas estáticas no build; não há servidor de renderização. */
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
