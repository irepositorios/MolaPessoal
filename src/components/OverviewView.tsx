import React from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  PiggyBank,
  Plus,
  Smartphone,
  Wallet as WalletIcon,
} from 'lucide-react';
import {
  CurrencyCode,
  RecurringBill,
  SavingsVault,
  Transaction,
  TransactionType,
  Wallet,
} from '../types/finance';
import { formatDateShort, formatMoney, getMonthKey } from '../utils/format';
import { PWAInstallButton } from './PWAInstallButton';

interface OverviewViewProps {
  ownerName: string;
  currency: CurrencyCode;
  hideBalances: boolean;
  wallets: Wallet[];
  transactions: Transaction[];
  vaults: SavingsVault[];
  recurringBills: RecurringBill[];
  onToggleHideBalances: () => void;
  onQuickAction: (type: TransactionType) => void;
  onOpenWalletModal: (wallet?: Wallet) => void;
  onPayBill: (billId: string) => void;
  onNavigateTab: (tab: 'overview' | 'ledger' | 'vaults' | 'budgets' | 'settings') => void;
}

const WALLET_KIND_LABELS: Record<Wallet['kind'], string> = {
  mobile_wallet: 'Carteira Móvel',
  bank: 'Conta Bancária',
  cash: 'Dinheiro',
  savings: 'Reserva',
};

const ACCENT_DOT_BG: Record<Wallet['accent'], string> = {
  orange: 'bg-orange-600 text-white',
  slate: 'bg-slate-800 dark:bg-slate-700 text-white',
  emerald: 'bg-emerald-700 text-white',
  indigo: 'bg-indigo-600 text-white',
};

export const OverviewView: React.FC<OverviewViewProps> = ({
  ownerName,
  currency,
  hideBalances,
  wallets,
  transactions,
  vaults,
  recurringBills,
  onToggleHideBalances,
  onQuickAction,
  onOpenWalletModal,
  onPayBill,
  onNavigateTab,
}) => {
  const currentMonth = getMonthKey();
  const totalWalletBalance = wallets.reduce((sum, w) => sum + w.balance, 0);
  const totalVaultsBalance = vaults.reduce((sum, v) => sum + v.currentAmount, 0);
  const netWorth = totalWalletBalance + totalVaultsBalance;

  const monthlyIncome = transactions
    .filter((t) => t.date.startsWith(currentMonth) && t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);

  const monthlyExpenses = transactions
    .filter((t) => t.date.startsWith(currentMonth) && t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);

  const primaryWallet = wallets.find((w) => w.isPrimary) || wallets[0];
  const recentTransactions = transactions.slice(0, 6);
  const walletMap = new Map(wallets.map((w) => [w.id, w.name]));

  const pendingBills = recurringBills.filter((b) => b.lastPaidMonth !== currentMonth);

  return (
    <div className="space-y-6">
      {/* Hero Wallet Card + Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-slate-900 dark:bg-[#161F2C] text-white p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden border border-slate-800">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-orange-500/20 blur-3xl"
          />

          <div className="relative z-10 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-300 tracking-wide">
                {ownerName} · Património Total Pessoal
              </p>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-bold font-mono-num tracking-tight">
                  {formatMoney(netWorth, currency, hideBalances)}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-300 tabular-nums">
                Disponível em carteiras: {formatMoney(totalWalletBalance, currency, hideBalances)}
                <span className="mx-2 text-slate-500" aria-hidden="true">·</span>
                Em cofres: {formatMoney(totalVaultsBalance, currency, hideBalances)}
              </p>
            </div>

            <button
              type="button"
              onClick={onToggleHideBalances}
              aria-label={hideBalances ? 'Mostrar saldos' : 'Ocultar saldos'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/15 text-white transition-colors cursor-pointer shrink-0"
            >
              {hideBalances ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-slate-400">Entradas do mês</p>
                <p className="text-base font-semibold text-emerald-400 font-mono-num mt-0.5">
                  + {formatMoney(monthlyIncome, currency, hideBalances)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Gastos do mês</p>
                <p className="text-base font-semibold text-orange-400 font-mono-num mt-0.5">
                  - {formatMoney(monthlyExpenses, currency, hideBalances)}
                </p>
              </div>
            </div>

            {primaryWallet && (
              <div className="text-left sm:text-right">
                <p className="text-xs text-slate-400">{primaryWallet.name}</p>
                <p className="text-sm font-semibold text-white font-mono-num mt-0.5">
                  {formatMoney(primaryWallet.balance, currency, hideBalances)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* e-Mola Style Quick Actions Grid */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Ações Rápidas
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Registo instantâneo
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onQuickAction('income')}
              className="min-h-[68px] p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 text-left transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <ArrowDownLeft className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-slate-900 dark:text-white mt-2">
                Registar Entrada
              </span>
            </button>

            <button
              type="button"
              onClick={() => onQuickAction('expense')}
              className="min-h-[68px] p-3.5 rounded-2xl bg-orange-50 dark:bg-orange-950/30 hover:bg-orange-100 dark:hover:bg-orange-950/50 text-left transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center">
                <ArrowUpRight className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-slate-900 dark:text-white mt-2">
                Registar Gasto
              </span>
            </button>

            <button
              type="button"
              onClick={() => onQuickAction('transfer')}
              className="min-h-[68px] p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800/70 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-left transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-800 dark:bg-slate-700 text-white flex items-center justify-center">
                <ArrowLeftRight className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-slate-900 dark:text-white mt-2">
                Transferir Saldo
              </span>
            </button>

            <button
              type="button"
              onClick={() => onQuickAction('vault_deposit')}
              className="min-h-[68px] p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/25 hover:bg-amber-100/80 dark:hover:bg-amber-950/40 text-left transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center">
                <PiggyBank className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-slate-900 dark:text-white mt-2">
                Guardar no Cofre
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Personal Wallets Row */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Minhas Carteiras
          </h2>
          <button
            type="button"
            onClick={() => onOpenWalletModal()}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold text-orange-700 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Carteira</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {wallets.map((wallet) => (
            <button
              key={wallet.id}
              type="button"
              onClick={() => onOpenWalletModal(wallet)}
              className="text-left rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 hover:border-orange-400 dark:hover:border-orange-500/60 p-5 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${ACCENT_DOT_BG[wallet.accent]}`}
                  >
                    <WalletIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {wallet.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {WALLET_KIND_LABELS[wallet.kind]}
                      {wallet.isPrimary ? ' · Principal' : ''}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xl font-bold text-slate-900 dark:text-white font-mono-num">
                {formatMoney(wallet.balance, currency, hideBalances)}
              </p>
              {wallet.note && (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                  {wallet.note}
                </p>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Main Content Split: Recent Ledger + Pending Bills / Android Install Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Movements */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Últimas Movimentações
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('ledger')}
              className="min-h-[44px] px-3 text-sm font-semibold text-orange-700 dark:text-orange-400 hover:underline cursor-pointer"
            >
              Ver extrato
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Ainda sem movimentações registadas.
              </p>
              <button
                type="button"
                onClick={() => onQuickAction('expense')}
                className="mt-3 min-h-[44px] px-4 rounded-xl bg-orange-600 text-white text-sm font-semibold cursor-pointer"
              >
                Registar primeiro movimento
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentTransactions.map((tx) => {
                const isPositive = tx.type === 'income' || tx.type === 'vault_withdraw';
                const isInternal = tx.type === 'transfer';
                const amountText = isInternal
                  ? formatMoney(tx.amount, currency, hideBalances)
                  : `${isPositive ? '+' : '-'} ${formatMoney(tx.amount, currency, hideBalances)}`;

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
                          {walletMap.get(tx.walletId) || 'Carteira'}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          {formatDateShort(tx.date)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-sm font-bold font-mono-num whitespace-nowrap shrink-0 ${
                        isPositive
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : isInternal
                            ? 'text-slate-700 dark:text-slate-300'
                            : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {amountText}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Pending Bills & Android Install */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Contas Pendentes do Mês
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('budgets')}
                className="min-h-[44px] px-2 text-xs font-semibold text-orange-700 dark:text-orange-400 hover:underline cursor-pointer"
              >
                Gerir
              </button>
            </div>

            {pendingBills.length === 0 ? (
              <div className="flex items-center gap-3 py-3 text-sm text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Todas as contas recorrentes deste mês estão pagas.</span>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingBills.map((bill) => (
                  <div
                    key={bill.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {bill.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Dia {bill.dueDay} · {formatMoney(bill.amount, currency, hideBalances)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPayBill(bill.id)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-slate-900 dark:bg-orange-600 hover:opacity-90 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Marcar Pago
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-orange-600/10 text-orange-600 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Usar no Android e Gerar APK
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Instale diretamente no Android como app offline ou compile o projeto nativo Capacitor incluído no repositório.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <PWAInstallButton />
                  <button
                    type="button"
                    onClick={() => onNavigateTab('settings')}
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Ver Guia APK
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
