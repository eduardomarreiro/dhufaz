# 04: Intro e Contador completos, com sons

**What to build:** A Dhu vê a Intro em estilo Flash de 2005 (com a piada de "pular intro") e, com um único toque, entra no Perfil: os sons são liberados e o Contador começa. "Dhuzinha faz 20" aparece, o último dígito faz o Giro como um rolo de caça-níquel, desacelera e trava no 27; o 27 acende em verde (Acerto), pisca duas vezes como LCD, o 7 balança e cai com gravidade enquanto o 3 sobe do chão e "quase" entra empurrando o número: "Dhuzinha faz quase 23". Tocar no número repete a sequência. Sons curtos e originais acompanham o clique, a abertura e o Acerto, com um botão discreto para desligar.

Ver spec: Implementation Decisions "Contador" (inclui a decisão validada em protótipo) e "Intro e som"; GLOSSARY (Intro, Contador, Giro, Correção, Acerto). Protótipo de referência: `prototypes/contador-PROTOTYPE/` (descartável; reescrever, não copiar).

**Blocked by:** 03 (Casca do Perfil: sistema visual, Céu e cartões de título)

**Status:** ready-for-agent

Tempos padrão validados no protótipo (devem morar no conteúdo, ajustáveis):

```
entradaDuracao 0.7 · atrasoGiro 0.35 · giroDuracao 2.6 · voltas 2 · giroEase power4.out
pausaTrava 0.12 · acendeDuracao 0.18 (pulo de escala 7% + brilho radial)
piscadas 2 · piscadaDuracao 0.34 · pausaTroca 0.35
trocaDuracao 0.9 (7 balança 14%, cai 75% com power2.in; 3 sobe a partir de 42%, 55%, back.out(1.8))
quaseAtraso 0.45 (fração da troca) · quaseDuracao 0.6 · quaseEase power3.out · retornoCorDuracao 0.5
```

- [ ] Intro com um único toque para entrar; o toque destrava o áudio (Web Audio) e inicia o Contador
- [ ] Contador implementado como máquina de estados explícita (Giro → Trava em 27 → Acerto → Correção → Final), separada da camada de animação (GSAP)
- [ ] Correção "A · Gravidade" como no protótipo; o 2 volta à cor normal enquanto o 3 sobe
- [ ] Tocar no número no estado Final repete a sequência inteira (a Teimosia fica para o ticket 10, mas a máquina de estados já conta as repetições)
- [ ] `prefers-reduced-motion`: Contador mostra direto o estado Final
- [ ] Texto acessível sempre "Dhuzinha faz quase 23"
- [ ] Efeitos sonoros originais (clique, abertura da Intro, Acerto); botão de som com preferência salva no aparelho
- [ ] Todos os tempos e curvas vêm do conteúdo
- [ ] Testes de ponta a ponta com relógio controlado: Intro leva ao Contador; ao fim da sequência a frase é "Dhuzinha faz quase 23"; toque repete; com reduzir movimento o estado final aparece de imediato; preferência de som persiste após recarregar
