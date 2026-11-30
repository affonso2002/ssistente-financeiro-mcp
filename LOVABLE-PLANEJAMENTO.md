# Prompt 1 — Planejamento no modo Chat do Lovable

Quero desenvolver o projeto acadêmico **Compra Consciente**, um web app em formato de chat para uma loja virtual de eletrônicos. O assistente aparece durante a decisão de compra e ajuda o cliente a entender contas, saldos, transações e padrões de gastos.

Contexto técnico:
- A documentação do Open Finance é consultada pela Pluggy Docs MCP.
- Os dados de teste são obtidos da Plaid Sandbox, com Item fictício criado pelo MCP Plaid.
- A primeira versão do app consome um arquivo JSON local normalizado, `src/data/bank-data.json`.
- A aplicação não deve expor client secret, access token ou qualquer chave no navegador.
- Os dados são fictícios, não representam Open Finance brasileiro de produção.

Quero que você analise o escopo antes de alterar ou criar arquivos. Proponha páginas, componentes, estados de carregamento/erro, regras financeiras e riscos de interpretação. Não implemente ainda.

Requisitos de experiência:
1. Painel inicial com disponível em contas, despesas do mês, dívida de cartões e quantidade de contas.
2. Lista de contas com saldo atual e disponível.
3. Tabela de transações recentes e página/aba para todas as transações.
4. Visualização dos principais grupos de gastos.
5. Chat em português com perguntas sugeridas sobre saldo, cartão, gastos, categorias e transações.
6. Interface responsiva, acessível, limpa e consistente.
7. Aviso visível de que os dados são Sandbox/demonstrativos.

Regras obrigatórias:
- Para a maioria dos produtos Plaid, amount positivo é saída de dinheiro e amount negativo é entrada.
- O current positivo de uma conta do tipo credit representa dívida, não dinheiro disponível.
- Não some limite de cartão ao saldo de contas de depósito.
- Não misture moedas nem faça conversão sem taxa, origem e data explícitas.
- Não conte pagamentos/transferências de cartão duas vezes nas categorias.
- Não invente dado ausente; mostre “Não informado”.

Responda com dúvidas, premissas, arquitetura e plano de implementação. Não afirme que uma integração está funcionando sem teste real.
