/** Os mesmos limites estão nas restrições da tabela, em `supabase/migrations/`. */
export const LIMITE_DO_NOME = 60;
export const LIMITE_DO_TEXTO = 800;

/** Um Depoimento como sai do Convite, pronto para ser salvo. */
export interface NovoDepoimento {
  /** UUID gerado no aparelho: reenviar o mesmo Depoimento não cria outro. */
  id: string;
  nome: string;
  texto: string;
  /** Foto já reduzida, em JPEG. */
  foto: Blob | null;
}
