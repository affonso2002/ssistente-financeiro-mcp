# Melhoria escolhida para o desafio

A melhoria funcional selecionada é a **análise dos três maiores grupos de despesas combinada com uma comparação aritmética de preço e saldo disponível**.

No painel, o usuário visualiza as categorias com maiores saídas no período do conjunto. No chat, pode perguntar “Quais são meus três maiores gastos?” e “Consigo comprar um produto de US$ 800?”. Para esta última pergunta, o sistema compara o preço informado somente com os saldos disponíveis das contas de depósito na mesma moeda.

A resposta é explicitamente limitada: não inclui limite de cartão como dinheiro, não converte moeda e não considera contas futuras, impostos, reservas ou outras obrigações. Portanto, é um cálculo demonstrativo, não uma recomendação financeira.

A funcionalidade foi implementada em `src/lib/finance.ts`, `src/lib/assistant.ts` e `src/App.tsx`. O chat desta versão usa regras locais e dados carregados do JSON; não é um modelo de IA em tempo real.
