# Prompt 2 — Construção do projeto no Lovable

Implemente o projeto **Compra Consciente** como um web app responsivo em português do Brasil para uma loja virtual de eletrônicos. O foco é um chat que explique a situação financeira do usuário usando contas, saldos e transações fictícias da Plaid Sandbox, exportadas para o arquivo local `src/data/bank-data.json`.

## Telas e componentes

- Layout de dashboard com navegação lateral e cabeçalho.
- Visão geral com cards de disponível, despesas do mês, dívida de cartão e contas conectadas.
- Lista de contas bancárias e cartões.
- Gráfico/visualização dos maiores grupos de despesas.
- Tabela de movimentações com data, descrição, conta, categoria e valor.
- Chat com histórico, caixa de texto e perguntas sugeridas.
- Estados de carregamento, vazio e erro.
- Responsividade para desktop e celular.

## Regras financeiras

- Use o campo `currency`/`iso_currency_code` recebido; não faça conversão automática.
- Plaid Transactions: valor positivo é saída; valor negativo é entrada para os produtos comuns.
- Em conta `credit`, `current > 0` é dívida. Exiba `available` como crédito disponível, separado do saldo de depósito.
- Dinheiro disponível deve somar somente contas de depósito (depository), utilizando `available` quando existir e `current` como fallback identificado.
- Para padrões de gasto, some transações positivas e ignore categorias de transferência/pagamento de cartão, evitando dupla contagem.
- Trate null como “Não informado”; nunca substitua com zero sem explicar.

## Segurança e transparência

- O frontend não pode receber `PLAID_SECRET` nem access token.
- Não implemente uma conexão bancária real no browser.
- Exiba um aviso de Sandbox/dados fictícios permanentemente.
- Se a fonte for demonstrativa, não mostre selo de integração concluída.
- Não afirme que o usuário está conectado a um banco brasileiro.

## Chat

A versão inicial pode responder por regras locais a perguntas de saldo, dívida de cartão, transações recentes e padrões de gastos. Não finja que existe um modelo de IA ou conexão MCP no navegador se isso não estiver integrado. Mostre claramente que as respostas são baseadas no arquivo local.

## Qualidade

- Use componentes reutilizáveis.
- Não remova dados ou funcionalidades existentes sem explicar.
- Inclua validação e mensagens amigáveis.
- Garanta que o projeto rode e que o build termine sem erros.
- Antes de concluir, descreva o que foi criado, arquivos principais, como executar e limitações ainda existentes.
