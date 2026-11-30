import { useMemo, useState } from 'react';
import { Activity, ArrowDownLeft, ArrowUpRight, BadgeDollarSign, Bot, CheckCircle2, ChevronDown, CircleHelp, CreditCard, Landmark, Menu, MessageCircle, ShieldCheck, Wallet } from 'lucide-react';
import rawData from './data/bank-data.json';
import type { BankDataset } from './types';
import { ChatPanel } from './components/ChatPanel';
import { formatDate, formatMoney, getAccountName, getCardDebt, getCashAvailable, getMonthlySpending, getTopCategories } from './lib/finance';
import './styles.css';

const dataset = rawData as BankDataset;
const currency = dataset.accounts[0]?.currency ?? 'USD';
const asOfDate = new Date(dataset.metadata.generatedAt);

function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions'>('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const cash = getCashAvailable(dataset.accounts, currency);
  const debt = getCardDebt(dataset.accounts, currency);
  const spending = getMonthlySpending(dataset.transactions, asOfDate, currency);
  const categories = getTopCategories(dataset.transactions, asOfDate, currency);
  const maxCategory = Math.max(...categories.map((item) => item.amount), 1);
  const totalTransactions = dataset.transactions.length;
  const accountCount = dataset.accounts.length;
  const latest = useMemo(() => [...dataset.transactions].sort((a, b) => b.date.localeCompare(a.date)), []);
  const isDemo = dataset.metadata.source !== 'plaid-sandbox';
  const currencies = new Set([...dataset.accounts.map((account) => account.currency), ...dataset.transactions.map((transaction) => transaction.currency)]);
  const hasMultipleCurrencies = currencies.size > 1;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Activity size={21} strokeWidth={2.6} /></div>
          <div><strong>compra<span>+</span></strong><small>CONSCIENTE</small></div>
        </div>
        <div className="workspace-label">ESPAÇO DO CLIENTE</div>
        <nav className="side-nav">
          <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => { setActiveTab('overview'); setMenuOpen(false); }}><Wallet size={18} /> Visão geral</button>
          <button className={activeTab === 'transactions' ? 'active' : ''} onClick={() => { setActiveTab('transactions'); setMenuOpen(false); }}><Activity size={18} /> Transações <span className="nav-count">{totalTransactions}</span></button>
          <a href="#assistant" onClick={() => setMenuOpen(false)}><MessageCircle size={18} /> Assistente financeiro</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-box"><ShieldCheck size={17} /><div><strong>Ambiente de teste</strong><span>Sem conexão com contas reais</span></div></div>
          <div className="profile-row"><div className="profile-avatar">CC</div><div><strong>Cliente demonstração</strong><span>Conta de exemplo</span></div><ChevronDown size={15} /></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menu"><Menu size={21} /></button>
          <div className="breadcrumb">Área do cliente <span>/</span> <strong>{activeTab === 'overview' ? 'Visão geral' : 'Transações'}</strong></div>
          <div className="topbar-right"><span className="secure-label"><span /> Sandbox seguro</span><div className="top-avatar">CC</div></div>
        </header>

        <div className="page-wrap">
          <div className="welcome-row">
            <div><div className="eyebrow">SEU DINHEIRO, MAIS CLARO</div><h1>{activeTab === 'overview' ? 'Bom dia! 👋' : 'Suas transações'}</h1><p>{activeTab === 'overview' ? 'Veja sua vida financeira antes de tomar sua próxima decisão.' : 'Acompanhe as movimentações do conjunto de teste.'}</p></div>
            <div className="date-pill"><Activity size={15} /> Atualizado em {new Intl.DateTimeFormat('pt-BR').format(new Date(dataset.metadata.generatedAt))}</div>
          </div>

          {hasMultipleCurrencies && <div className="demo-alert"><CircleHelp size={18} /><div><strong>Mais de uma moeda foi encontrada</strong><span>Os totais resumidos consideram somente {currency} para evitar somar moedas diferentes. Consulte cada linha para ver sua moeda original.</span></div></div>}

          {isDemo ? (
            <div className="demo-alert"><CircleHelp size={18} /><div><strong>Modo demonstração — dados ilustrativos</strong><span>Os valores desta tela são exemplos locais e ainda não foram importados da Plaid Sandbox. Consulte <code>docs/IMPORTAR-DADOS-PLAID.md</code> para substituir pelo conjunto obtido no MCP.</span></div></div>
          ) : (
            <div className="sandbox-alert"><CheckCircle2 size={18} /><div><strong>Plaid Sandbox carregado</strong><span>Dados fictícios de teste. Não representam uma conta bancária real nem Open Finance brasileiro.</span></div></div>
          )}

          {activeTab === 'overview' ? (
            <>
              <section className="metrics-grid">
                <article className="metric-card primary-metric"><div className="metric-top"><span>Disponível em contas</span><div className="metric-icon"><Wallet size={18} /></div></div><div className="metric-value">{formatMoney(cash, currency)}</div><div className="metric-meta"><span className="metric-dot green" /> Contas de depósito · saldo disponível</div></article>
                <article className="metric-card"><div className="metric-top"><span>Despesas do mês</span><div className="metric-icon coral"><ArrowUpRight size={18} /></div></div><div className="metric-value">{formatMoney(spending, currency)}</div><div className="metric-meta"><span className="metric-dot coral-dot" /> Saídas positivas, sem transferências</div></article>
                <article className="metric-card"><div className="metric-top"><span>Dívida em cartões</span><div className="metric-icon violet"><CreditCard size={18} /></div></div><div className="metric-value">{formatMoney(debt, currency)}</div><div className="metric-meta"><span className="metric-dot violet-dot" /> Saldo atual de contas de crédito</div></article>
                <article className="metric-card"><div className="metric-top"><span>Contas conectadas</span><div className="metric-icon blue"><Landmark size={18} /></div></div><div className="metric-value">{accountCount.toString().padStart(2, '0')}</div><div className="metric-meta"><span className="metric-dot blue-dot" /> {totalTransactions} transações no conjunto</div></article>
              </section>

              <div className="content-grid">
                <section className="panel accounts-panel">
                  <div className="panel-heading"><div><h2>Suas contas</h2><p>Saldo atual e valor disponível</p></div><span className="panel-badge">{accountCount} contas</span></div>
                  <div className="account-list">
                    {dataset.accounts.map((account) => <article className="account-row" key={account.id}>
                      <div className={`account-icon ${account.isLiability ? 'credit' : ''}`}>{account.isLiability ? <CreditCard size={18} /> : <Landmark size={18} />}</div>
                      <div className="account-info"><strong>{account.name}</strong><span>{account.type === 'credit' ? 'Cartão de crédito' : account.subtype === 'savings' ? 'Poupança' : 'Conta corrente'} {account.mask ? `••${account.mask}` : ''}</span></div>
                      <div className="account-balance"><strong>{formatMoney(account.current, account.currency)}</strong><span>{account.isLiability ? 'Saldo devido' : `Disponível: ${formatMoney(account.available, account.currency)}`}</span></div>
                    </article>)}
                  </div>
                  <div className="accounts-note"><CircleHelp size={14} /> Cartão é exibido como dívida; seu limite não compõe o saldo disponível.</div>
                </section>

                <section className="panel spending-panel">
                  <div className="panel-heading"><div><h2>Onde você mais gasta</h2><p>Principais categorias neste mês</p></div><span className="period-pill">Mês atual</span></div>
                  <div className="category-list">
                    {categories.slice(0, 4).map((item, index) => <div className="category-item" key={item.category}><div className="category-line"><span><i className={`category-dot dot-${index}`} />{item.category}</span><strong>{formatMoney(item.amount, currency)}</strong></div><div className="bar-track"><div className={`bar-fill fill-${index}`} style={{ width: `${(item.amount / maxCategory) * 100}%` }} /></div><div className="category-count">{item.count} lançamento(s)</div></div>)}
                    {categories.length === 0 && <p className="empty-state">Nenhuma despesa registrada no mês atual.</p>}
                  </div>
                  <div className="spending-total"><span>Total classificado</span><strong>{formatMoney(spending, currency)}</strong></div>
                </section>
              </div>

              <section className="panel transactions-panel">
                <div className="panel-heading"><div><h2>Movimentações recentes</h2><p>Entradas e saídas identificadas</p></div><button className="text-button" onClick={() => setActiveTab('transactions')}>Ver todas <ArrowUpRight size={15} /></button></div>
                <TransactionTable transactions={latest.slice(0, 5)} />
              </section>

              <section id="assistant" className="assistant-section"><div className="section-title"><div className="assistant-mark"><Bot size={19} /></div><div><h2>Seu assistente financeiro</h2><p>Entenda seus números em uma conversa simples.</p></div></div><ChatPanel dataset={dataset} /></section>
            </>
          ) : (
            <section className="panel transactions-panel full-transactions"><div className="panel-heading"><div><h2>Todas as movimentações</h2><p>{totalTransactions} registros no arquivo local</p></div></div><TransactionTable transactions={latest} /></section>
          )}

          <footer className="footer"><div><BadgeDollarSign size={16} /> Compra Consciente <span>·</span> Projeto acadêmico demonstrativo</div><span>Dados fictícios de Sandbox · Não use para decisões financeiras reais</span></footer>
        </div>
      </main>
    </div>
  );
}

function TransactionTable({ transactions }: { transactions: BankDataset['transactions'] }) {
  return <div className="table-wrap"><table><thead><tr><th>DESCRIÇÃO</th><th>CONTA</th><th>DATA</th><th>CATEGORIA</th><th className="amount-col">VALOR</th></tr></thead><tbody>
    {transactions.map((transaction) => <tr key={transaction.id}><td><div className="transaction-name"><div className={`transaction-icon ${transaction.amount < 0 ? 'income' : ''}`}>{transaction.amount < 0 ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}</div><div><strong>{transaction.merchant || transaction.name}</strong><span>{transaction.pending ? 'Pendente' : 'Processada'}</span></div></div></td><td>{getAccountName(dataset, transaction.accountId)}</td><td>{formatDate(transaction.date)}</td><td><span className="category-tag">{transaction.category}</span></td><td className={`amount-cell ${transaction.amount < 0 ? 'positive' : ''}`}>{transaction.amount < 0 ? '+' : '−'}{formatMoney(Math.abs(transaction.amount), transaction.currency)}</td></tr>)}
    {transactions.length === 0 && <tr><td colSpan={5} className="empty-state">Nenhuma transação encontrada.</td></tr>}
  </tbody></table></div>;
}

export default App;
