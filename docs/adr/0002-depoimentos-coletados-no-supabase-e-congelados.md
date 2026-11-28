# Depoimentos são coletados no Supabase e congelados dentro do site antes do aniversário

O Autor não quer copiar textos à mão: o Convidado escreve na página de convite e o Depoimento (nome, texto, foto opcional reduzida no aparelho) fica salvo no Supabase (plano gratuito: Postgres + Storage), aparecendo sem aprovação prévia; o Autor pode escondê-lo depois por uma caixinha no painel. Em 26/12 um único comando "congela" os Depoimentos: baixa textos e fotos para o conteúdo estático do site e republica, e a partir daí o site não depende de nenhum serviço externo.

## Considered Options

- **Google Forms / Tally + colar no arquivo de conteúdo**: rejeitado, o Autor não quer copiar texto; Google Forms ainda exige login do Convidado para enviar foto.
- **Ler o Supabase ao vivo para sempre**: rejeitado, projetos gratuitos pausam após ~7 dias sem uso e o presente deixaria de mostrar os Depoimentos meses depois.
- **Firebase**: o Storage passou a exigir plano com cartão (Blaze).
- **Funções serverless próprias na Vercel + armazenamento**: mais código para o mesmo resultado.

## Consequences

- O site é estático, exceto a página de convite até o congelamento; isso é a única exceção a "sem backend".
- O banco aceita apenas inserção anônima (sem editar/apagar); a página de convite é acessível antes de 27/12, fora da Contagem Regressiva.
- Depoimentos enviados depois do congelamento não aparecem até um novo congelamento.
