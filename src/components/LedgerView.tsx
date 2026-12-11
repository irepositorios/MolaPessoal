import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Download,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { CurrencyCode, Transaction, TransactionType, Wallet } from '../types/finance';
import {
  exportTransactionsCSV,
  formatDateShort,
  formatMoney,
  formatMonthLabel,
  getMonthKey,
} from '../utils/format';

interface LedgerViewProps {
  currency: CurrencyCode;
  hideBalances: boolean;
  wallets: Wallet[];
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  onNewOperation: (type?: TransactionType) => void;
}

type FilterType = 'all' | 'income' | 'expense' | 'transfer' | 'vault';

export const LedgerView: React.FC<LedgerViewProps> = ({
  currency,
  hideBalances,
  wallets,
  transactions,
  onDeleteTransaction,
  onNewOperation,
}) => {
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [walletFilter, setWalletFilter] = useState<string>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const walletMap = useMemo(() => new Map(wallets.map((w) => [w.id, w.name])), [wallets]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>([getMonthKey()]);
    transactions.forEach((t) => {
      if (t.date.length >= 7) set.add(t.date.slice(0, 7));
    });
    return Array.from(set).sort().reverse();
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (filterType === 'income' && tx.type !== 'income') return false;
      if (filterType === 'expense' && tx.type !== 'expense') return false;
      if (filterType === 'transfer' && tx.type !== 'transfer') return false;
      if (
        filterType === 'vault' &&
        tx.type !== 'vault_deposit' &&
        tx.type !== 'vault_withdraw'
      ) {
        return false;
      }
      if (walletFilter !== 'all' && tx.walletId !== walletFilter && tx.toWalletId !== walletFilter) {
        return false;
      }
      if (monthFilter !== 'all' && !tx.date.startsWith(monthFilter)) {
        return false;
      }
      if (q) {
        const hay = `${tx.title} ${tx.category} ${tx.note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, filterType, walletFilter, monthFilter, search]);

  const summary = useMemo(() => {
    const income = filtered
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const expense = filtered
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    const byCategory = new Map<string, number>();
    filtered
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        byCategory.set(t.category, (byCategory.get(t.category) || 0) + t.amount);
      });

    const categories = Array.from(byCategory.entries())
      .map(([name, total]) => ({
        name,
        total,
        pct: expense > 0 ? Math.round((total / expense) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);

    return { income, expense, net: income - expense, categories };
  }, [filtered]);

  const tabs: { id: FilterType; label: string }[] = [
    { id: 'all', label: 'Todas' },
    { id: 'income', label: 'Entradas' },
    { id: 'expense', label: 'Gastos' },
    { id: 'transfer', label: 'Transferências' },
    { id: 'vault', label: 'Cofres' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Extrato & Análise
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Consulte, filtre e exporte o histórico completo das suas finanças individuais.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportTransactionsCSV(filtered, wallets, currency)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C26] text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Exportar CSV</span>
          </button>

          <button
            type="button"
            onClick={() => onNewOperation('expense')}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Registar</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl w-fit max-w-full overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterType(t.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterType === t.id
                  ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Pesquisar descrição ou nota..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <select
            value={walletFilter}
            onChange={(e) => setWalletFilter(e.target.value)}
            aria-label="Filtrar por carteira"
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">Todas as carteiras</option>
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>

          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="Filtrar por mês"
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">Todo o período</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Period Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total de Entradas
          </p>
          <p className="mt-1.5 text-xl font-bold text-emerald-700 dark:text-emerald-400 font-mono-num">
            + {formatMoney(summary.income, currency, hideBalances)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total de Gastos
          </p>
          <p className="mt-1.5 text-xl font-bold text-rose-700 dark:text-rose-400 font-mono-num">
            - {formatMoney(summary.expense, currency, hideBalances)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Balanço do Filtro
          </p>
          <p
            className={`mt-1.5 text-xl font-bold font-mono-num ${
              summary.net >= 0
                ? 'text-slate-900 dark:text-white'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {formatMoney(summary.net, currency, hideBalances)}
          </p>
        </div>
      </div>

      {/* Category Breakdown + Full Transaction List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Gastos por Categoria
          </h2>

          {summary.categories.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Sem gastos no período selecionado.
            </p>
          ) : (
            <div className="space-y-4">
              {summary.categories.map((cat) => (
                <div key={cat.name}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {cat.name}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400 font-mono-num">
                      {formatMoney(cat.total, currency, hideBalances)} ({cat.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-orange-600 transition-all"
                      style={{ width: `${Math.max(4, cat.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Movimentos ({filtered.length})
            </h2>
          </div>

          {filtered.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Nenhuma operação encontrada com os filtros atuais.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((tx) => {
                const isPositive = tx.type === 'income' || tx.type === 'vault_withdraw';
                const isInternal = tx.type === 'transfer';
                const amountText = isInternal
                  ? formatMoney(tx.amount, currency, hideBalances)
                  : `${isPositive ? '+' : '-'} ${formatMoney(tx.amount, currency, hideBalances)}`;

                const originName = walletMap.get(tx.walletId) || 'Carteira';
                const destName = tx.toWalletId ? walletMap.get(tx.toWalletId) : undefined;

                return (
                  <div
                    key={tx.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isPositive
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                            : isInternal
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {isPositive ? (
                          <ArrowDownLeft className="w-5 h-5" />
                        ) : isInternal ? (
                          <ArrowLeftRight className="w-5 h-5" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {tx.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {tx.category}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          {destName ? `${originName} → ${destName}` : originName}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          {formatDateShort(tx.date)}
                        </p>
                        {tx.note && (
                          <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">
                            {tx.note}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-sm font-bold font-mono-num whitespace-nowrap ${
                          isPositive
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isInternal
                              ? 'text-slate-700 dark:text-slate-300'
                              : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {amountText}
                      </span>

                      {pendingDeleteId === tx.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTransaction(tx.id);
                              setPendingDeleteId(null);
                            }}
                            className="min-h-[36px] px-2.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            Apagar
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="min-h-[36px] px-2 rounded-lg text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(tx.id)}
                          aria-label={`Remover ${tx.title}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
