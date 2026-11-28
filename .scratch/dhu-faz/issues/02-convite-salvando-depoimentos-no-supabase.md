# 02: Convite salvando Depoimentos no Supabase

**What to build:** Um Convidado abre a página de Convite (no mesmo visual do Perfil, acessível mesmo durante a Contagem Regressiva), escreve nome e texto, escolhe opcionalmente uma foto do celular e envia, sem login. A foto é reduzida no próprio aparelho antes do envio. O Depoimento fica salvo no Supabase e o Convidado vê uma confirmação clara. A página mostra o prazo (20/12) e nunca mostra os Depoimentos dos outros.

Ver spec: Implementation Decisions "Depoimentos" e ADR-0002.

**Blocked by:** 01 (Esqueleto publicado com Contagem Regressiva)

**Status:** ready-for-agent

- [ ] Rota de Convite separada do Perfil, fora da trava da Contagem Regressiva
- [ ] Campos: nome (obrigatório), texto (obrigatório, com limite de caracteres e contador visível), foto (opcional)
- [ ] Foto redimensionada no aparelho (ex.: lado maior ~800 px, JPEG) antes do envio
- [ ] Tabela de Depoimentos (id, nome, texto, caminho da foto, visível com padrão verdadeiro, data de criação) e bucket de fotos no Supabase
- [ ] Regras de acesso: público anônimo só pode inserir texto e enviar foto; ninguém lê, edita ou apaga sem a chave privada
- [ ] O Convite fala com o Supabase por um adaptador único; chaves públicas via configuração, chave privada nunca no repositório
- [ ] Estados de envio: enviando, sucesso (confirmação, botão desabilitado contra duplo envio), erro (mensagem amigável e tentar de novo)
- [ ] Texto da página explica para quem é, o prazo de 20/12 e que é surpresa
- [ ] Testes de ponta a ponta com Supabase simulado: validação de campos obrigatórios, envio com e sem foto, confirmação, erro, nenhum Depoimento de outros exibido
- [ ] **Autor:** cria o projeto no Supabase e informa as chaves públicas na configuração de publicação; envia o link do Convite aos Convidados
