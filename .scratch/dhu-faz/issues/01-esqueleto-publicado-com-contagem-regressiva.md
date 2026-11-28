# 01: Esqueleto publicado com Contagem Regressiva

**What to build:** Quem abre o endereço definitivo do site antes de 27/12 (00:00, horário de Brasília) vê a Contagem Regressiva ("Dhuzinha faz… em N dias", com dígitos de LCD). O Autor, abrindo uma vez o link secreto de prévia, passa a ver no próprio aparelho o Perfil (por enquanto uma página vazia que diz "Perfil"), mesmo antes da data. O site é estático, fica fora de buscadores e é publicado automaticamente a cada push. Esta fatia monta as fundações que todas as outras usam: a fonte de conteúdo injetável, o relógio injetável e o teste de ponta a ponta no motor do Safari.

Ver spec: `.scratch/dhu-faz/spec.md` (Implementation Decisions: Arquitetura geral, Fonte de conteúdo, Relógio, Contagem Regressiva e prévia; Testing Decisions: Ponto de teste 1).

**Blocked by:** None (can start immediately)

**Status:** done

- [x] App Angular (versão estável atual, standalone, signals) com todas as rotas pré-renderizadas como páginas estáticas, sem servidor de renderização
- [x] Módulo de conteúdo único e tipado, fornecido por injeção de dependência; uma configuração de build de teste troca o conteúdo real por um conteúdo de exemplo
- [x] Serviço de relógio injetável é a única fonte de "agora"; fuso fixo America/Sao_Paulo (UTC−3)
- [x] Antes de 2026-12-27T00:00−03:00 a raiz mostra a Contagem Regressiva (dias, horas, minutos); na virada, o Perfil aparece sem recarregar
- [x] Um parâmetro secreto de prévia na URL libera o Perfil e fica lembrado no aparelho (armazenamento local)
- [x] Meta `noindex, nofollow` em todas as páginas e `robots.txt` bloqueando tudo; nenhuma ferramenta de estatística
- [x] Playwright rodando sobre o site gerado, com WebKit em 440×956 como alvo principal e uma passada em viewport desktop; relógio controlado pela API de relógio do Playwright
- [x] Testes cobrem: Contagem Regressiva antes da data, virada à meia-noite, prévia secreta liberando e sendo lembrada, `noindex` presente
- [x] README curto explica como rodar, testar e trocar conteúdo
- [x] **Autor:** cria o repositório privado no GitHub e a conta na Vercel e conecta os dois; o site está publicado no subdomínio `vercel.app` definitivo, que não muda mais (o QR pode ser impresso)

## Comments

**2026-12-02 (agente):** Implementado e publicado em https://dhufaz.vercel.app (projeto `dhufaz` na Vercel, repositório privado `eduardomarreiro/dhufaz`). Falta só o Autor ligar a conta do GitHub na Vercel (Account Settings → Authentication → Connect GitHub). Depois disso, `npx vercel git connect` liga o repositório e cada push na `main` passa a publicar sozinho. Até lá, publicar com `npx vercel deploy --prod`.

**2026-12-02 (agente):** GitHub conectado na Vercel e repositório ligado com `vercel git connect`. Conferido: um push na `main` gerou sozinho um deploy de produção (Ready) em https://dhufaz.vercel.app. Ticket concluído.
