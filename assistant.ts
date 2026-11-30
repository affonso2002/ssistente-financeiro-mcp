import type { BankDataset } from '../types';
import { formatMoney, formatDate, getCashAvailable, getCardDebt, getCurrency, getLastTransactions, getMonthlySpending, getTopCategories } from './finance';

function referenceDate(dataset: BankDataset) {
  const date = new Date(dataset.metadata.generatedAt);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function monthLabel(date: Date) {
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(date);
}

export function answerQuestion(question: string, dataset: BankDataset): string {
  const q = question.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, ' ');
  const currency = getCurrency(dataset);
  const asOf = referenceDate(dataset);
  const cash = getCashAvailable(dataset.accounts, currency);
  const debt = getCardDebt(dataset.accounts, currency);
  const spending = getMonthlySpending(dataset.transactions, asOf, currency);
  const categories = getTopCategories(dataset.transactions, asOf, currency);

  if (q.includes('saldo') || q.includes('disponivel') || q.includes('disponível')) {
    const details = dataset.accounts
      .filter((account) => account.currency === currency && !account.isLiability && account.type === 'depository')
      .map((account) => `• ${account.name}: ${formatMoney(account.available ?? account.current, account.currency)}`)
      .join('\n');
    return `O total disponível nas contas de depósito é ${formatMoney(cash, currency)}.\n\n${details}\n\nNão somei o limite do cartão ao dinheiro disponível. ${dataset.metadata.source === 'demo-local' ? 'Atenção: este conjunto é demonstrativo e não veio de uma consulta real à Plaid.' : 'Fonte: exportação local do Plaid Sandbox.'}`;
  }

  if (q.includes('cartao') || q.includes('cartão') || q.includes('divida') || q.includes('dívida') || q.includes('devo')) {
    const cards = dataset.accounts.filter((account) => account.currency === currency && (account.isLiability || account.type === 'credit'));
    const details = cards.map((account) => `• ${account.name}: dívida atual ${formatMoney(account.current, account.currency)}; limite disponível ${formatMoney(account.available, account.currency)}`).join('\n');
    return `A dívida atual somada dos cartões é ${formatMoney(debt, currency)}.\n\n${details || 'Não há contas de cartão no conjunto carregado.'}\n\nEm contas do tipo crédito, o saldo current positivo representa valor devido ao emissor; o campo available indica o crédito restante quando informado.`;
  }

  if (q.includes('transa') || q.includes('ultim') || q.includes('últim')) {
    const last = getLastTransactions(dataset.transactions, 6);
    const details = last.map((transaction) => `• ${formatDate(transaction.date)} — ${transaction.name}: ${transaction.amount > 0 ? 'saída' : 'entrada'} de ${formatMoney(Math.abs(transaction.amount), transaction.currency)} (${transaction.category})`).join('\n');
    return `Estas são as transações mais recentes disponíveis:\n\n${details || 'Não há transações no conjunto carregado.'}\n\nNa convenção da Plaid, valores positivos representam saída e valores negativos representam entrada de dinheiro (exceto produtos específicos como Income).`;
  }

  if (q.includes('gasto') || q.includes('despesa') || q.includes('categoria') || q.includes('padrao') || q.includes('padrão') || q.includes('maior')) {
    const details = categories.slice(0, 3).map((item, index) => `${index + 1}. ${item.category}: ${formatMoney(item.amount, currency)} em ${item.count} lançamento(s)`).join('\n');
    return `Em ${monthLabel(asOf)}, as saídas classificadas somam ${formatMoney(spending, currency)}. Os maiores grupos encontrados foram:\n\n${details || 'Não há despesas no mês atual.'}\n\nO cálculo soma transações positivas e desconsidera transferências/pagamentos de cartão para reduzir dupla contagem.`;
  }

  const buyMatch = q.match(/(?:comprar|compra|custa|preco|preço|consigo\s+comprar)[^0-9]*([0-9]+(?:[.,][0-9]{1,2})?)/);
  if (buyMatch) {
    const price = Number(buyMatch[1].replace(',', '.'));
    if (Number.isFinite(price)) {
      const enough = cash >= price;
      return `Considerando apenas o saldo disponível nas contas de depósito (${formatMoney(cash, currency)}), um item de ${formatMoney(price, currency)} ${enough ? 'cabe aritmeticamente nesse saldo, restando ' + formatMoney(cash - price, currency) : 'ultrapassa o saldo disponível em ' + formatMoney(price - cash, currency)}.\n\nIsso é apenas uma comparação aritmética com os dados carregados; não considera contas futuras, reservas, impostos, câmbio ou outros compromissos e não é uma recomendação de compra.`;
    }
  }

  return `Posso ajudar com saldo disponível, dívida do cartão, transações recentes e padrões de gastos. Experimente perguntar:\n\n• Qual é o meu saldo disponível?\n• Quanto devo no cartão?\n• Quanto gastei neste mês?\n• Quais são meus três maiores gastos?\n• Mostre as últimas transações.\n\nAs respostas são calculadas localmente a partir do conjunto carregado; esta versão não chama um modelo de IA em tempo real.`;
}
