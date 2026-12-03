import { InjectionToken } from '@angular/core';

export interface ConfiguracaoDoSupabase {
  url: string;
  /** A chave pública (publishable ou anon). A privada nunca entra no site. */
  chavePublica: string;
}

export const CONFIGURACAO_DO_SUPABASE = new InjectionToken<ConfiguracaoDoSupabase>(
  'CONFIGURACAO_DO_SUPABASE',
  {
    providedIn: 'root',
    factory: () => ({ url: SUPABASE_URL, chavePublica: SUPABASE_CHAVE_PUBLICA }),
  },
);
