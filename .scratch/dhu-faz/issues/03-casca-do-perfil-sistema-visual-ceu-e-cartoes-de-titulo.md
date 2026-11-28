# 03: Casca do Perfil: sistema visual, Céu e cartões de título

**What to build:** Ao abrir o Perfil (via prévia), a Dhu rola por uma página com a identidade visual definitiva: o Céu começa num crepúsculo roxo/rosa/âmbar no topo e escurece até a noite estrelada conforme a rolagem, com meteoros cruzando de vez em quando (ainda só decorativos). Todas as seções existem na ordem combinada, cada uma aberta por um cartão de título no estilo Friends ("Aquele em que…"), com conteúdo ainda vazio. A aba do navegador diz "Aquele em que a Dhu faz quase 23". No desktop, a composição já é editorial e assimétrica, em colunas, com um espaço lateral reservado para o Player.

Ver spec: Solution; Implementation Decisions "Sistema visual", "Céu", "Cartões de título", "Responsividade"; GLOSSARY (Céu, Perfil).

**Blocked by:** 01 (Esqueleto publicado com Contagem Regressiva)

**Status:** done

- [x] Tokens de cor: base noturna em roxo profundo, gradiente de crepúsculo, acentos cromados/holográficos, verde-limão reservado a Acerto, rosa reservado à Quarta
- [x] Tipografia em três papéis (display expressiva, grotesca de leitura, LCD de 7 segmentos com segmentos apagados visíveis), fontes hospedadas no próprio site com subconjunto de caracteres
- [x] Céu: gradiente crepúsculo → noite ligado à rolagem, estrelas e meteoros periódicos leves, sem travar a rolagem a 120 Hz
- [x] Seções na ordem: Intro, Contador, Quem sou eu, Mural, Player, Depoimentos, Recado, créditos; textos dos cartões de título vêm do conteúdo
- [x] Componente de cartão de título reutilizado por todas as seções
- [x] Título da página: "Aquele em que a Dhu faz quase 23"
- [x] Layout respeita as áreas seguras do iPhone; nada cortado a 440 pt
- [x] Desktop: composição em colunas assimétricas, com coluna lateral reservada ao Player e ao Mapa
- [x] `prefers-reduced-motion` desliga meteoros e suaviza transições
- [x] Testes de ponta a ponta: seções na ordem com os títulos do conteúdo de exemplo, título da página, nenhuma rolagem horizontal a 440×956 e no desktop

## Comments

**2026-12-03 (agente):** Implementado. Resumo das decisões:

- **Fontes:** a grotesca de leitura é a Instrument Sans (peso variável 400–700, subconjunto latino), da mesma família da Instrument Serif já usada no display. Tudo em `public/fonts`, com licenças em `LICENCAS.md` e `unicode-range` no `@font-face`.
- **Céu** (`perfil/ceu.ts`): camada fixa do tamanho da tela. A rolagem só muda `--noite` (0 a 1), que mexe na opacidade de duas camadas promovidas ao compositor (`will-change: opacity`): o crepúsculo e a noite. A noite fica completa a 60% da rolagem. As estrelas são malhas de `radial-gradient` em CSS, e os meteoros são três animações de CSS com ciclos longos (13 s, 19 s e 29 s). Com "reduzir movimento", os meteoros somem, as estrelas param de cintilar e os cartões só aparecem com um esmaecer, sem deslizar.
- **Seções:** a ordem fica em `perfil/secoes.ts` (útil para o Mapa, ticket 09). Os textos dos cartões ficam em `conteudo.perfil.cartoesDeTitulo`. Os textos reais em `conteudo.ts` são **provisórios, propostos pelo agente**: o Autor deve revisá-los.
- **Desktop (≥ 64rem):** duas colunas assimétricas. O Player sai da coluna principal e fica fixo na lateral.
- **Para os próximos tickets:**
  - O Mapa (09) ainda precisa de um lugar nessa coluna lateral, junto com o Player.
  - O Céu está com `pointer-events: none` e `aria-hidden`. O Lumos e o meteoro tocável (11) vão precisar de alvos próprios, de pelo menos 44 px, por cima dele.
