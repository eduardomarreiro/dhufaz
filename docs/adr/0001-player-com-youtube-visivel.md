# Player toca vídeos oficiais do YouTube visíveis, com controles próprios ao redor

O Player usa a YouTube IFrame Player API com o vídeo sempre visível (mínimo 200×200 px, nada sobreposto) dentro da "tela" do aparelho; playlist, botões e progresso são nossos e ficam fora do vídeo. Aceitamos que o YouTube pode exibir anúncios e dizemos isso no Player; como saída sem anúncios, um link abre a playlist completa no Spotify, que a Dhu usa.

## Considered Options

- **Áudio próprio (MP3 hospedado)**: rejeitado, fonte não autorizada.
- **YouTube escondido / "só áudio" sob skin própria**: viola as Developer Policies (III.I itens 6, 7, 9) e o mínimo de 200×200 px do Required Minimum Functionality.
- **Spotify Embed + iFrame API**: iframe não pode ser coberto nem alterado, e quem não está logado no navegador (caso da Dhu ao abrir pelo QR no celular) ouve prévias de ≤30 s.
- **Prévias de 30 s (Apple iTunes, Deezer) num `<audio>` próprio**: termos restringem a uso promocional (Apple) ou ao widget oficial (Deezer); Spotify `preview_url` descontinuado.

## Consequences

- O visual do Player precisa de uma tela de vídeo ≥200×200 px, o que exclui um MP3 de visor pequeno.
- Alguns clipes oficiais bloqueiam incorporação (erro 101/150); cada Faixa precisa ser validada ao entrar na Playlist.
- Nenhuma Faixa toca antes de um toque da Dhu (política de autoplay de iOS/Android).
