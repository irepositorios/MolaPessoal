import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, PiggyBank, Plus, Trash2, X } from 'lucide-react';
import { CurrencyCode, SavingsVault, TransactionType } from '../types/finance';
import { formatDateShort, formatMoney } from '../utils/format';

interface VaultsViewProps {
  currency: CurrencyCode;
  hideBalances: boolean;
  vaults: SavingsVault[];
  onAddVault: (vault: Omit<SavingsVault, 'id' | 'createdAt'>) => void;
  onDeleteVault: (id: string) => void;
  onVaultAction: (type: TransactionType, vaultId: string) => void;
}

export const VaultsView: React.FC<VaultsViewProps> = ({
  currency,
  hideBalances,
  vaults,
  onAddVault,
  onDeleteVault,
  onVaultAction,
}) => {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [initialAmount, setInitialAmount] = useState('0');
  const [category, setCategory] = useState('Segurança');
  const [deadline, setDeadline] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const totalSaved = vaults.reduce((s, v) => s + v.currentAmount, 0);
  const totalTarget = vaults.reduce((s, v) => s + v.targetAmount, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(targetAmount);
    if (!name.trim() || !target || target <= 0) return;
    onAddVault({
      name: name.trim(),
      targetAmount: target,
      currentAmount: Math.max(0, Number(initialAmount) || 0),
      category: category.trim() || 'Poupança',
      deadline: deadline || undefined,
    });
    setName('');
    setTargetAmount('');
    setInitialAmount('0');
    setDeadline('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Cofres & Metas Pessoais
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Separe reservas individuais para objetivos específicos sem misturar com o saldo diário.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Cofre</span>
        </button>
      </div>

      {/* Summary Banner */}
      <div className="rounded-2xl bg-slate-900 dark:bg-[#161F2C] text-white p-6 flex flex-wrap items-center justify-between gap-6 border border-slate-800">
        <div>
          <p className="text-xs text-slate-300">Total acumulado em cofres</p>
          <p className="mt-1 text-3xl font-bold font-mono-num">
            {formatMoney(totalSaved, currency, hideBalances)}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-slate-300">Objetivo combinado</p>
          <p className="mt-1 text-lg font-semibold font-mono-num text-orange-400">
            {formatMoney(totalTarget, currency, hideBalances)}
          </p>
        </div>
      </div>

      {vaults.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-10 text-center">
          <PiggyBank className="w-10 h-10 text-orange-600 mx-auto mb-3" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Nenhum cofre criado ainda
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Crie um cofre para o seu fundo de emergência, viagem ou compra planeada e transfira valores quando desejar.
          </p>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="mt-4 min-h-[44px] px-5 rounded-xl bg-orange-600 text-white text-sm font-semibold cursor-pointer"
          >
            Criar Primeiro Cofre
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {vaults.map((vault) => {
            const pct = Math.min(
              100,
              vault.targetAmount > 0
                ? Math.round((vault.currentAmount / vault.targetAmount) * 100)
                : 0
            );
            const completed = vault.currentAmount >= vault.targetAmount;

            return (
              <div
                key={vault.id}
                className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                        {vault.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {vault.category}
                        {vault.deadline ? ` · Meta: ${formatDateShort(vault.deadline)}` : ''}
                      </p>
                    </div>

                    {confirmDeleteId === vault.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteVault(vault.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[36px] px-2.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Remover
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[36px] px-2 text-xs text-slate-500 cursor-pointer"
                        >
                          Não
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(vault.id)}
                        aria-label={`Remover cofre ${vault.name}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="mt-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-2xl font-bold text-slate-900 dark:text-white font-mono-num">
                        {formatMoney(vault.currentAmount, currency, hideBalances)}
                      </span>
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
                        {pct}% {completed ? '· Concluído' : ''}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono-num">
                      Objetivo: {formatMoney(vault.targetAmount, currency, hideBalances)}
                    </p>

                    <div className="mt-3 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          completed ? 'bg-emerald-600' : 'bg-orange-600'
                        }`}
                        style={{ width: `${Math.max(3, pct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onVaultAction('vault_deposit', vault.id)}
                    className="min-h-[44px] px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowDownLeft className="w-4 h-4" />
                    <span>Guardar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onVaultAction('vault_withdraw', vault.id)}
                    disabled={vault.currentAmount <= 0}
                    className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    <span>Resgatar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
          onClick={() => setShowCreate(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Criar Novo Cofre
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                aria-label="Fechar"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Nome do Objetivo
                </label>
                <input
                  type="text"
                  required
                  maxLength={45}
                  placeholder="Ex: Fundo de Emergência"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Valor Meta ({currency})
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    placeholder="25000"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono-num text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Saldo Inicial ({currency})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={initialAmount}
                    onChange={(e) => setInitialAmount(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono-num text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Categoria
                  </label>
                  <input
                    type="text"
                    maxLength={25}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Prazo (opcional)
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer"
              >
                Criar Cofre
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
