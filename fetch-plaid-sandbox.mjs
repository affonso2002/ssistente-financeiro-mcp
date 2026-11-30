const required = ['PLAID_CLIENT_ID', 'PLAID_SECRET', 'PLAID_ACCESS_TOKEN'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Variáveis ausentes no .env: ${missing.join(', ')}`);
  console.error('Copie .env.example para .env e preencha com credenciais Sandbox e access_token retornado pelo MCP Plaid.');
  process.exit(1);
}

const baseUrl = 'https://sandbox.plaid.com';
const common = {
  client_id: process.env.PLAID_CLIENT_ID,
  secret: process.env.PLAID_SECRET,
  access_token: process.env.PLAID_ACCESS_TOKEN,
};

async function plaidPost(endpoint, body) {
  const response = await fetch(`${baseUrl}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...common, ...body }),
  });
  const payload = await response.json();
  if (!response.ok) {
    const code = payload.error_code ?? response.status;
    const message = payload.error_message ?? 'Erro desconhecido na Plaid Sandbox';
    throw new Error(`${endpoint}: ${code} — ${message}`);
  }
  return payload;
}

const accountsResponse = await plaidPost('/accounts/get', {});
const collected = new Map();
let cursor = undefined;
let pages = 0;
let hasMore = true;
const maxPages = 30;

while (hasMore && pages < maxPages) {
  const body = cursor ? { cursor } : {};
  const page = await plaidPost('/transactions/sync', body);
  for (const transaction of [...(page.added ?? []), ...(page.modified ?? [])]) {
    collected.set(transaction.transaction_id, transaction);
  }
  for (const removed of page.removed ?? []) collected.delete(removed.transaction_id);
  cursor = page.next_cursor;
  hasMore = Boolean(page.has_more);
  pages += 1;
}

if (hasMore) console.warn(`Atenção: limite de ${maxPages} páginas atingido. Rode novamente ou aumente maxPages no script.`);

const transactionsResponse = {
  transactions: [...collected.values()],
  item_id: accountsResponse.item?.item_id,
  institution_name: accountsResponse.item?.institution_id ?? 'Plaid Sandbox',
  pagination: { pages, has_more: hasMore },
};

await (await import('node:fs/promises')).writeFile(new URL('../plaid-accounts.json', import.meta.url), `${JSON.stringify(accountsResponse, null, 2)}\n`, 'utf8');
await (await import('node:fs/promises')).writeFile(new URL('../plaid-transactions.json', import.meta.url), `${JSON.stringify(transactionsResponse, null, 2)}\n`, 'utf8');
console.log(`Plaid Sandbox consultada: ${accountsResponse.accounts?.length ?? 0} conta(s), ${collected.size} transação(ões).`);
console.log('Arquivos privados gerados na raiz: plaid-accounts.json e plaid-transactions.json');
console.log('Próximo passo: npm run import:plaid');
