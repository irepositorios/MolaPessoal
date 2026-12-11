import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Trash2, X } from 'lucide-react';
import {
  CurrencyCode,
  MonthlyBudget,
  RecurringBill,
  Transaction,
  TransactionCategory,
  Wallet,
} from '../types/finance';
import { formatMoney, getMonthKey } from '../utils/format';

interface BudgetsViewProps {
  currency: CurrencyCode;
  hideBalances: boolean;
  budgets: MonthlyBudget[];
  recurringBills: RecurringBill[];
  transactions: Transaction[];
  wallets: Wallet[];
  onUpsertBudget: (category: TransactionCategory, limitAmount: number) => void;
  onDeleteBudget: (id: string) => void;
  onAddRecurringBill: (bill: Omit<RecurringBill, 'id'>) => void;
  onPayRecurringBill: (id: string) => void;
  onDeleteRecurringBill: (id: string) => void;
}

const EXPENSE_CATEGORIES: TransactionCategory[] = [
  'Alimentação',
  'Transporte',
  'Casa & Energia',
  'Água & Internet',
  'Saúde',
  'Educação',
  'Lazer',
  'Compras',
];

export const BudgetsView: React.FC<BudgetsViewProps> = ({
  currency,
  hideBalances,
  budgets,
  recurringBills,
  transactions,
  wallets,
  onUpsertBudget,
  onDeleteBudget,
  onAddRecurringBill,
  onPayRecurringBill,
  onDeleteRecurringBill,
}) => {
  const currentMonth = getMonthKey();
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [budgetCat, setBudgetCat] = useState<TransactionCategory>('Alimentação');
  const [budgetLimit, setBudgetLimit] = useState('');

  const [showBillModal, setShowBillModal] = useState(false);
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billCategory, setBillCategory] = useState<TransactionCategory>('Casa & Energia');
  const [billWalletId, setBillWalletId] = useState(wallets[0]?.id || '');
  const [billDueDay, setBillDueDay] = useState('10');

  const spentByCategory = useMemo(() => {
    const map = new Map<string, number>();
    transactions
      .filter((t) => t.type === 'expense' && t.date.startsWith(currentMonth))
      .forEach((t) => {
        map.set(t.category, (map.get(t.category) || 0) + t.amount);
      });
    return map;
  }, [transactions, currentMonth]);

  const walletMap = useMemo(() => new Map(wallets.map((w) => [w.id, w.name])), [wallets]);

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const limit = Number(budgetLimit);
    if (!limit || limit <= 0) return;
    onUpsertBudget(budgetCat, limit);
    setBudgetLimit('');
    setShowBudgetModal(false);
  };

  const handleSaveBill = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(billAmount);
    const day = Math.min(31, Math.max(1, Number(billDueDay) || 1));
    if (!billTitle.trim() || !amt || amt <= 0) return;
    onAddRecurringBill({
      title: billTitle.trim(),
      amount: amt,
      category: billCategory,
      walletId: billWalletId || wallets[0]?.id || '',
      dueDay: day,
    });
    setBillTitle('');
    setBillAmount('');
    setShowBillModal(false);
  };

  return (
    <div className="space-y-8">
      {/* Monthly Category Budgets */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Orçamentos & Contas Fixas
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Defina tetos mensais por categoria e acompanhe obrigações recorrentes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBudgetModal(true)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Definir Limite</span>
          </button>
        </div>

        {budgets.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-8 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Ainda não definiu limites mensais por categoria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {budgets.map((budget) => {
              const spent = spentByCategory.get(budget.category) || 0;
              const ratio = budget.limitAmount > 0 ? spent / budget.limitAmount : 0;
              const pct = Math.min(100, Math.round(ratio * 100));
              const isOver = spent > budget.limitAmount;
              const isNear = !isOver && ratio >= 0.8;

              return (
                <div
                  key={budget.id}
                  className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {budget.category}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono-num">
                        {formatMoney(spent, currency, hideBalances)} de{' '}
                        {formatMoney(budget.limitAmount, currency, hideBalances)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteBudget(budget.id)}
                      aria-label={`Remover orçamento ${budget.category}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-4 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isOver
                          ? 'bg-rose-600'
                          : isNear
                            ? 'bg-amber-500'
                            : 'bg-emerald-600'
                      }`}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        isOver
                          ? 'text-rose-700 dark:text-rose-400'
                          : isNear
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {isOver || isNear ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isOver
                          ? 'Limite excedido'
                          : isNear
                            ? 'Perto do limite'
                            : 'Dentro do limite'}
                      </span>
                    </span>

                    <span className="text-slate-500 dark:text-slate-400 font-mono-num">
                      {pct}% utilizado
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recurring Bills */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Contas Recorrentes & Lembretes
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Registe pagamentos fixos com um toque e atualize o saldo automaticamente.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBillModal(true)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C26] text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Conta Fixa</span>
          </button>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {recurringBills.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Nenhuma conta recorrente configurada.
            </p>
          ) : (
            recurringBills.map((bill) => {
              const isPaid = bill.lastPaidMonth === currentMonth;
              return (
                <div
                  key={bill.id}
                  className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {bill.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {bill.category}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      Vence dia {bill.dueDay}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {walletMap.get(bill.walletId) || 'Carteira'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold font-mono-num text-slate-900 dark:text-white">
                      {formatMoney(bill.amount, currency, hideBalances)}
                    </span>

                    {isPaid ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 px-3 py-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Pago este mês
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onPayRecurringBill(bill.id)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-slate-900 dark:bg-orange-600 hover:opacity-90 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Pagar Agora
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDeleteRecurringBill(bill.id)}
                      aria-label={`Remover ${bill.title}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Budget Modal */}
      {showBudgetModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
          onClick={() => setShowBudgetModal(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Definir Limite Mensal
              </h2>
              <button
                type="button"
                onClick={() => setShowBudgetModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveBudget} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Categoria
                </label>
                <select
                  value={budgetCat}
                  onChange={(e) => setBudgetCat(e.target.value as TransactionCategory)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Teto Mensal ({currency})
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  placeholder="5000"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono-num text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer"
              >
                Guardar Orçamento
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Recurring Bill Modal */}
      {showBillModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
          onClick={() => setShowBillModal(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Nova Conta Recorrente
              </h2>
              <button
                type="button"
                onClick={() => setShowBillModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveBill} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Descrição da Conta
                </label>
                <input
                  type="text"
                  required
                  maxLength={50}
                  placeholder="Ex: Renda da Casa, Credelec"
                  value={billTitle}
                  onChange={(e) => setBillTitle(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Valor ({currency})
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={billAmount}
                    onChange={(e) => setBillAmount(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono-num text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Dia do Vencimento
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={billDueDay}
                    onChange={(e) => setBillDueDay(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono-num text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Categoria
                  </label>
                  <select
                    value={billCategory}
                    onChange={(e) => setBillCategory(e.target.value as TransactionCategory)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Carteira
                  </label>
                  <select
                    value={billWalletId}
                    onChange={(e) => setBillWalletId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                  >
                    {wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer"
              >
                Adicionar Conta Fixa
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
