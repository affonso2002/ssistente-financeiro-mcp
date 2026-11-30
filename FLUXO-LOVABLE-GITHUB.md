# Fluxo de criação, sincronização e publicação no Lovable

Este roteiro complementa `README.md`. Use-o para que o repositório final seja realmente o código exportado/sincronizado pelo Lovable, conforme pede o desafio.

## 1. Construir antes de conectar ao GitHub

1. Acesse https://lovable.dev/ e crie um projeto novo.
2. Abra uma conversa no modo **Chat** e cole o conteúdo de `prompts/LOVABLE-PLANEJAMENTO.md`.
3. Leia a resposta, resolva dúvidas e registre as premissas.
4. Envie o conteúdo de `prompts/LOVABLE-CONSTRUCAO.md` para o Lovable construir o app.
5. Quando houver uma primeira versão, envie `prompts/LOVABLE-REFINAR-PROJETO.md` e teste as perguntas financeiras sugeridas.

## 2. Conectar o projeto ao GitHub

1. No Lovable, abra **Project settings → Git → GitHub**.
2. Adicione/autorize a conta GitHub desejada.
3. Clique em **Connect** na conta autorizada.
4. O Lovable cria um repositório novo e inicia a sincronização bidirecional. Um projeto não deve ser presumido como importado para um repositório que já existia.
5. Abra o repositório criado no GitHub. Ele é privado por padrão. Acesse **Settings → General → Danger Zone → Change repository visibility** e altere para **Public**.
6. Se necessário, renomeie o repositório para `assistente-financeiro-mcp` (sem acentos, em minúsculas).

## 3. Acrescentar os materiais deste pacote

Depois que o repositório estiver sincronizado, acrescente os arquivos de apoio deste pacote, por exemplo:

- `README.md` (mescle o conteúdo com o README gerado, mantendo os caminhos corretos);
- `docs/`;
- `prompts/`;
- `scripts/`;
- `.env.example` e `.gitignore`.

Preserve o código que o Lovable gerou. Antes de substituir `src/`, compare a estrutura: este pacote contém uma implementação inicial React/Vite, enquanto o Lovable pode criar arquivos ou componentes diferentes. Não sobrescreva o projeto inteiro sem revisar os conflitos.

## 4. Publicar e testar

1. No Lovable, clique em **Publish**.
2. Escolha a audiência pública, se o controle aparecer.
3. Copie a URL publicada e coloque-a no README.
4. Abra a URL em janela anônima e teste chat, contas, transações e aviso de dados fictícios.
5. Copie a URL real do repositório GitHub e coloque-a no README.

## 5. Segurança

- Não versionar `.env`, `client_secret`, `access_token` ou arquivos brutos contendo credenciais.
- Os arquivos `plaid-accounts.json` e `plaid-transactions.json` são ignorados pelo Git.
- O arquivo normalizado `src/data/bank-data.json` deve conter apenas dados fictícios da Sandbox, sem segredo ou dado pessoal.
- Não afirmar que a integração MCP/API foi testada até guardar evidências reais da execução.

## Referência

Documentação oficial: https://docs.lovable.dev/integrations/github e https://docs.lovable.dev/features/publish.
