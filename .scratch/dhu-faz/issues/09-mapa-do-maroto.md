# 09: Mapa do Maroto

**What to build:** A Dhu toca em "Juro solenemente não fazer nada de bom" e o Mapa se desenha: as seções do Perfil aparecem como lugares, e pegadas com o nome "Dhulyanne" marcam onde ela está. Tocar num lugar leva direto à seção. "Malfeito feito" fecha o Mapa. No celular o Mapa cobre a tela; no desktop ocupa um painel lateral sem esconder o Perfil.

Ver spec: Implementation Decisions "Mapa"; GLOSSARY (Mapa).

**Blocked by:** 03 (Casca do Perfil: sistema visual, Céu e cartões de título)

**Status:** ready-for-agent

- [ ] Gatilho "Juro solenemente não fazer nada de bom" sempre alcançável; fechamento com "Malfeito feito" (e Esc no desktop)
- [ ] Lugares do Mapa gerados a partir das seções do Perfil e seus títulos
- [ ] Pegadas com "Dhulyanne" acompanham a seção atual pela rolagem
- [ ] Tocar num lugar rola até a seção e fecha o Mapa no celular
- [ ] Camada sobreposta no celular, painel lateral no desktop; alvos de toque ≥44 px
- [ ] Animação de "tinta se desenhando" respeita reduzir movimento
- [ ] Testes de ponta a ponta: abrir, lugares listados, ir para uma seção, marcador na seção atual, fechar
