# Arquitetura do Compra Consciente

```text
                 AMBIENTE DE DESENVOLVIMENTO

  Codex ───────────── Pluggy Docs MCP
    │                 documentação, Item e fontes
    │
    └─────────────── Plaid Sandbox MCP
                      get_sandbox_access_token
                                │
                                ▼
                   Plaid Sandbox API (HTTPS)
                   /accounts/get
                   /transactions/sync
                                │
                                ▼
                  Exportação/normalização JSON
                  src/data/bank-data.json
                                │
                                ▼
                      Aplicativo React
                      ├─ Painel de contas
                      ├─ Tabela de transações
                      ├─ Cálculo de despesas
                      └─ Chat local baseado em regras
```

## Limite da Etapa 1

A aplicação web não possui credenciais bancárias e não se conecta diretamente ao MCP no navegador. O MCP é usado no ambiente de desenvolvimento para criar o Item e orientar a consulta; os dados Sandbox são exportados e carregados como JSON local pelo frontend. Para uso de produção seria necessário um backend seguro, autenticação, consentimento, gestão de tokens, armazenamento e controles de privacidade.

## Decisões de segurança

- Nenhuma chave Plaid no código do frontend.
- Nenhum `access_token` no repositório.
- `.env` e respostas brutas são ignorados pelo Git.
- O usuário recebe um aviso visível de ambiente demonstrativo/Sandbox.
- A aplicação não recomenda compras; apenas compara um valor com o saldo disponível.
