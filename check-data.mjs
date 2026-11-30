import { readFile } from 'node:fs/promises';

const path = new URL('../src/data/bank-data.json', import.meta.url);
const data = JSON.parse(await readFile(path, 'utf8'));
const errors = [];
if (!data.metadata || !['demo-local', 'plaid-sandbox'].includes(data.metadata.source)) errors.push('metadata.source deve ser demo-local ou plaid-sandbox.');
if (!Array.isArray(data.accounts) || data.accounts.length === 0) errors.push('accounts precisa ter ao menos uma conta.');
if (!Array.isArray(data.transactions)) errors.push('transactions precisa ser um array.');
const ids = new Set((data.accounts ?? []).map((account) => account.id));
for (const [index, tx] of (data.transactions ?? []).entries()) {
  if (!tx.id || !tx.accountId || !tx.date || typeof tx.amount !== 'number') errors.push(`Transação ${index + 1}: faltam id, accountId, date ou amount numérico.`);
  if (tx.accountId && !ids.has(tx.accountId)) errors.push(`Transação ${tx.id}: accountId não existe em accounts.`);
  if (tx.amount > 0 && !tx.currency) errors.push(`Transação ${tx.id}: currency não informado.`);
}
for (const [index, account] of (data.accounts ?? []).entries()) {
  if (!account.id || !account.name || !account.currency) errors.push(`Conta ${index + 1}: faltam id, name ou currency.`);
  if (account.current !== null && typeof account.current !== 'number') errors.push(`Conta ${account.id}: current precisa ser número ou null.`);
}
const currencies = new Set([...(data.accounts ?? []).map((account) => account.currency), ...(data.transactions ?? []).map((transaction) => transaction.currency)]);
if (currencies.size > 1) errors.push(`O conjunto mistura moedas (${[...currencies].join(', ')}). Separe por moeda antes de calcular totais.`);
if (errors.length) {
  console.error('Validação de dados falhou:');
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log(`Dados válidos: ${data.accounts.length} conta(s), ${data.transactions.length} transação(ões), fonte=${data.metadata.source}.`);
if (data.metadata.source === 'demo-local') console.warn('ATENÇÃO: conjunto demonstrativo local. Não apresente como dado consultado na Plaid Sandbox.');
