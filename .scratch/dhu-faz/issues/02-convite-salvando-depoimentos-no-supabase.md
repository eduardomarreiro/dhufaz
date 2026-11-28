# 02: Convite salvando Depoimentos no Supabase

**What to build:** Um Convidado abre a página de Convite (no mesmo visual do Perfil, acessível mesmo durante a Contagem Regressiva), escreve nome e texto, escolhe opcionalmente uma foto do celular e envia, sem login. A foto é reduzida no próprio aparelho antes do envio. O Depoimento fica salvo no Supabase e o Convidado vê uma confirmação clara. A página mostra o prazo (20/12) e nunca mostra os Depoimentos dos outros.

Ver spec: Implementation Decisions "Depoimentos" e ADR-0002.

**Blocked by:** 01 (Esqueleto publicado com Contagem Regressiva)

**Status:** ready-for-human

- [x] Rota de Convite separada do Perfil, fora da trava da Contagem Regressiva
- [x] Campos: nome (obrigatório), texto (obrigatório, com limite de caracteres e contador visível), foto (opcional)
- [x] Foto redimensionada no aparelho (ex.: lado maior ~800 px, JPEG) antes do envio
- [x] Tabela de Depoimentos (id, nome, texto, caminho da foto, visível com padrão verdadeiro, data de criação) e bucket de fotos no Supabase
- [x] Regras de acesso: público anônimo só pode inserir texto e enviar foto; ninguém lê, edita ou apaga sem a chave privada
- [x] O Convite fala com o Supabase por um adaptador único; chaves públicas via configuração, chave privada nunca no repositório
- [x] Estados de envio: enviando, sucesso (confirmação, botão desabilitado contra duplo envio), erro (mensagem amigável e tentar de novo)
- [x] Texto da página explica para quem é, o prazo de 20/12 e que é surpresa
- [x] Testes de ponta a ponta com Supabase simulado: validação de campos obrigatórios, envio com e sem foto, confirmação, erro, nenhum Depoimento de outros exibido
- [ ] **Autor:** cria o projeto no Supabase e informa as chaves públicas na configuração de publicação; envia o link do Convite aos Convidados

## Comments

**2026-12-02 (agente):** Convite implementado em `/convite`, testado com o Supabase simulado. As regras de acesso de `supabase/migrations/20261202000000_depoimentos.sql` foram conferidas num Postgres local (PGlite), ainda não num projeto Supabase real. Falta o item do Autor: criar o projeto, rodar a migração, informar `SUPABASE_URL` e `SUPABASE_CHAVE_PUBLICA` na Vercel (passo a passo no README), publicar e enviar um Depoimento de teste.

**2026-12-02 (agente):** Com autorização do Autor, criado o projeto `dhufaz` no Supabase (`qrkjfjdoioxyrktdvbrv`, São Paulo, plano gratuito), aplicada a migração e informadas `SUPABASE_URL` e `SUPABASE_CHAVE_PUBLICA` na Vercel. Publicado em https://dhufaz.vercel.app/convite. Um envio real com foto foi salvo; com a chave pública, ler e apagar são negados. A linha de teste foi apagada; a foto de teste (`2115d39a-62a8-4862-813e-03e3586daca4.jpg`) continua no balde, para apagar pelo painel. Falta o Autor enviar o link aos Convidados.
