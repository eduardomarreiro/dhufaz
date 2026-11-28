# 06: Mural com visor de câmera digital

**What to build:** A Dhu vê as fotos como polaroides numa colagem levemente girada e sobreposta, montada sozinha a partir da ordem e dos destaques do conteúdo e sempre igual entre visitas. Ao tocar numa foto, ela abre num visor de câmera digital de 2006, com contador "N/M"; ela desliza o dedo para navegar, e no desktop usa as setas e o Esc. A Legenda aparece quando o Autor escreveu uma; a data laranja no canto, típica das câmeras, só quando o Autor informou a data. Até as fotos reais chegarem, o Mural usa imagens livres do Unsplash com crédito.

Ver spec: Implementation Decisions "Mural"; GLOSSARY (Mural, Legenda).

**Blocked by:** 03 (Casca do Perfil: sistema visual, Céu e cartões de título)

**Status:** ready-for-agent

- [ ] Colagem determinística: rotação e deslocamento derivados do identificador da foto; fotos de destaque maiores; funciona bem com 10 a 20 fotos
- [ ] Visor de câmera digital (lightbox) com contador "N/M", deslizar, setas do teclado e Esc
- [ ] Legenda e data opcionais: ausentes não deixam espaço vazio nem rótulo
- [ ] Imagens responsivas em formatos modernos e carregamento sob demanda
- [ ] Fotos provisórias do Unsplash com crédito registrado no conteúdo
- [ ] Trocar ou adicionar uma foto é editar uma entrada no conteúdo
- [ ] Testes de ponta a ponta com conteúdo de exemplo: ordem, abrir o visor, navegar, contador correto, Legenda/data só quando existem, layout idêntico após recarregar
