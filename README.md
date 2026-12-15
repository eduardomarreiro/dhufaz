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

O projeto `comandos` testa, sem navegador, o `npm run faixas` contra um oEmbed falso e o
`npm run congelar` contra um Supabase falso, e a Sequência do Contador com uma animação
instantânea e um relógio de mentira.

O relógio é controlado pela API de relógio do Playwright (`page.clock`). Veja `e2e/apoio.ts`.

## Trocar conteúdo

Todo texto e valor que o Autor personaliza fica em **`src/app/conteudo/conteudo.ts`**, com o tipo
definido em `conteudo.model.ts`. Os componentes leem o conteúdo pelo token `CONTEUDO`, nunca
direto do arquivo. A exceção são os Depoimentos congelados, que o Congelamento gera em
`depoimentos-congelados.ts`: eles chegam pelo token `DEPOIMENTOS_CONGELADOS`.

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
- `ohana`: o nome da ponta dobrada da capa da agenda e a `frase` escondida embaixo dela.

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

## Convite e Supabase

Os Convidados escrevem em **`/convite`**, que fica aberto mesmo durante a Contagem Regressiva.
Os Depoimentos são salvos no Supabase (ver `docs/adr/0002`), e todo o acesso passa por
`src/app/depoimentos/depoimentos-no-supabase.ts`.

Para montar o Supabase (uma vez):

1. Crie um projeto no plano gratuito em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode o arquivo `supabase/migrations/20261202000000_depoimentos.sql`. Ele cria
   a tabela, o balde de fotos e as regras de acesso: o público só insere; ler, editar e apagar
   exigem a chave privada.
3. Informe na Vercel (**Settings → Environment Variables**) e publique de novo:

   | Variável | Valor (em **Settings → API** no Supabase) |
   |---|---|
   | `SUPABASE_URL` | a URL do projeto, `https://xxxx.supabase.co` |
   | `SUPABASE_CHAVE_PUBLICA` | a chave **publishable** (ou a `anon`) |

Para usar o Convite nesta máquina, ponha as mesmas duas variáveis num `.env.local` (fora do git).
Elas são gravadas no site durante o build (`scripts/ng-com-supabase.mjs`), que recusa a chave
privada. **A chave privada nunca vai para o repositório nem para essas variáveis.**

Para esconder um Depoimento, desmarque `visivel` na tabela `depoimentos`, no painel do Supabase.

## Congelamento e publicação

O Perfil nunca consulta o Supabase: ele só mostra os Depoimentos **congelados** dentro do site.
Antes do aniversário (e de novo se chegar um Depoimento atrasado):

1. No `.env.local`, ao lado das variáveis do Convite, ponha a chave privada:

   | Variável | Valor (em **Settings → API** no Supabase) |
   |---|---|
   | `SUPABASE_CHAVE_PRIVADA` | a chave **secret** (ou a `service_role`) |

   Ela fica só nesta máquina: nunca no git, nunca na Vercel.
2. Rode:

   ```sh
   npm run congelar
   ```

   O comando lê só os Depoimentos com `visivel` marcado, na ordem em que chegaram, baixa as fotos
   para `public/depoimentos/` e gera `src/app/conteudo/depoimentos-congelados.ts` (não edite à
   mão). Rodar de novo substitui os dois por inteiro: um Depoimento escondido depois sai, e nada se
   duplica. Tudo é baixado antes de gravar: se algum pedido ao Supabase falhar, nada muda.
3. Confira a agenda com `npm start` e publique com um push na `main`, com os arquivos gerados.

Os textos da agenda (capa, botões, adesivo do sofá) ficam em `depoimentos`, no conteúdo. O build
de teste troca os Depoimentos congelados pelos de `depoimentos-congelados.exemplo.ts`.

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
