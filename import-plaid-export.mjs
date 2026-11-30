import { readFile, writeFile } from 'node:fs/promises';

const accountsPath = new URL('../plaid-accounts.json', import.meta.url);
const transactionsPath = new URL('../plaid-transactions.json', import.meta.url);
const outputPath = new URL('../src/data/bank-data.json', import.meta.url);

async function loadJson(path, name) {
  try { return JSON.parse(await readFile(path, 'utf8')); }
  catch (error) {
    console.error(`Não foi possível ler ${name}. Crie o arquivo na raiz usando o exemplo de docs/IMPORTAR-DADOS-PLAID.md.`);
    throw error;
  }
}

const accountsResponse = await loadJson(accountsPath, 'plaid-accounts.json');
const transactionsResponse = await loadJson(transactionsPath, 'plaid-transactions.json');
const rawAccounts = accountsResponse.accounts ?? accountsResponse.data?.accounts;
const rawTransactions = transactionsResponse.transactions ?? transactionsResponse.added ?? transactionsResponse.data?.transactions;
if (!Array.isArray(rawAccounts) || !Array.isArray(rawTransactions)) {
  throw new Error('Formato inválido. Esperado { accounts: [...] } e { transactions: [...] } ou resposta de transactions/sync com added.');
}

const accounts = rawAccounts.map((account) => ({
  id: account.account_id ?? account.id,
  name: account.name ?? account.official_name ?? 'Conta Plaid',
  officialName: account.official_name ?? undefined,
  type: account.type ?? 'other',
  subtype: account.subtype ?? undefined,
  mask: account.mask ?? undefined,
  current: account.balances?.current ?? null,
  available: account.balances?.available ?? null,
  limit: account.balances?.limit ?? null,
  currency: account.balances?.iso_currency_code ?? account.balances?.unofficial_currency_code ?? account.iso_currency_code ?? account.unofficial_currency_code ?? null,
  isLiability: account.type === 'credit',
}));
const ids = new Set(accounts.map((account) => account.id));
const currencyByAccountId = new Map(accounts.map((account) => [account.id, account.currency]));
for (const account of accounts) {
  if (!account.currency) throw new Error(`A conta ${account.id} não informou código de moeda. Não será assumida uma moeda padrão.`);
}
function friendlyCategory(tx) {
  const detailed = tx.personal_finance_category?.detailed;
  if (detailed === 'LOAN_PAYMENTS_CREDIT_CARD_PAYMENT') return 'Transferência — pagamento de cartão';
  const primary = tx.personal_finance_category?.primary;
  const labels = {
    INCOME: 'Renda', TRANSFER_IN: 'Transferência', TRANSFER_OUT: 'Transferência',
    FOOD_AND_DRINK: 'Alimentação', GENERAL_MERCHANDISE: 'Compras', TRANSPORTATION: 'Transporte',
    RENT_AND_UTILITIES: 'Moradia e contas', ENTERTAINMENT: 'Entretenimento', MEDICAL: 'Saúde',
    LOAN_PAYMENTS: 'Pagamentos de empréstimos', PERSONAL_CARE: 'Cuidados pessoais', TRAVEL: 'Viagem',
    BANK_FEES: 'Tarifas bancárias', GOVERNMENT_AND_NON_PROFIT: 'Governo e doações',
    HOME_IMPROVEMENT: 'Casa', INSURANCE: 'Seguros', OTHER: 'Outros'
  };
  return labels[primary] ?? tx.category?.[0] ?? 'Outros';
}

const transactions = rawTransactions
  .filter((tx) => !tx.removed)
  .map((tx) => ({
    id: tx.transaction_id ?? tx.id,
    accountId: tx.account_id,
    name: tx.name ?? tx.merchant_name ?? 'Transação Plaid',
    merchant: tx.merchant_name ?? undefined,
    amount: Number(tx.amount),
    date: tx.date ?? tx.authorized_date,
    category: friendlyCategory(tx),
    pending: Boolean(tx.pending),
    currency: tx.iso_currency_code ?? tx.unofficial_currency_code ?? currencyByAccountId.get(tx.account_id) ?? null,
  }));

const currencies = new Set([...accounts.map((account) => account.currency), ...transactions.map((transaction) => transaction.currency)]);
if (currencies.size > 1) {
  throw new Error(`O conjunto contém mais de uma moeda (${[...currencies].join(', ')}). Separe os dados por moeda antes de importar; o app não converte valores automaticamente.`);
}

for (const tx of transactions) {
  if (!tx.id || !tx.accountId || !ids.has(tx.accountId) || !tx.date || !tx.currency || !Number.isFinite(tx.amount)) {
    throw new Error(`Transação inválida ou sem conta correspondente: ${tx.id ?? '(sem id)'}`);
  }
}

const output = {
  metadata: {
    source: 'plaid-sandbox',
    mode: 'sandbox',
    generatedAt: new Date().toISOString(),
    institution: accountsResponse.item?.institution_name ?? accountsResponse.institution_name ?? 'Plaid Sandbox',
    itemId: accountsResponse.item_id ?? accountsResponse.item?.item_id ?? undefined,
    note: 'Dados fictícios exportados do ambiente Plaid Sandbox. Não são dados reais nem representam Open Finance brasileiro.',
  },
  accounts,
  transactions,
};
await writeFile(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
console.log(`Importação concluída: ${accounts.length} conta(s) e ${transactions.length} transação(ões).`);
console.log('Arquivo atualizado: src/data/bank-data.json');
