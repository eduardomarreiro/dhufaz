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

O relógio é controlado pela API de relógio do Playwright (`page.clock`). Veja `e2e/apoio.ts`.

## Trocar conteúdo

Todo texto e valor que o Autor personaliza fica em **`src/app/conteudo/conteudo.ts`**, com o tipo
definido em `conteudo.model.ts`. Os componentes leem o conteúdo pelo token `CONTEUDO`, nunca
direto do arquivo.

O build de teste troca `conteudo.ts` por `conteudo.exemplo.ts` (ver `fileReplacements` em
`angular.json`). Ao adicionar um campo ao modelo, preencha os dois arquivos.

## Peças compartilhadas

- **Relógio** (`src/app/relogio/relogio.ts`): a única fonte de "agora". Também define o fuso fixo
  (UTC−3) e o instante de abertura do Perfil.
- **Prévia** (`src/app/previa/previa.ts`): o parâmetro secreto lembrado no aparelho. É só uma trava
  visual, não é segurança.

## Publicação

Cada push na branch `main` publica sozinho na Vercel (`vercel.json`). O site não aparece em
buscadores: `noindex, nofollow` em todas as páginas, `robots.txt` bloqueando tudo e o cabeçalho
`X-Robots-Tag`. Não há nenhuma ferramenta de estatística.
