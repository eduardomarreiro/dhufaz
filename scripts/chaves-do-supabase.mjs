/** O que os comandos do Autor sabem sobre as chaves do Supabase. */

/** As chaves privadas começam com `sb_secret_` ou são um JWT com o papel `service_role`. */
export function ehChavePrivada(chave) {
  if (chave.startsWith('sb_secret_')) return true;
  const corpo = chave.split('.')[1];
  if (!corpo) return false;
  try {
    return JSON.parse(Buffer.from(corpo, 'base64url').toString()).role === 'service_role';
  } catch {
    return false;
  }
}

/**
 * As chaves novas (`sb_…`) vão só em `apikey`: não são JWT. As antigas são JWT e vão
 * também em `authorization`.
 */
export function cabecalhosDaChave(chave) {
  return chave.startsWith('eyJ')
    ? { apikey: chave, authorization: `Bearer ${chave}` }
    : { apikey: chave };
}
