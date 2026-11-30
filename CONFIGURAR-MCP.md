# Configurar os servidores MCP no Windows

Este guia configura a ferramenta de desenvolvimento; não coloque credenciais em arquivos versionados.

## 1. Instalar uv

No PowerShell:

```powershell
winget install --id=astral-sh.uv -e
```

Feche e abra o terminal. Verifique:

```powershell
uv --version
uvx --version
Get-Command uvx | Select-Object -ExpandProperty Source
```

## 2. Plaid Sandbox no Codex — STDIO

Crie/acesse sua conta no [Plaid Dashboard](https://dashboard.plaid.com/), entre em **Developers → Keys** e copie `client_id` e `secret` do ambiente Sandbox.

No Codex, em Settings → MCP servers → Add server:

- Name: `plaid`
- Transport: `STDIO`
- Command: `uvx`
- Arguments: `mcp-server-plaid`
- Environment variables:
  - `PLAID_CLIENT_ID`: sua chave Sandbox
  - `PLAID_SECRET`: seu secret Sandbox

O README oficial do servidor também documenta a alternativa por argumentos:

```toml
[mcp_servers.plaid]
command = "uvx"
args = ["mcp-server-plaid", "--client-id", "COLOQUE_CLIENT_ID_SANDBOX", "--secret", "COLOQUE_SECRET_SANDBOX"]
```

Se preferir a configuração em `~/.codex/config.toml`, o padrão por variáveis de ambiente (quando aceito pela versão instalada do servidor) é:

```toml
[mcp_servers.plaid]
command = "uvx"
args = ["mcp-server-plaid"]

[mcp_servers.plaid.env]
PLAID_CLIENT_ID = "COLOQUE_CLIENT_ID_SANDBOX"
PLAID_SECRET = "COLOQUE_SECRET_SANDBOX"
```

Não salve esse arquivo dentro do repositório. O arquivo global costuma ficar em `%USERPROFILE%\.codex\config.toml`.

## 3. Pluggy Docs MCP — Streamable HTTP

No Codex, em Settings → MCP servers → Add server:

- Name: `pluggy-docs`
- Transport: `Streamable HTTP`
- URL: `https://mcp.pluggy.ai/mcp`
- Authentication: none para a documentação pública

A Pluggy informa que esse servidor é remoto e não requer chave para consultar documentação.

### Alternativa para Codex CLI

A página da Pluggy também documenta a ponte STDIO `mcp-remote` para o Codex CLI:

```toml
[mcp_servers.pluggy-docs]
command = "npx"
args = ["-y", "mcp-remote", "https://mcp.pluggy.ai/mcp"]
```

Use uma única configuração para o servidor Pluggy — não cadastre duas entradas duplicadas.

## 4. Reiniciar e verificar

Reinicie o Codex. No campo de conversa, execute:

```text
/mcp
```

Confirme que os servidores aparecem conectados. Se não aparecerem, verifique o caminho do `uvx`, o transporte, as variáveis de ambiente, e reinicie o Codex novamente.

## 5. Testes para registrar como evidência

### Pluggy

```text
Use o servidor Pluggy Docs MCP e a documentação oficial. Explique em português o que é um Item, qual é a diferença entre Item, instituição e conta, e cite as páginas que fundamentam a resposta. Não invente fontes.
```

### Plaid — descobrir ferramentas

```text
Liste as ferramentas disponíveis no servidor MCP Plaid e explique, com base no README oficial do plaid/ai-coding-toolkit, o que cada ferramenta faz. Não gere nem exiba segredos ainda.
```

### Plaid — criar o Item de teste

```text
Antes de executar get_sandbox_access_token, confirme comigo se desejo fornecer uma URL de webhook e se desejo dados customizados. Para esta atividade, minha escolha é não fornecer webhook nem dados personalizados. Depois, crie um Item padrão na Plaid Sandbox com initial_products = "transactions". Informe o item_id e o access_token para eu copiar localmente; não coloque o token em arquivos do repositório, prints ou README.
```

> A versão do servidor Plaid pode pedir confirmação de dados customizados/webhook antes de criar o Item. Responda que deseja os dados padrão e não deseja configurar webhook para esta etapa.
