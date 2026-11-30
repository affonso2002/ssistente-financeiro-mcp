import type { BankAccount, BankDataset, BankTransaction, SpendingCategory } from '../types';

export function formatMoney(value: number | null | undefined, currency = 'USD') {
  if (value === null || value === undefined || !Number.isFinite(value)) return 'Não informado';
  try {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function formatDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('pt-BR').format(date);
}

export function getCashAvailable(accounts: BankAccount[], currency = accounts[0]?.currency) {
  return accounts
    .filter((account) => account.currency === currency && !account.isLiability && account.type === 'depository')
    .reduce((total, account) => total + (account.available ?? account.current ?? 0), 0);
}

export function getCardDebt(accounts: BankAccount[], currency = accounts[0]?.currency) {
  return accounts
    .filter((account) => account.currency === currency && (account.isLiability || account.type === 'credit'))
    .reduce((total, account) => total + Math.max(account.current ?? 0, 0), 0);
}

export function currentMonthTransactions(transactions: BankTransaction[], now = new Date()) {
  const month = now.getMonth();
  const year = now.getFullYear();
  return transactions.filter((transaction) => {
    const date = new Date(`${transaction.date}T12:00:00`);
    return date.getMonth() === month && date.getFullYear() === year;
  });
}

export function getMonthlySpending(transactions: BankTransaction[], now = new Date(), currency = transactions[0]?.currency) {
  return currentMonthTransactions(transactions, now)
    .filter((transaction) => transaction.currency === currency && transaction.amount > 0 && !isTransfer(transaction.category))
    .reduce((total, transaction) => total + transaction.amount, 0);
}

export function isTransfer(category: string) {
  const normalized = category.toLocaleLowerCase('pt-BR');
  return normalized.includes('transfer') || normalized.includes('pagamento de cartão') || normalized.includes('card payment') || normalized.includes('credit_card_payment') || normalized.includes('credit card payment');
}

export function getTopCategories(transactions: BankTransaction[], now = new Date(), currency = transactions[0]?.currency): SpendingCategory[] {
  const map = new Map<string, { amount: number; count: number }>();
  for (const transaction of currentMonthTransactions(transactions, now)) {
    if (transaction.currency !== currency || transaction.amount <= 0 || isTransfer(transaction.category)) continue;
    const current = map.get(transaction.category) ?? { amount: 0, count: 0 };
    current.amount += transaction.amount;
    current.count += 1;
    map.set(transaction.category, current);
  }
  return [...map.entries()]
    .map(([category, values]) => ({ category, ...values }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
}

export function getLastTransactions(transactions: BankTransaction[], count = 5) {
  return [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, count);
}

export function getAccountName(dataset: BankDataset, accountId: string) {
  return dataset.accounts.find((account) => account.id === accountId)?.name ?? 'Conta não identificada';
}

export function getCurrency(dataset: BankDataset) {
  return dataset.accounts[0]?.currency ?? dataset.transactions[0]?.currency ?? 'USD';
}
