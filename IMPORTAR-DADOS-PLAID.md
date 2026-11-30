# Exportar contas e transações da Plaid Sandbox

O app incluído nesta Etapa 1 carrega um arquivo JSON local. O fluxo abaixo substitui o conjunto demonstrativo por dados fictícios consultados no ambiente Plaid Sandbox.

## 1. Criar o Item pelo MCP

Com `plaid` conectado no Codex, peça ao MCP para executar `get_sandbox_access_token`, usando as credenciais Sandbox configuradas no servidor. O retorno contém `access_token` e `item_id`.

**Não compartilhe o token.** Ele é um segredo de acesso, mesmo sendo Sandbox.

## 2. Preparar arquivo local de variáveis

Na raiz do projeto:

```powershell
Copy-Item .env.example .env
```

Abra `.env` e preencha:

```env
PLAID_CLIENT_ID=seu_client_id_sandbox
PLAID_SECRET=seu_secret_sandbox
PLAID_ACCESS_TOKEN=access-sandbox-retornado-pelo-mcp
```

O arquivo `.env` está no `.gitignore`. Nunca o adicione ao Git.

## 3. Buscar dados na Plaid Sandbox

Use Node.js 20+ (o projeto foi preparado para Node 22):

```bash
npm run fetch:plaid
```

O script envia requisições POST ao domínio `https://sandbox.plaid.com`:

- `/accounts/get` para contas e saldos;
- `/transactions/sync` para movimentações adicionadas/alteradas/removidas.

Ele grava respostas brutas temporárias em `plaid-accounts.json` e `plaid-transactions.json`, que estão ignoradas pelo Git.

## 4. Normalizar os dados

```bash
npm run import:plaid
npm run check:data
```

O importador converte o formato Plaid para o formato consumido pelo frontend e atualiza `src/data/bank-data.json`. O arquivo final deve exibir:

```json
"metadata": {
  "source": "plaid-sandbox",
  "mode": "sandbox"
}
```

A interface trocará o alerta amarelo de demonstração por um aviso verde de Plaid Sandbox.

## 5. Validar a interface e cálculos

```bash
npm run dev
```

Compare os totais e as transações do painel com os arquivos brutos retornados pela API. Teste as perguntas:

- Qual é o meu saldo disponível?
- Quanto devo no cartão?
- Quanto gastei neste mês?
- Quais são meus três maiores gastos?
- Mostre as últimas transações.

## 6. Regras de interpretação

Segundo a documentação Plaid de Transactions, para a maioria dos produtos:

- `amount > 0`: dinheiro sai da conta (compra, despesa);
- `amount < 0`: dinheiro entra na conta (salário, depósito, estorno).

Para cartão de crédito:

- `balances.current` positivo representa valor devido;
- `balances.available`, quando fornecido, representa crédito disponível, não dinheiro em conta.

Não converta moeda automaticamente. O app mantém o ISO currency code retornado pela Plaid. Para comparar valores, use registros da mesma moeda.

## 7. Cuidados antes do GitHub

Os arquivos `plaid-accounts.json`, `plaid-transactions.json` e `.env` não devem ser versionados. Revise `git status` antes do push. O único arquivo de dados para o frontend é `src/data/bank-data.json`, que deve conter dados fictícios Sandbox, sem tokens e sem informações pessoais.
