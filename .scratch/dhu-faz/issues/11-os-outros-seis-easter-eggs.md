# 11: Os outros seis Easter eggs

**What to build:** A Dhu encontra os seis Easter eggs restantes, cada um dando um Acerto e somando no placar:

1. **Lumos** (Harry Potter): segurar o dedo no Céu (ou clique mantido no desktop) acende uma luz de varinha que revela uma frase escondida escrita pelo Autor.
2. **Meteoro** (Luan Santana): tocar num meteoro que passa mostra "faça um pedido".
3. **Quarta rosa** (Meninas Malvadas): às quartas-feiras o site fica rosa sozinho; em qualquer dia, o adesivo "nas quartas usamos rosa" ativa o rosa por um momento.
4. **Por que roxo?** (Justin Bieber): tocar na amostra roxa do "Quem sou eu" revela que roxo é a cor favorita dele também.
5. **Muitas horas depois…** (Bob Esponja): ao voltar ao site depois de deixá-lo em segundo plano por um tempo mínimo, aparece o cartão de passagem de tempo.
6. **Ohana** (Lilo & Stitch): "Ohana quer dizer família" escondido na seção de Depoimentos.

Ver spec: User Stories 91–97; Implementation Decisions "Easter eggs" e "Céu".

**Blocked by:** 07 (Quem sou eu, Recado e créditos), 08 (Depoimentos na agenda e comando de Congelamento), 10 (Registro de Easter eggs, placar, Regras e Teimosia)

**Status:** ready-for-agent

- [ ] Os seis Easter eggs usam o registro central do ticket 10
- [ ] Lumos: duração do toque longo no conteúdo; frase do Autor no conteúdo (provisória marcada até lá)
- [ ] Meteoro: alvo de toque ≥44 px apesar do movimento
- [ ] Quarta rosa: automática às quartas no fuso do relógio; adesivo ativa temporariamente em qualquer dia; só o adesivo conta como encontrado em dias que não são quarta, e a quarta automática também conta
- [ ] "Muitas horas depois…": usa a mudança de visibilidade da página com tempo mínimo fora vindo do conteúdo
- [ ] Ohana escondido na seção de Depoimentos, sem depender de dados dos Convidados
- [ ] Nenhuma imagem de personagem, logo ou trecho de áudio/vídeo de terceiros
- [ ] Testes de ponta a ponta com relógio controlado: cada Easter egg encontrado soma no placar; quarta-feira deixa rosa automaticamente; adesivo funciona em outro dia; placar chega a 7/7 com o ticket 10
