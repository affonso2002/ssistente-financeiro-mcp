# Compra Consciente — Assistente Financeiro com MCP

Aplicativo web acadêmico que leva um assistente financeiro para o contexto de uma loja virtual de eletrônicos. A proposta é ajudar o cliente a compreender contas, saldos, transações e padrões de gastos antes de tomar uma decisão de compra.

> **Aviso sobre os dados:** o arquivo incluído inicialmente (`src/data/bank-data.json`) contém dados locais ilustrativos e está marcado como `demo-local`. Ele permite executar e avaliar a interface imediatamente, mas **não comprova uma consulta à Plaid**. Antes da entrega final, configure os MCPs, gere um Item de teste na Plaid Sandbox, exporte contas e transações e substitua o conjunto pelo procedimento de `docs/IMPORTAR-DADOS-PLAID.md`. O app mostrará o selo “Plaid Sandbox carregado” somente quando `metadata.source` for `plaid-sandbox`.

## 1. Cenário e objetivo

O Compra Consciente aparece dentro da jornada de compra de uma loja virtual de eletrônicos. Em vez de interromper a compra com uma planilha ou outro aplicativo, o cliente pode perguntar em linguagem simples:

- Qual é meu saldo disponível?
- Quanto gastei neste mês?
- Quais são meus três maiores grupos de gastos?
- Quanto devo no cartão de crédito?
- Quais foram minhas últimas transações?
- Um produto de determinado valor cabe aritmeticamente no saldo disponível?

A resposta é informativa. O cálculo de compra compara o preço com o saldo disponível em contas de depósito, sem tratar o limite do cartão como dinheiro e sem considerar obrigações futuras.

## 2. Origem dos dados e caminho da resposta

| Dado | Origem | Uso no aplicativo |
|---|---|---|
| Documentação e conceito de Item | Pluggy Docs MCP (`https://mcp.pluggy.ai/mcp`) | Pesquisa documental e explicação do conceito de Item/Open Finance, com fontes |
| Credenciais de teste | Dashboard Plaid → Developers → Keys → Sandbox | Inicialização do servidor MCP Plaid e consultas locais |
| Access token e Item ID de teste | Ferramenta `get_sandbox_access_token` do `mcp-server-plaid` | Autoriza chamadas de leitura ao ambiente Sandbox |
| Contas e saldos | Endpoint Plaid `/accounts/get` no Sandbox | Cartões, contas de depósito, saldo atual e disponível |
| Transações | Endpoint Plaid `/transactions/sync` no Sandbox | Histórico, categorias e análise de despesas |
| Dados consumidos pelo frontend | `src/data/bank-data.json` | Arquivo local normalizado, sem credenciais ou tokens |

### Fluxo técnico

1. A pessoa pergunta no chat do aplicativo.
2. A lógica local (`src/lib/assistant.ts`) identifica o tipo de pergunta.
3. As funções de `src/lib/finance.ts` calculam saldos e agregações usando `bank-data.json`.
4. O assistente devolve a resposta e os detalhes usados no cálculo.

Na Etapa 1, o MCP é usado no ambiente de desenvolvimento para pesquisar documentação, obter o Item Sandbox e preparar os dados. O frontend publicado lê uma exportação local normalizada. Ele **não inicia uma conexão bancária real nem chama o servidor MCP diretamente do navegador**. Essa separação evita expor `client_secret` e `access_token` no frontend.

A melhoria funcional está descrita em `docs/MELHORIA-ESCOLHIDA.md`; o checklist completo está em `docs/CHECKLIST-ENTREGA.md`.

## 3. Tecnologias

- React 18 + TypeScript
- Vite
- CSS responsivo
- Lucide React para ícones
- Pluggy Docs MCP para consulta documental
- Plaid Sandbox MCP para preparar o Item de teste
- Plaid Sandbox API para ler contas e transações depois de obter o token pelo MCP

## 4. Executar localmente

Requisitos: Node.js 20 ou superior e npm.

```bash
npm install
npm run check:data
npm run dev
```

Abra o endereço local informado pelo Vite (normalmente `http://localhost:5173`). Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## 5. Configurar os servidores MCP

Consulte `docs/CONFIGURAR-MCP.md`. A configuração do Codex é local ao computador e não deve ser commitada no repositório. Use credenciais da **Sandbox**, nunca Production.

- Pluggy: servidor remoto Streamable HTTP sem chave para documentação.
- Plaid: servidor local STDIO executado por `uvx mcp-server-plaid`, com `PLAID_CLIENT_ID` e `PLAID_SECRET` da Sandbox.

No Codex, reinicie o cliente e use `/mcp` para verificar a lista de servidores. Para o Codex CLI, veja também o método `mcp-remote` documentado pela Pluggy.

## 6. Obter e importar dados Plaid Sandbox

Siga `docs/IMPORTAR-DADOS-PLAID.md`. Em síntese:

1. Use a ferramenta MCP `get_sandbox_access_token` para criar um Item Sandbox. Guarde `access_token` localmente; nunca o publique.
2. Copie `.env.example` para `.env` e preencha as três variáveis localmente.
3. Execute `npm run fetch:plaid` para consultar `/accounts/get` e `/transactions/sync` no domínio Sandbox.
4. Execute `npm run import:plaid` para normalizar os dois JSONs em `src/data/bank-data.json`.
5. Execute `npm run check:data` e `npm run build`.
6. Confira se a interface mostra **Plaid Sandbox carregado** e se os números conferem com as respostas da API.

Os arquivos brutos `plaid-accounts.json`, `plaid-transactions.json` e `.env` são ignorados pelo Git. Somente o arquivo normalizado de Sandbox deve ser versionado, depois de confirmar que contém dados fictícios e não dados pessoais.

## 7. Convenções financeiras e limitações

- Na Plaid Transactions, valores positivos representam dinheiro saindo da conta e valores negativos representam dinheiro entrando (com exceções de produtos específicos, como Income).
- Para contas de depósito, `balances.available` é usado para o disponível; se for `null`, o app usa `current` e mostra que o valor veio do campo alternativo.
- Para contas de crédito, `balances.current` positivo representa saldo devido. O `available` do cartão representa crédito disponível quando fornecido, não dinheiro em conta.
- Pagamentos/transferências de cartão são excluídos da soma por categoria quando a categoria contém “transfer”, “card payment” ou “pagamento de cartão”, para reduzir risco de dupla contagem.
- Moedas não são convertidas. O app mostra o código monetário de cada conta/transação e usa a moeda da primeira conta para os totais gerais; por isso, não misture moedas no arquivo de uma mesma análise.
- A Plaid Sandbox é um laboratório com dados fictícios. Não representa o Open Finance brasileiro em produção.
- O chat incluído utiliza regras locais e não chama um LLM em tempo real. A implementação pode ser evoluída para um modelo de IA e backend seguro na Etapa 2.

## 8. Especificação e construção no Lovable

Os prompts estão em `prompts/`:

- `LOVABLE-PLANEJAMENTO.md`: enviar primeiro no modo **Chat**, para discutir escopo, premissas e telas sem construir ainda.
- `LOVABLE-CONSTRUCAO.md`: enviar depois para gerar o app React responsivo.
- `LOVABLE-REFINAR-PROJETO.md`: usar após a primeira geração para revisar regras financeiras, estados vazios, responsividade e segurança.

Este ZIP também contém uma implementação inicial React/Vite que pode ser executada localmente. **Atenção à integração Git:** de acordo com a documentação atual, ao conectar um projeto Lovable ao GitHub, o Lovable cria um novo repositório e inicia sincronização bidirecional; não presuma que ele vai importar diretamente um repositório pré-existente. Para cumprir a exigência de código exportado pelo Lovable, construa primeiro o projeto no Lovable e conecte-o ao GitHub pelo próprio projeto. Depois, acrescente ao repositório sincronizado os documentos, scripts e evidências deste pacote, mesclando os arquivos em vez de apagar o código que o Lovable gerou.

Registre no README final os prompts realmente enviados e os ajustes efetivamente realizados; não declare ações que não executou.

## 9. Publicação e GitHub

1. No Lovable, crie o projeto e siga os três prompts da pasta `prompts/`.
2. No projeto Lovable, abra **Project settings → Git → GitHub**, adicione/autorize a conta GitHub e conecte o projeto. O Lovable cria o repositório e inicia a sincronização bidirecional.
3. O repositório criado pelo Lovable é **privado por padrão**. No GitHub, abra **Settings → General → Danger Zone → Change repository visibility** e torne-o público, conforme exigido pelo desafio. Se necessário, renomeie-o para `assistente-financeiro-mcp`.
4. Acrescente ao repositório sincronizado os arquivos de documentação e scripts deste pacote. Preserve o código gerado pelo Lovable e revise conflitos antes de substituir arquivos com o mesmo nome.
5. No Lovable, use **Publish**, escolha a audiência pública e publique. Abra o endereço em uma janela anônima para testar.
6. Substitua os campos abaixo pelos endereços reais:

- **Repositório:** `https://github.com/SEU_USUARIO/assistente-financeiro-mcp`
- **Aplicativo publicado:** `PREENCHER_COM_URL_PUBLICA_DO_LOVABLE`

## 10. Evidências da execução

Adicione imagens reais em `docs/evidencias/` (crie a pasta, se necessário):

1. Codex com `/mcp` mostrando `pluggy-docs` e `plaid` conectados, sem expor valores secretos.
2. Resposta da Pluggy Docs MCP explicando o que é um Item, com fontes.
3. Resposta do Plaid Sandbox MCP com o Item de teste criado; o token deve estar totalmente oculto.
4. Tabela/resposta com contas e saldos da Plaid Sandbox.
5. Tabela/resposta com transações e análise dos três maiores padrões de gasto.
6. Aplicativo publicado com o aviso de dados fictícios e uma conversa real de teste.

Não use prints com `client_secret`, `access_token`, tokens de sessão ou informações pessoais.

## 11. Checklist antes de submeter

- [ ] O arquivo local foi substituído por exportação Plaid Sandbox (`metadata.source = plaid-sandbox`).
- [ ] `npm run check:data` termina sem erros.
- [ ] `npm run build` termina sem erros.
- [ ] O app publicado avisa que os dados são fictícios/de Sandbox.
- [ ] Chat testado com saldo, dívida de cartão, transações e padrões de gastos.
- [ ] Prints reais adicionados em `docs/evidencias/` sem segredos.
- [ ] README atualizado com seu nome, link do app e link do repositório.
- [ ] Repositório público, na sua conta, com nome minúsculo e sem acentos.
- [ ] Nenhum segredo, token ou arquivo `.env` foi versionado.

## Referências oficiais

- [Pluggy — Servidor MCP](https://docs.pluggy.ai/pt/docs/developer-tools/mcp)
- [Pluggy — Item](https://docs.pluggy.ai/pt/docs/connections/item)
- [Plaid — Plaid AI Coding Toolkit](https://github.com/plaid/ai-coding-toolkit)
- [Plaid — MCP Server README](https://github.com/plaid/ai-coding-toolkit/blob/main/sandbox/README.md)
- [Plaid — Sandbox](https://plaid.com/docs/sandbox/)
- [Plaid — Transactions API](https://plaid.com/docs/api/products/transactions/)
- [Codex — MCP](https://learn.chatgpt.com/docs/extend/mcp)
- [Lovable — GitHub Git sync](https://docs.lovable.dev/integrations/github)
- [Lovable — Publicar projeto](https://docs.lovable.dev/features/publish)

---

**Autor:** 'AFFONSO HENRIQUE CARREIRO ZARDO'

**Projeto acadêmico:** Assistente financeiro com MCP — DIO
