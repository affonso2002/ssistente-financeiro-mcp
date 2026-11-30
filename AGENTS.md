# Instruções do projeto para agentes de código

- Responda em português do Brasil.
- Leia README.md, docs/ARQUITETURA.md e docs/IMPORTAR-DADOS-PLAID.md antes de alterar a lógica financeira.
- Nunca coloque client secret, access token ou credenciais no frontend, prompts versionados, screenshots ou logs.
- Nunca apresente `demo-local` como dado obtido pela Plaid Sandbox.
- Respeite a semântica Plaid: amount positivo é saída e negativo é entrada para os produtos comuns; saldo current positivo em cartão é dívida.
- Não some crédito disponível ao saldo em conta.
- Não misture moedas.
- Se fizer mudanças em cálculos, mantenha exemplos e testes consistentes e rode `npm run check:data` e `npm run build`.
- Não declare uma conexão MCP ou publicação como concluída sem evidência de teste real.
