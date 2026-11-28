# 10: Registro de Easter eggs, placar, Regras e Teimosia

**What to build:** A Dhu vê um placar discreto "segredos encontrados: X/7" e um cartão de Regras no tom de Meninas Malvadas com dicas ("Regra nº 3: às vezes vale segurar o dedo no céu"). O primeiro Easter egg funciona: depois de repetir o Contador duas vezes, o terceiro toque no "23" faz o Contador se cansar, admitir "tá bom, 27… mas fica entre nós" e voltar ao "quase 23"; isso dá um Acerto (verde + som) e soma 1 no placar. O progresso fica salvo no aparelho e continua ao voltar.

Ver spec: Implementation Decisions "Easter eggs" e "Contador" (regra da Teimosia); GLOSSARY (Easter egg, Acerto, Regras).

**Blocked by:** 04 (Intro e Contador completos, com sons)

**Status:** ready-for-agent

- [ ] Registro central de Easter eggs (7 identificadores conhecidos), persistido no armazenamento local, expondo placar e disparando Acerto (verde + som)
- [ ] Placar "segredos encontrados: X/7" discreto e consistente com a identidade
- [ ] Cartão de Regras com uma dica por Easter egg, textos no conteúdo
- [ ] Teimosia: 2 repetições normais (valor no conteúdo), no 3º toque admite e volta ao Final; contagem zera após a Teimosia ou ao recarregar
- [ ] Encontrar o mesmo Easter egg de novo não soma de novo
- [ ] Testes de ponta a ponta: Teimosia no 3º toque, placar 1/7, placar persiste após recarregar, repetir a Teimosia não soma
