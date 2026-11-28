# 03: Casca do Perfil: sistema visual, Céu e cartões de título

**What to build:** Ao abrir o Perfil (via prévia), a Dhu rola por uma página com a identidade visual definitiva: o Céu começa num crepúsculo roxo/rosa/âmbar no topo e escurece até a noite estrelada conforme a rolagem, com meteoros cruzando de vez em quando (ainda só decorativos). Todas as seções existem na ordem combinada, cada uma aberta por um cartão de título no estilo Friends ("Aquele em que…"), com conteúdo ainda vazio. A aba do navegador diz "Aquele em que a Dhu faz quase 23". No desktop, a composição já é editorial e assimétrica, em colunas, com um espaço lateral reservado para o Player.

Ver spec: Solution; Implementation Decisions "Sistema visual", "Céu", "Cartões de título", "Responsividade"; GLOSSARY (Céu, Perfil).

**Blocked by:** 01 (Esqueleto publicado com Contagem Regressiva)

**Status:** ready-for-agent

- [ ] Tokens de cor: base noturna em roxo profundo, gradiente de crepúsculo, acentos cromados/holográficos, verde-limão reservado a Acerto, rosa reservado à Quarta
- [ ] Tipografia em três papéis (display expressiva, grotesca de leitura, LCD de 7 segmentos com segmentos apagados visíveis), fontes hospedadas no próprio site com subconjunto de caracteres
- [ ] Céu: gradiente crepúsculo → noite ligado à rolagem, estrelas e meteoros periódicos leves, sem travar a rolagem a 120 Hz
- [ ] Seções na ordem: Intro, Contador, Quem sou eu, Mural, Player, Depoimentos, Recado, créditos; textos dos cartões de título vêm do conteúdo
- [ ] Componente de cartão de título reutilizado por todas as seções
- [ ] Título da página: "Aquele em que a Dhu faz quase 23"
- [ ] Layout respeita as áreas seguras do iPhone; nada cortado a 440 pt
- [ ] Desktop: composição em colunas assimétricas, com coluna lateral reservada ao Player e ao Mapa
- [ ] `prefers-reduced-motion` desliga meteoros e suaviza transições
- [ ] Testes de ponta a ponta: seções na ordem com os títulos do conteúdo de exemplo, título da página, nenhuma rolagem horizontal a 440×956 e no desktop
