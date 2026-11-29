# 05: Player MP4 com YouTube

**What to build:** A Dhu encontra o Player com cara de MP4 genérico de 2008 (tela colorida, botão redondo). Ao tocar play, o clipe oficial da Faixa aparece na tela do aparelho e toca dentro da página. Ela controla tudo pelo corpo do aparelho: tocar/pausar, anterior, próxima, barra de progresso, nome da Faixa e do artista, Playlist para escolher, e o aleatório "Que a sorte esteja sempre a seu favor". Faixas cujo vídeo não pode ser incorporado são puladas sozinhas. Um aviso discreto diz que o YouTube pode mostrar anúncios, e um adesivo abre a playlist "Dhu Faz" no Spotify. No desktop, o Player fica fixo na lateral enquanto ela rola. O Autor tem um comando que avisa quais Faixas não podem ser incorporadas.

Ver spec: Implementation Decisions "Player"; ADR-0001.

**Blocked by:** 03 (Casca do Perfil: sistema visual, Céu e cartões de título)

**Status:** done

- [x] YouTube IFrame Player API atrás de um adaptador único (carregar, tocar, pausar, posição/duração, eventos de estado e erro)
- [x] Vídeo sempre visível, ≥200×200 px, nada sobreposto, `playsinline`, sem autoplay; controles próprios fora do vídeo
- [x] Iframe só carregado no primeiro uso (fachada até lá)
- [x] Playlist vinda do conteúdo (id do vídeo, título, artista, ordem), *Meteoro* primeiro na Playlist inicial da spec
- [x] Erros 101/150 marcam a Faixa como indisponível e pulam para a próxima
- [x] Aleatório com o rótulo "Que a sorte esteja sempre a seu favor"
- [x] Aviso honesto sobre anúncios e adesivo com link para a playlist no Spotify (link vem do conteúdo)
- [x] Desktop: Player fixo na coluna lateral durante a rolagem
- [x] Comando de verificação de incorporabilidade das Faixas (ex.: oEmbed do YouTube) com saída clara por Faixa
- [x] Testes de ponta a ponta com substituto da IFrame API: ordem da Playlist, próxima/anterior, escolher da lista, aleatório, Faixa bloqueada pulada, progresso atualizando, aviso e adesivo presentes, nenhum iframe antes do primeiro play

## Comments

Pendências que ficaram fora deste ticket:

- **Autor:** criar a playlist "Dhu Faz" no Spotify e colar o endereço em `player.spotify`, no conteúdo. Até lá o adesivo não aparece no site real.
- **Autor:** conferir os vídeos escolhidos. "Você Não Sabe o Que É Amor" é a versão do Registro Histórico (canal do Luan Santana), não a gravação de época.
- **Ticket 12 (iPhone):** ver se o primeiro toque no play já inicia o clipe no Safari (o vídeo só é carregado depois do toque, e o iOS pode pedir um segundo toque) e ouvir a Playlist inteira lá.
- "Anterior" sobre uma Faixa bloqueada ainda não marcada pula para a próxima, como diz a spec; no segundo toque ela já é saltada.

