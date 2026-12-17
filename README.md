# Dhu Faz

O Perfil de aniversário da Dhu: um site estático em Angular, pré-renderizado e publicado na Vercel.
A spec está em `.scratch/dhu-faz/spec.md` e o vocabulário em `GLOSSARY.md`.

## Rodar

```sh
npm install
npm start          # http://localhost:4200, com o conteúdo real
```

Antes de 27/12/2026 (00:00, horário de Brasília) a raiz mostra a Contagem Regressiva.
Para ver o Perfil antes disso, abra a raiz com `?previa=<segredo>`, usando o segredo de
`src/app/conteudo/conteudo.ts`. O aparelho lembra a prévia depois da primeira vez. Para
esquecer, apague a chave `dhufaz.previa` do armazenamento local do navegador.

## Testar

```sh
npx playwright install webkit   # só na primeira vez
npm run typecheck
npm test                        # Playwright: gera os builds e roda tudo
```

`npm test` gera dois builds e serve cada um:

- **build de teste** (`npm run build:teste`, em `dist/teste`): usa o conteúdo de exemplo.
  Roda no WebKit em 440×956 (iPhone 16 Pro Max, projeto `iphone`) e em viewport desktop
  (projeto `desktop`).
- **build real** (`npm run build`, em `dist/dhufaz`): só os testes de fumaça (`e2e/fumaca.spec.ts`,
  projeto `fumaca`), para garantir que o conteúdo real renderiza.

O projeto `comandos` testa, sem navegador, o `npm run faixas` contra um oEmbed falso e a
Sequência do Contador com uma animação instantânea e um relógio de mentira.

O relógio é controlado pela API de relógio do Playwright (`page.clock`). Veja `e2e/apoio.ts`.

## Trocar conteúdo

Todo texto e valor que o Autor personaliza fica em **`src/app/conteudo/conteudo.ts`**, com o tipo
definido em `conteudo.model.ts`. Os componentes leem o conteúdo pelo token `CONTEUDO`, nunca
direto do arquivo.

Os dois arquivos de conteúdo só podem ter importações de tipo (`import type`): o `npm run faixas`
os lê direto no Node.

O build de teste troca `conteudo.ts` por `conteudo.exemplo.ts` (ver `fileReplacements` em
`angular.json`). Ao adicionar um campo ao modelo, preencha os dois arquivos.

## Quem sou eu, Recado e créditos

- `quemSouEu`: os valores do "Quem sou eu" (apelidos, signo, paixões, música do momento, frase do
  perfil, humor de hoje). Um campo vazio (`''` ou `[]`) não aparece no Perfil. `amostra` é o nome
  da amostra roxa ao lado.
- `recado`: o Recado, um item por parágrafo, e a `assinatura` (vazia, não aparece). Enquanto
  existir o campo `provisorio`, o Recado aparece com essa marca à vista: apague-o quando escrever o
  definitivo.
- `creditos`: as linhas dos créditos do episódio e a frase final, "Isso é tudo.".

## Mapa

- `mapa`: as frases do Mapa do Maroto (`abrir`, "Juro solenemente não fazer nada de bom", e
  `fechar`, "Malfeito feito"), o `titulo` lido por leitores de tela e o nome das `pegadas`.
- Os lugares do Mapa saem sozinhos das seções do Perfil (`src/app/perfil/secoes.ts`) e dos seus
  cartões de título: uma seção nova aparece no Mapa sem mexer nele. Para criar uma seção, cadastre-a
  em `secoes.ts` (`id`, chave do `cartao`, `componentes` que ficam dentro dela e, se for o caso,
  `lateral`), acrescente o texto do cartão em `cartoesDeTitulo` no conteúdo e crie o componente. O
  número, a ordem e o acompanhamento da rolagem vêm do cadastro.
- No celular, "Juro solenemente…" some enquanto a tela do Player passa por baixo dele, para nada
  ficar por cima do vídeo (ADR-0001). A tela do Player é marcada com `data-nada-por-cima`.

## Easter eggs

Tudo em `easterEggs`, no conteúdo: o placar, as dicas das `regras` e os textos e limiares de cada
Easter egg.

- `teimosia`: quantas repetições do Contador antes de ele se cansar, a frase e quanto tempo ela fica.
- `lumos`: a `frase` escondida que a luz da varinha revela e o `toqueLongo` (segundos com o dedo no
  Céu). Enquanto existir o campo `provisorio`, a frase aparece com essa marca à vista: apague-o
  quando escrever a definitiva.
- `meteoro`: o `pedido` ("faça um pedido") que aparece quando a Dhu toca no meteoro.
- `quartaRosa`: o texto do `adesivo` "nas quartas usamos rosa" e por quantos segundos (`duracao`)
  ele deixa o site rosa. Às quartas (em Brasília) o site já fica rosa sozinho.
- `porQueRoxo`: o que a amostra roxa do "Quem sou eu" conta quando a Dhu toca nela.
- `muitasHorasDepois`: o texto do `cartao` e o `minimoFora` (segundos fora do site, em segundo
  plano) para ele aparecer na volta.

O meteoro, a luz do Lumos, os cartões e o anúncio do Acerto desviam do vídeo do Player pelo módulo
`src/app/perfil/por-cima-do-perfil.ts`, como manda o ADR-0001: quem aparece só diz o gatilho e o
conteúdo. A ordem das camadas fixas sobre o Perfil (`--camada-*`) fica em `src/styles.css`.

## Mural

Cada foto é uma entrada em `mural.fotos`, no conteúdo, na ordem da colagem:

- `id`: nome curto e único. A inclinação e o deslocamento da polaroide saem dele
  (`src/app/mural/colagem.ts`), então a colagem é sempre a mesma e trocar uma foto não mexe nas
  outras. Se não gostar de como uma caiu, troque o `id`.
- `origem`: o endereço da imagem. As fotos reais ficam em `public/mural/` e vão como
  `/mural/nome.jpg`: salve em JPEG, com o lado maior em 1280 px e sem os metadados da câmera (o
  site usa o arquivo como ele está). Fotos de `images.unsplash.com` vão sem `?`: o site pede o
  tamanho e o formato (AVIF/WebP) certos para cada aparelho.
- `descricao`: o que a foto mostra, para leitores de tela.
- `destaque: true` deixa a foto maior. `legenda` e `data` (`AAAA-MM-DD`, vira a data laranja da
  câmera) são opcionais: sem elas, o visor não mostra nada no lugar.
- `credito`: o fotógrafo de uma foto provisória do Unsplash. As fotos reais não precisam.

## Player e Playlist

Cada Faixa é uma linha em `player.playlist`, no conteúdo: o id do vídeo no YouTube (o que vem
depois de `watch?v=`), o título e o artista, na ordem em que tocam. O adesivo do Spotify aparece
quando `player.spotify` recebe o endereço da playlist.

Depois de trocar uma Faixa, e de novo antes do aniversário, rode:

```sh
npm run faixas     # pergunta ao YouTube se cada vídeo pode ser incorporado
```

Algumas gravadoras só bloqueiam na hora de tocar (erros 101/150). O Player pula essas Faixas
sozinho, mas vale ouvir a Playlist inteira no Player antes de publicar.

## Peças compartilhadas

- **Relógio** (`src/app/relogio/relogio.ts`): a única fonte de "agora". Também define o fuso fixo
  (UTC−3) e o instante de abertura do Perfil.
- **Prévia** (`src/app/previa/previa.ts`): o parâmetro secreto lembrado no aparelho. É só uma trava
  visual, não é segurança.
- **Sons** (`src/app/som/`): os efeitos são sintetizados com Web Audio (partituras em `efeitos.ts`),
  sem arquivos de áudio. O toque na Intro libera o áudio, e a escolha de desligar fica no aparelho.
- **Player** (`src/app/player/`): todo o contato com o YouTube passa por `youtube.ts`, o adaptador
  da IFrame API (ver `docs/adr/0001`). Nos testes, `e2e/youtube-simulado.ts` faz o papel dele.
- **Contador** (`src/app/contador/`): `sequencia.ts` decide a fase (sem Angular nem GSAP) e `animacao.ts` só desenha (GSAP).
  Os tempos e as curvas ficam em `contador.tempos`, no conteúdo.

## Publicação

Cada push na branch `main` publica sozinho na Vercel (`vercel.json`). O site não aparece em
buscadores: `noindex, nofollow` em todas as páginas, `robots.txt` bloqueando tudo e o cabeçalho
`X-Robots-Tag`. Não há nenhuma ferramenta de estatística.
