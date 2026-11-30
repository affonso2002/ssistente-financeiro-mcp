# Prompt 3 — Refinar o projeto existente no Lovable

Revise o repositório Compra Consciente já existente. Quero preservar o comportamento e as regras financeiras atuais enquanto melhora a experiência visual e a qualidade do código.

Antes de alterar arquivos:
1. Leia README.md e docs/ARQUITETURA.md.
2. Leia src/types.ts, src/lib/finance.ts, src/lib/assistant.ts e src/data/bank-data.json.
3. Identifique a origem atual do dataset (`demo-local` ou `plaid-sandbox`).
4. Não alegue que o app usa dados Plaid reais se o JSON estiver marcado como `demo-local`.

Depois, proponha melhorias visuais e de acessibilidade. Preserve o aviso de dados de teste, as regras de sinais de transação, a separação de dívidas de cartão e saldo disponível e a proibição de expor segredos no frontend. Não crie conexão bancária de produção ou chamada de LLM sem solicitar a configuração segura necessária.

Ao terminar, informe quais arquivos realmente foram alterados e quais testes executou. Atualize README.md apenas com mudanças efetivamente realizadas.
