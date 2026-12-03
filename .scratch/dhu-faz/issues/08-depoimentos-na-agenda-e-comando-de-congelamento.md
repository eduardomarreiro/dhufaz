# 08: Depoimentos na agenda e comando de Congelamento

**What to build:** O Autor roda um único comando de Congelamento que lê os Depoimentos visíveis no Supabase, baixa as fotos para dentro do site e gera o conteúdo de Depoimentos congelados; rodar de novo substitui o resultado. A Dhu lê esses Depoimentos como páginas de uma agenda da escola: cada um com a foto do Convidado colada como uma 3×4 com fita adesiva (ou a inicial estilizada, se não houver foto) e o nome assinado; ela folheia com o dedo no celular e vê páginas lado a lado no desktop. A capa da agenda tem um pequeno adesivo do sofá laranja. O Perfil publicado nunca consulta o Supabase.

Ver spec: Implementation Decisions "Depoimentos", "Congelamento", "Agenda dos Depoimentos"; ADR-0002; Testing Decisions "Ponto de teste 2".

**Blocked by:** 02 (Convite salvando Depoimentos no Supabase), 03 (Casca do Perfil: sistema visual, Céu e cartões de título)

**Status:** ready-for-agent

- [ ] Comando de Congelamento (Node) usando a chave privada via variável de ambiente, nunca commitada
- [ ] Só Depoimentos com visível = verdadeiro entram; fotos baixadas para os arquivos estáticos; conteúdo congelado gerado e nunca editado à mão
- [ ] Idempotente: segunda execução substitui a anterior sem duplicar
- [ ] Agenda: página por Depoimento com 3×4 e fita, inicial estilizada sem foto, nome assinado; adesivo do sofá na capa
- [ ] Gesto de folhear no celular; páginas lado a lado no desktop
- [ ] O Perfil não faz nenhuma requisição ao Supabase
- [ ] Testes do Congelamento contra Supabase simulado: visível com foto, visível sem foto, escondido excluído, segunda execução idempotente
- [ ] Testes de ponta a ponta: Depoimentos congelados de exemplo renderizados com e sem foto, folhear, nenhuma requisição ao Supabase no Perfil
- [ ] README explica como rodar o Congelamento e publicar
