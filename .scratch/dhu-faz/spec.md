# Dhu Faz — Perfil de aniversário da Dhu

Status: ready-for-agent

## Problem Statement

O Autor quer dar à Dhu, no aniversário de 27 anos (27/12/2026), um presente digital que ela abra ao ler um QR code impresso numa caixinha. O presente precisa parecer feito à mão para ela: carregado das Referências que marcaram a infância e adolescência dela, com a estética da internet de 2005 levada a um acabamento atual, sem cara de template, de site infantil ou de colagem de fã-site. Ela vai abrir no iPhone 16 Pro Max, no Safari, e talvez mostre depois às amigas num computador. Amigos e família querem participar deixando mensagens antes do dia, e o Autor não quer copiar texto de ninguém à mão. O endereço fica impresso, então não pode mudar, e o presente tem que continuar funcionando muito depois do aniversário.

## Solution

Um site estático, o **Perfil** da Dhu: a página pessoal dela como se a internet de 2005 tivesse evoluído até hoje.

- **Antes de 27/12 à meia-noite** o endereço mostra a **Contagem Regressiva**; o Autor vê tudo por um link secreto de prévia.
- **No dia**, ela toca na **Intro** em estilo Flash, que libera o som e dispara o **Contador**: "Dhuzinha faz 2_" gira como caça-níquel, trava no 27, o 27 acende em verde e pisca duas vezes, o 7 vira 3 e a frase termina em "Dhuzinha faz quase 23".
- **Depois**, ela rola por um **Céu** que vai do crepúsculo à noite estrelada, passando por seções abertas com cartões de título no estilo Friends ("Aquele em que…"):
  - "Quem sou eu"
  - o **Mural** de polaroides com visor de câmera digital
  - o **Player**, um MP4 de 2008 com clipes oficiais do YouTube
  - os **Depoimentos**, numa agenda da escola
  - o **Recado** do Autor
  - créditos e "Isso é tudo."
- **Para explorar**: o **Mapa** do Maroto navega entre seções, e as **Regras** em tom de Meninas Malvadas dão dicas de 7 **Easter eggs** com placar.
- **Depoimentos**: os Convidados escrevem pela página de **Convite**, que salva tudo sozinha. Antes do aniversário, o Autor roda um comando de **Congelamento** que incorpora os Depoimentos ao site, que deixa de depender de qualquer serviço.

## User Stories

### Entrada e Contagem Regressiva

1. As a Dhu, I want o QR code da caixinha abrir o site direto no Safari, so that o presente começa sem passos extras.
2. As a Dhu, I want ver uma Contagem Regressiva caso eu abra o link antes de 27/12, so that a surpresa não se estrague e eu saiba quando voltar.
3. As a Dhu, I want que a Contagem Regressiva use os mesmos dígitos de LCD do Contador, so that ela já pareça parte do presente.
4. As a Dhu, I want que o Perfil abra sozinho à meia-noite de 27/12 (horário de Brasília), so that eu não precise recarregar nada no momento certo.
5. As an Autor, I want um link secreto de prévia que mostre o Perfil completo antes de 27/12, so that eu possa revisar e testar tudo.
6. As an Autor, I want que o link de prévia continue valendo no meu aparelho depois de aberto uma vez, so that eu não precise guardar o link especial.
7. As an Autor, I want que o site não apareça em buscadores, so that as fotos da Dhu só sejam vistas por quem tem o link.

### Intro

8. As a Dhu, I want uma tela de entrada no estilo das intros em Flash de 2005, so that a primeira impressão já seja nostálgica e cause "uau".
9. As a Dhu, I want que um único toque na Intro me leve ao Perfil, so that eu não fique presa numa tela de carregamento.
10. As a Dhu, I want que o toque na Intro libere os sons, so that a experiência tenha áudio sem o navegador bloquear.
11. As a Dhu, I want uma piada de "pular intro" na Intro, so that eu reconheça o jeito dos sites daquela época.

### Contador

12. As a Dhu, I want ver "Dhuzinha faz 2_" com o último dígito girando como caça-níquel, so that pareça um contador de idade de verdade.
13. As a Dhu, I want que o Giro desacelere e trave no 27, so that o 27 pareça um prêmio.
14. As a Dhu, I want que o 27 acenda em verde e pisque duas vezes, so that o momento pareça um Acerto.
15. As a Dhu, I want que o 7 se transforme em 3 e "quase" entre empurrando o número, so that a frase vire "Dhuzinha faz quase 23" com graça.
16. As a Dhu, I want tocar no número para repetir a sequência inteira, so that eu possa mostrar a piada de novo para quem estiver comigo.
17. As a Dhu, I want que, com "reduzir movimento" ativo no iPhone, o Contador mostre direto "Dhuzinha faz quase 23", so that eu não receba animações que me incomodam.
18. As a Dhu using a leitor de tela, I want que o Contador seja lido como "Dhuzinha faz quase 23", so that a piada também funcione sem a animação.
19. As an Autor, I want ajustar os tempos do Giro, do Acerto e da Correção num só lugar de configuração, so that eu possa refinar o ritmo sem mexer em componentes.

### Céu e visual

20. As a Dhu, I want que o fundo vá de um pôr do sol roxo, rosa e âmbar no topo até uma noite estrelada conforme eu rolo, so that a página conte a passagem do tempo.
21. As a Dhu, I want ver meteoros cruzando o Céu de vez em quando, so that o Luan Santana esteja presente sem nenhuma foto dele.
22. As a Dhu, I want que o roxo seja a cor protagonista sem que tudo seja roxo, so that o site seja meu e ainda assim sofisticado.
23. As a Dhu, I want que o verde só apareça em momentos de Acerto, so that o verde sempre signifique "deu certo".
24. As a Dhu, I want tipografia legível no celular e expressiva nos títulos, so that eu leia tudo com conforto e o site tenha personalidade.
25. As a Dhu, I want que nada fique cortado ou escondido atrás da Dynamic Island ou da barra inferior do iPhone, so that a experiência pareça bem acabada.
26. As a Dhu, I want animações fluidas na tela de 120 Hz, so that o site pareça atual e caprichado.

### Cartões de título (Friends)

27. As a Dhu, I want que cada seção abra com um cartão de título "Aquele em que…", so that eu reconheça o jeito dos episódios de Friends.
28. As a Dhu, I want que a aba do navegador diga "Aquele em que a Dhu faz quase 23", so that até o título da página tenha a piada.
29. As a Dhu, I want que o fim da página tenha créditos de episódio, so that o Perfil termine como um episódio.

### Mapa (Harry Potter)

30. As a Dhu, I want abrir a navegação tocando em "Juro solenemente não fazer nada de bom", so that navegar seja uma referência a Harry Potter.
31. As a Dhu, I want ver as seções do Perfil como lugares do Mapa, so that eu entenda o que existe no site.
32. As a Dhu, I want ver pegadas com o nome "Dhulyanne" marcando onde eu estou, so that eu saiba em que parte do Perfil estou.
33. As a Dhu, I want tocar num lugar do Mapa para ir direto até ele, so that eu chegue rápido onde quero.
34. As a Dhu, I want fechar o Mapa com "Malfeito feito", so that a brincadeira tenha começo e fim.
35. As a Dhu on desktop, I want que o Mapa aproveite a tela larga em vez de cobrir tudo, so that a versão de computador não seja um celular esticado.

### Quem sou eu

36. As a Dhu, I want um "Quem sou eu" com apelidos, signo, paixões, música do momento, frase do perfil e humor de hoje, so that o Perfil pareça a minha página pessoal.
37. As an Autor, I want preencher todos os valores do "Quem sou eu" num arquivo de conteúdo, so that nada seja inventado sobre a Dhu.
38. As an Autor, I want que um campo deixado vazio simplesmente não apareça, so that eu não precise preencher tudo.
39. As a Dhu, I want ver o signo Capricórnio no meu Perfil, so that o detalhe de época esteja lá.

### Mural

40. As a Dhu, I want ver as fotos como polaroides numa colagem levemente girada e sobreposta, so that pareça um scrapbook e não uma grade de cards.
41. As a Dhu, I want tocar numa foto e vê-la ampliada num visor de câmera digital de 2006, so that ampliar também seja nostálgico.
42. As a Dhu, I want deslizar o dedo no visor para a próxima ou a anterior, so that eu navegue entre as fotos com naturalidade.
43. As a Dhu, I want ver no visor um contador do tipo "07/18", so that eu saiba onde estou no álbum.
44. As a Dhu, I want ver a Legenda da foto quando o Autor escreveu uma, so that eu leia o que ele quis dizer.
45. As a Dhu, I want ver a data laranja no canto da foto só quando o Autor a informou, so that nenhuma data seja inventada.
46. As a Dhu on desktop, I want navegar no visor com as setas do teclado e fechar com Esc, so that a versão de computador seja confortável.
47. As an Autor, I want adicionar ou trocar uma foto editando uma linha de conteúdo, so that eu não precise mexer em componentes.
48. As an Autor, I want só definir a ordem e marcar fotos como destaque, sem posicionar nada à mão, so that a colagem se monte sozinha.
49. As an Autor, I want que a colagem seja sempre igual entre visitas, so that a composição não mude a cada vez que ela abre.
50. As an Autor, I want começar com imagens livres (Unsplash) com crédito, so that eu possa testar antes de ter as fotos reais.
51. As a Dhu, I want que as fotos carreguem rápido no celular, so that o Mural não trave.

### Player

52. As a Dhu, I want um Player com cara de MP4 genérico de 2008, com tela colorida e botão redondo, so that eu reconheça o aparelho que todo mundo tinha.
53. As a Dhu, I want ver o clipe oficial da Faixa na tela do Player, so that eu ouça a música inteira com o clipe.
54. As a Dhu, I want botões de tocar/pausar, anterior e próxima no corpo do aparelho, so that eu controle a música como num MP4.
55. As a Dhu, I want uma barra de progresso e o nome da Faixa e do artista, so that eu saiba o que está tocando e quanto falta.
56. As a Dhu, I want ver a Playlist e escolher qualquer Faixa, so that eu ouça o que quiser.
57. As a Dhu, I want um botão aleatório chamado "Que a sorte esteja sempre a seu favor", so that até o aleatório tenha uma referência.
58. As a Dhu, I want que *Meteoro* seja a primeira Faixa, so that a Playlist comece pelo Luan.
59. As a Dhu, I want que o Player pule sozinho uma Faixa cujo vídeo não pode ser incorporado, so that a música nunca pare num erro.
60. As a Dhu, I want um aviso discreto e honesto de que o YouTube pode mostrar anúncios, so that um anúncio não pareça defeito do presente.
61. As a Dhu, I want um adesivo no Player que abra a playlist "Dhu Faz" no meu Spotify, so that eu possa ouvir tudo sem anúncios no meu app.
62. As a Dhu, I want que o vídeo toque dentro da página, sem abrir em tela cheia, so that eu continue no Perfil.
63. As a Dhu on desktop, I want que o Player fique fixo na lateral enquanto eu rolo, so that a música me acompanhe.
64. As an Autor, I want adicionar uma Faixa informando o vídeo, o título e o artista numa linha de conteúdo, so that trocar a Playlist seja trivial.
65. As an Autor, I want um comando que avise quais Faixas não podem ser incorporadas, so that eu troque o vídeo antes do aniversário.
66. As a Dhu, I want que o Player só carregue o YouTube quando eu for usá-lo, so that o site abra rápido.

### Depoimentos e Convite

67. As a Convidado, I want uma página de Convite no mesmo visual do Perfil, so that eu entenda que é para a Dhu e me anime a escrever.
68. As a Convidado, I want escrever meu nome e meu texto e, se quiser, enviar uma foto minha, sem criar conta nem fazer login, so that participar seja fácil até para a família.
69. As a Convidado, I want que a foto do celular seja reduzida antes de enviar, so that o envio funcione mesmo com internet ruim.
70. As a Convidado, I want uma confirmação clara de que meu Depoimento foi salvo, so that eu não envie duas vezes.
71. As a Convidado, I want saber o prazo (20/12) na página de Convite, so that eu escreva a tempo.
72. As a Convidado, I want não ver os Depoimentos dos outros, so that a surpresa valha para todos.
73. As a Convidado, I want que a página de Convite funcione antes de 27/12, so that eu escreva mesmo com o Perfil ainda na Contagem Regressiva.
74. As an Autor, I want que cada Depoimento fique salvo sozinho, sem eu copiar nada, so that a coleta não vire trabalho meu.
75. As an Autor, I want esconder um Depoimento (duplicado, teste, erro) marcando uma caixinha no painel do Supabase, so that eu tenha uma rede de segurança sem precisar aprovar cada um.
76. As an Autor, I want rodar um único comando de Congelamento que traga textos e fotos para dentro do site, so that o presente funcione para sempre sem depender de serviço externo.
77. As an Autor, I want poder rodar o Congelamento de novo se chegar um Depoimento atrasado, so that ninguém fique de fora.
78. As an Autor, I want que só os Depoimentos visíveis entrem no Congelamento, so that os escondidos nunca apareçam para a Dhu.
79. As a Dhu, I want ler os Depoimentos como páginas de uma agenda da escola, com a foto de cada um colada como uma 3×4 e o nome assinado, so that pareçam as dedicatórias das amigas daquela época.
80. As a Dhu, I want folhear a agenda com o dedo, so that a leitura seja um pequeno ritual.
81. As a Dhu on desktop, I want ver várias páginas da agenda abertas lado a lado, so that eu e minhas amigas leiamos juntas.
82. As a Dhu, I want ver a inicial estilizada do nome de quem não mandou foto, so that todo Depoimento tenha o mesmo carinho visual.
83. As a Dhu, I want um pequeno adesivo do sofá laranja na capa da agenda, so that o Friends apareça também ali.

### Recado

84. As a Dhu, I want ler um Recado do Autor no fim do Perfil, so that o presente termine com algo pessoal dele.
85. As an Autor, I want escrever o Recado num arquivo de conteúdo, com um texto provisório bem marcado até lá, so that nenhum texto seja inventado por mais ninguém.
86. As a Dhu, I want que a página termine com um seco "Isso é tudo.", so that o fim tenha a piada de O Diabo Veste Prada.

### Easter eggs, Regras e placar

87. As a Dhu, I want um cartão de Regras no tom de Meninas Malvadas com dicas ("Regra nº 3: às vezes vale segurar o dedo no céu"), so that eu saiba que há segredos e tenha pistas sem estragar a surpresa.
88. As a Dhu, I want ver um placar discreto "segredos encontrados: X/7", so that eu saiba que ainda há coisas para descobrir.
89. As a Dhu, I want que cada Easter egg encontrado dê um Acerto verde com som, so that cada descoberta seja comemorada.
90. As a Dhu, I want que meu placar continue onde parou quando eu voltar ao site, so that eu não perca o que já encontrei.
91. As a Dhu, I want segurar o dedo no Céu e acender uma luz de varinha (Lumos) que revela uma frase escondida do Autor, so that Harry Potter também tenha um segredo.
92. As a Dhu, I want tocar num meteoro e receber um "faça um pedido", so that o Meteoro do Luan vire um momento meu.
93. As a Dhu, I want que o site fique rosa sozinho às quartas-feiras, so that a piada de Meninas Malvadas aconteça de verdade.
94. As a Dhu, I want um adesivo "nas quartas usamos rosa" que ative o rosa por um momento em qualquer dia, so that eu encontre esse Easter egg mesmo que o aniversário caia num domingo.
95. As a Dhu, I want tocar na amostra roxa do Perfil e descobrir que roxo é a cor favorita do Justin Bieber também, so that a cor principal tenha uma história.
96. As a Dhu, I want ver um cartão "Muitas horas depois…" quando eu voltar ao site depois de sair dele, so that o Bob Esponja apareça na hora certa.
97. As a Dhu, I want encontrar um "Ohana quer dizer família" escondido nos Depoimentos, so that a Lilo & Stitch apareça onde a família está.
98. As a Dhu, I want que, depois de eu repetir a sequência duas vezes, o terceiro toque no "23" faça o Contador admitir "tá bom, 27… mas fica entre nós" e voltar para o 23, so that a piada tenha um segundo nível.

### Sons

99. As a Dhu, I want efeitos sonoros curtos e originais (Acerto, clique, abertura da Intro), so that o site tenha vida sem músicas ou falas de terceiros.
100. As a Dhu, I want um botão discreto para desligar os sons, e que a escolha fique salva, so that eu controle a experiência.

### Desktop e amigas

101. As an amiga da Dhu vendo no computador, I want uma composição editorial assimétrica em várias colunas, so that a versão desktop pareça pensada para a tela grande.
102. As a Dhu on desktop, I want que as interações de toque tenham equivalente com mouse e teclado (segurar clicado para o Lumos, setas no Mural, Esc para fechar), so that eu consiga mostrar tudo no computador.

### Manutenção

103. As an Autor, I want todo o conteúdo (fotos, Faixas, textos, Recado, "Quem sou eu", frase do Lumos, tempos das animações, Depoimentos congelados) num lugar centralizado, so that eu personalize sem tocar em componentes.
104. As an Autor, I want que cada atualização enviada ao GitHub publique o site sozinha, so that eu não tenha passos manuais de deploy.
105. As an Autor, I want que o endereço nunca mude depois de 06/12, so that o QR impresso continue funcionando.

## Implementation Decisions

**Arquitetura geral**
- Aplicação Angular, versão estável atual, com componentes standalone e signals. Todas as rotas são pré-renderizadas como páginas estáticas, sem servidor de renderização.
- Hospedagem na Vercel, no subdomínio gratuito `vercel.app`, definitivo a partir de 06/12. O código fica num repositório privado no GitHub, e cada push na branch principal publica sozinho.
- Animações com GSAP. O idioma é só PT-BR.
- Rotas: o Perfil na raiz e o Convite numa rota própria. O Convite fica sempre acessível, inclusive durante a Contagem Regressiva.
- Privacidade: meta `noindex, nofollow` em todas as páginas e `robots.txt` bloqueando tudo. Nenhuma ferramenta de estatística ou rastreamento.

**Fonte de conteúdo**
- Um módulo de conteúdo único e tipado, entregue à aplicação por injeção de dependência, para que os testes possam trocá-lo por um conteúdo de exemplo. Ele contém:
  - campos do "Quem sou eu";
  - fotos do Mural (origem, ordem, destaque, Legenda e data opcionais, crédito da imagem provisória);
  - Faixas (id do vídeo no YouTube, título, artista, ordem) e o link da playlist no Spotify;
  - textos: cartões de título, Regras, frase do Lumos, Recado, créditos e textos da Intro e do Convite;
  - tempos das animações do Contador;
  - limiares dos Easter eggs (repetições antes da Teimosia, padrão 2; tempo mínimo fora para "Muitas horas depois…", duração do toque longo do Lumos);
  - Depoimentos congelados, gerados pelo Congelamento e nunca editados à mão.

**Relógio**
- Um serviço de relógio injetável é a única fonte de "agora" para a Contagem Regressiva, a Quarta rosa, a linha do tempo do Contador e "Muitas horas depois…".
- O fuso é fixo em America/Sao_Paulo (UTC−3). O Perfil abre a partir de 2026-12-27T00:00−03:00.

**Contagem Regressiva e prévia**
- Antes da data, a raiz mostra a Contagem Regressiva (dias, horas e minutos com dígitos de LCD).
- Um parâmetro secreto de prévia na URL grava um sinal no armazenamento local do aparelho e libera o Perfil.
- A trava é só visual, no cliente, e não é segurança.

**Contador**
- É uma máquina de estados explícita, separada da camada de animação: Giro → Trava em 27 → Acerto (verde e duas piscadas) → Correção (7 vira 3 e "quase" entra) → Final.
- Tocar no número no estado Final reinicia a sequência. A Teimosia é a ramificação a partir do Final: os dois primeiros toques repetem a sequência normalmente; no terceiro, em vez de repetir, o Contador "se cansa", mostra "tá bom, 27… mas fica entre nós" e volta ao Final (Easter egg encontrado). O número de repetições antes da Teimosia fica no conteúdo; a contagem zera quando a Teimosia acontece ou quando a página é recarregada.
- Com `prefers-reduced-motion`, vai direto ao Final.
- O texto acessível é sempre o da frase final.
- O Contador só começa depois do toque na Intro.
- Os dígitos usam fonte de LCD de 7 segmentos com os segmentos apagados visíveis atrás ("8" fantasma). As piscadas apagam seco, deixando só os segmentos apagados, como num LCD de verdade.
- **Validado em protótipo** (`prototypes/contador-PROTOTYPE/`), escolhida a Correção **A · Gravidade**:
  - o 7 balança para trás e cai com gravidade, girando, até sair da tela;
  - o 3 sobe "do chão" de dentro da janela do dígito, com leve ultrapassagem (`back.out(1.8)`);
  - o "quase" entra letra a letra enquanto a largura dele abre e empurra o número para a direita;
  - o 2 volta à cor normal enquanto o 3 sobe.
- Tempos padrão vindos do protótipo (ajustáveis no conteúdo; sequência total de ~6,2 s):

  ```
  entradaDuracao 0.7 · atrasoGiro 0.35 · giroDuracao 2.6 · voltas 2 · giroEase power4.out
  pausaTrava 0.12 · acendeDuracao 0.18 (pulo de escala 7% + brilho radial)
  piscadas 2 · piscadaDuracao 0.34 · pausaTroca 0.35
  trocaDuracao 0.9 (7 balança 14%, cai 75% com power2.in; 3 sobe a partir de 42%, 55%)
  quaseAtraso 0.45 (fração da troca) · quaseDuracao 0.6 · quaseEase power3.out · retornoCorDuracao 0.5
  ```

**Intro e som**
- O toque na Intro destrava o contexto de áudio (Web Audio) e inicia o Contador.
- Os efeitos sonoros são originais e curtos.
- A preferência de som fica salva no armazenamento local.
- No iPhone, o modo silencioso cala os efeitos, mas não o vídeo do Player. Isso é aceito.

**Céu**
- O gradiente vai do crepúsculo à noite em função da rolagem.
- Estrelas e meteoros são feitos com recursos leves (CSS ou canvas).
- O meteoro tocável e o Lumos (toque longo, ou clique mantido no desktop) são alvos de toque com pelo menos 44 px.

**Mapa**
- Uma camada sobreposta no celular e um painel lateral no desktop.
- A posição atual vem do acompanhamento de rolagem das seções.
- Usa as frases "Juro solenemente não fazer nada de bom" e "Malfeito feito".

**Cartões de título**
- Um componente de título reutilizado por todas as seções. Os textos vêm do conteúdo.

**Mural**
- O layout da colagem é determinístico: a rotação e o deslocamento de cada foto derivam do seu identificador. As fotos marcadas como destaque são maiores.
- O visor de câmera digital é um lightbox com contador "N/M", gesto de deslizar, setas e Esc. A data laranja aparece só se a foto tiver data, e a Legenda só se existir.
- Imagens responsivas em formatos modernos e carregamento sob demanda.
- As fotos provisórias vêm do Unsplash, com o crédito no conteúdo.

**Player** (ver ADR-0001)
- A YouTube IFrame Player API fica atrás de um adaptador único, com estas operações: carregar, tocar, pausar, posição e duração, e eventos de estado e de erro.
- O vídeo fica sempre visível dentro da tela do aparelho, com pelo menos 200×200 px e nada por cima, usando `playsinline` e sem autoplay.
- Os controles próprios ficam fora do vídeo.
- Os erros 101 e 150 marcam a Faixa como indisponível e pulam para a próxima.
- O iframe só é carregado no primeiro uso, com uma fachada no lugar até lá.
- Tem um aviso de anúncios e um adesivo para a playlist no Spotify.
- No desktop, o Player fica fixo na lateral.
- Um comando de verificação confere se cada Faixa pode ser incorporada (por exemplo, via oEmbed do YouTube).

**Depoimentos** (ver ADR-0002)
- Supabase, plano gratuito: uma tabela de Depoimentos (id, nome, texto, caminho da foto, visível com padrão verdadeiro, data de criação) e um bucket de fotos.
- As regras de acesso permitem ao público anônimo **apenas inserir** texto e foto. Ninguém lê, edita ou apaga sem a chave privada.
- A página de Convite tem:
  - nome obrigatório;
  - texto obrigatório, com limite de caracteres;
  - foto opcional, redimensionada no aparelho antes do envio;
  - confirmação de envio;
  - o prazo de 20/12 visível.
- O Convite fala com o Supabase por um adaptador único.
- O Perfil publicado **nunca** consulta o Supabase. Ele só lê os Depoimentos congelados do conteúdo.

**Congelamento**
- É um comando Node rodado na máquina do Autor com a chave privada, guardada em variável de ambiente e nunca commitada.
- Ele lê os Depoimentos visíveis, baixa as fotos para os arquivos estáticos do site e gera o conteúdo de Depoimentos congelados.
- É idempotente: rodar de novo substitui o resultado anterior.
- A publicação acontece pelo push normal.

**Agenda dos Depoimentos**
- Páginas folheáveis com gesto de deslizar no celular e páginas lado a lado no desktop.
- A foto aparece como 3×4 com fita adesiva. Quem não mandou foto aparece com a inicial estilizada.
- O "Ohana" fica escondido na seção, e o adesivo do sofá fica na capa.

**Easter eggs**
- São sete: Lumos, Meteoro, Quarta rosa, "Por que roxo?", "Muitas horas depois…", Ohana e Teimosia.
- Um registro central de Easter eggs guarda quais foram encontrados, persistidos no armazenamento local.
- Esse registro expõe o placar X/7 e dispara o Acerto (verde e som).
- "Muitas horas depois…" usa a mudança de visibilidade da página com um tempo mínimo fora.
- A Quarta rosa é automática às quartas no fuso do relógio, e o adesivo a ativa temporariamente em qualquer dia.

**Sistema visual**
- Tokens de cor:
  - base noturna em roxo profundo;
  - gradiente de crepúsculo no topo;
  - acentos cromados e holográficos;
  - verde-limão exclusivo para Acerto;
  - rosa exclusivo para a Quarta.
- Tipografia em três papéis: display expressiva, grotesca de leitura e LCD/pixel para o Contador, a Contagem Regressiva e o Player.
- As fontes ficam hospedadas no próprio site, com subconjunto de caracteres.
- O layout respeita as áreas seguras do iPhone (`env(safe-area-inset-*)`).

**Responsividade**
- Mobile-first, tendo como alvo principal 440×956 (iPhone 16 Pro Max).
- O desktop recebe composição editorial assimétrica em colunas, Player fixo, Mapa em painel lateral e Depoimentos lado a lado.

**Referências**
- Evocadas por tipografia, cor, objetos e frases curtas, nunca por imagens de personagens, logos oficiais ou trechos de áudio e vídeo de terceiros.
- Crepúsculo aparece só na Playlist.
- Três Espiãs Demais e Kim Possible ficam de fora.

## Testing Decisions

**O que é um bom teste**
- Verifica o comportamento observável pela Dhu, pelo Convidado ou pelo Autor: o que aparece na tela, o que acontece depois de um toque, o que é gerado pelo Congelamento.
- Não testa detalhes internos como nomes de componentes, estrutura de estados ou chamadas ao GSAP.
- Se o código for reorganizado sem mudar o comportamento, os testes continuam passando.

**Ponto de teste 1: o site inteiro no navegador**
- Playwright rodando sobre o site pré-renderizado, com o WebKit em 440×956 como alvo principal e uma passada em viewport desktop.
- O relógio é controlado pela API de relógio do Playwright.
- O YouTube e o Supabase são simulados interceptando a rede e servindo um substituto da IFrame API e respostas falsas do Supabase.
- Uma configuração de build de teste troca o conteúdo real por um conteúdo de exemplo. Um teste de fumaça roda também com o conteúdo real, para garantir que ele renderiza.
- Cobertura:
  - Contagem Regressiva antes e depois da virada, e a prévia secreta;
  - Intro liberando o Perfil;
  - Contador chegando a "quase 23", repetição, Teimosia e "reduzir movimento";
  - campos vazios do "Quem sou eu" ocultos;
  - Mural (ordem, visor, navegação, Legenda e data opcionais);
  - Player (ordem, próxima/anterior, aleatório, Faixa bloqueada pulada, aviso de anúncios, adesivo do Spotify);
  - Mapa (abrir, navegar, fechar);
  - os 7 Easter eggs e o placar persistido entre recarregamentos;
  - Quarta rosa por data e por adesivo;
  - Convite (validação, envio, confirmação, sem exibir outros Depoimentos);
  - Depoimentos congelados renderizados, com e sem foto;
  - preferência de som persistida;
  - `noindex` presente.

**Ponto de teste 2: o comando de Congelamento**
- Executado isoladamente contra um Supabase simulado.
- Casos: Depoimento visível com foto, visível sem foto, escondido, e uma segunda execução idempotente.
- Verifica o conteúdo gerado e os arquivos de foto baixados.

**Fora dos testes automáticos**
- O ritmo e a sensação das animações e o comportamento real do YouTube no iPhone.
- Isso é validado manualmente no iPhone 16 Pro Max de 21 a 24/12, com uma lista de conferência.

**Prior art**
- Nenhum: o repositório ainda não tem código. Estes testes definem o padrão.

## Out of Scope

- Autenticação ou proteção real do Perfil. A Contagem Regressiva e a prévia são só visuais.
- Estatísticas, rastreamento ou qualquer notificação de que a Dhu abriu o site.
- Domínio próprio. Comprar um depois exigiria um novo QR.
- Leitura ao vivo do Supabase pelo Perfil, ou Depoimentos que apareçam sem um novo Congelamento.
- Interface própria de moderação. Esconder um Depoimento é feito pelo painel do Supabase.
- Ver os Depoimentos de outros na página de Convite, responder Depoimentos, ou a mecânica de "aceitar Depoimento".
- Hospedar áudio próprio, prévias de 30 s, YouTube escondido ou só áudio, e o Spotify Embed como player (ver ADR-0001).
- Imagens de personagens, logos oficiais e trechos de músicas ou filmes.
- Elementos de Crepúsculo, Três Espiãs Demais e Kim Possible no site, fora a Faixa *Decode*.
- PWA ou uso offline, idiomas além do PT-BR, painel administrativo ou CMS.
- Inventar memórias, Legendas, datas, valores do "Quem sou eu", a frase do Lumos ou o Recado. Todos vêm do Autor.

## Further Notes

**Datas**
- Aniversário: domingo, 27/12/2026. A Dhu faz 27, e o site diz "quase 23".

**Cronograma**

| Até | Entrega |
|---|---|
| 06/12 | Endereço definitivo e Convite no ar. O QR pode ser impresso. |
| 13/12 | Intro, Contador, Céu e Player |
| 20/12 | Mural, Mapa, Depoimentos e Easter eggs. Prazo dos Convidados. |
| 21 a 24/12 | Conteúdo real e testes no iPhone dela |
| 25 e 26/12 | Margem de segurança e Congelamento |

**Pendências do Autor**
- Criar contas no GitHub, na Vercel e no Supabase.
- Criar a playlist "Dhu Faz" no Spotify.
- Separar de 10 a 20 fotos, com Legendas e datas opcionais.
- Preencher os valores do "Quem sou eu".
- Escrever a frase do Lumos e o Recado.
- Enviar o link do Convite aos Convidados.

**Playlist inicial** (ponto de partida, editável)
- Luan Santana: *Meteoro* e *Você Não Sabe o Que É Amor*
- Justin Bieber: *One Time* e *Baby*
- RBD: *Rebelde* e *Sálvame*
- KT Tunstall: *Suddenly I See*
- Paramore: *Decode*
- Muse: *Supermassive Black Hole*
- Avril Lavigne: *Girlfriend*
- Miley Cyrus: *Party in the U.S.A.*
- Taylor Swift: *Love Story*
- Rouge: *Ragatanga*
- Restart: *Levo Comigo*
- NX Zero: *Razões e Emoções*

**Riscos conhecidos**
- O YouTube pode exibir anúncios, e isso é comunicado no Player.
- Clipes de gravadora podem bloquear a incorporação. O comando de verificação e o pulo automático tratam isso.
- Projetos gratuitos do Supabase pausam após cerca de 7 dias sem uso. O Congelamento elimina essa dependência.

**Decisões registradas**
- [GLOSSARY.md](../../GLOSSARY.md)
- [ADR-0001: Player com YouTube visível](../../docs/adr/0001-player-com-youtube-visivel.md)
- [ADR-0002: Depoimentos coletados no Supabase e congelados](../../docs/adr/0002-depoimentos-coletados-no-supabase-e-congelados.md)
