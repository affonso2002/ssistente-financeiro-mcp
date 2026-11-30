# Checklist de entrega

## Configuração e consultas MCP

- [ ] `uv` e `uvx` instalados no Windows.
- [ ] Pluggy Docs MCP conectado.
- [ ] Plaid MCP conectado com credenciais Sandbox.
- [ ] Codex reiniciado; `/mcp` mostra os dois servidores.
- [ ] Item Sandbox criado com `get_sandbox_access_token`.
- [ ] Resposta da Pluggy sobre Item registrada com fontes.
- [ ] Contas/saldos consultados.
- [ ] Transações consultadas.
- [ ] Três maiores grupos de gastos identificados.
- [ ] Valores positivos/negativos e dívida de cartão interpretados corretamente.

## Aplicativo

- [ ] JSON local substituído por `plaid-sandbox`.
- [ ] Teste de saldo disponível.
- [ ] Teste de dívida de cartão.
- [ ] Teste de transações recentes.
- [ ] Teste dos três grupos de gastos.
- [ ] Aviso de dados fictícios/Sandbox visível.
- [ ] Teste em desktop e celular.
- [ ] `npm run check:data` aprovado.
- [ ] `npm run build` aprovado.

## Publicação e GitHub

- [ ] Projeto sincronizado/publicado no Lovable.
- [ ] Repositório público na própria conta GitHub.
- [ ] Nome `assistente-financeiro-mcp` ou outro nome legível em minúsculas sem acentos.
- [ ] README contém cenário, fluxo de dados, configuração MCP, prompt enviado, ajustes e links reais.
- [ ] Prints MCP e do chat adicionados sem tokens.
- [ ] Nenhum `.env`, segredo ou access token versionado.
- [ ] O link submetido é o do repositório GitHub (não somente o link do app).
