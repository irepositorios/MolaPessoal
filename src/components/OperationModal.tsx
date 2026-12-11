import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CurrencyCode,
  SavingsVault,
  TransactionCategory,
  TransactionType,
  Wallet,
} from '../types/finance';
import { formatMoney, getTodayISO } from '../utils/format';

interface OperationModalProps {
  isOpen: boolean;
  initialType?: TransactionType;
  initialVaultId?: string;
  wallets: Wallet[];
  vaults: SavingsVault[];
  currency: CurrencyCode;
  onClose: () => void;
  onSubmit: (payload: {
    type: TransactionType;
    amount: number;
    category: TransactionCategory;
    title: string;
    walletId: string;
    toWalletId?: string;
    vaultId?: string;
    date: string;
    note?: string;
  }) => void;
}

const INCOME_CATEGORIES: TransactionCategory[] = ['Salário', 'Freelance', 'Outros Ganhos'];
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

const QUICK_AMOUNTS = [250, 500, 1000, 2500, 5000];

export const OperationModal: React.FC<OperationModalProps> = ({
  isOpen,
  initialType = 'expense',
  initialVaultId,
  wallets,
  vaults,
  currency,
  onClose,
  onSubmit,
}) => {
  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('Alimentação');
  const [walletId, setWalletId] = useState(wallets[0]?.id || '');
  const [toWalletId, setToWalletId] = useState(wallets[1]?.id || wallets[0]?.id || '');
  const [vaultId, setVaultId] = useState(initialVaultId || vaults[0]?.id || '');
  const [date, setDate] = useState(getTodayISO());
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setType(initialType);
    setAmount('');
    setTitle('');
    setNote('');
    setError('');
    setDate(getTodayISO());
    const primary = wallets.find((w) => w.isPrimary) || wallets[0];
    const secondary = wallets.find((w) => w.id !== primary?.id) || primary;
    setWalletId(primary?.id || '');
    setToWalletId(secondary?.id || '');
    setVaultId(initialVaultId || vaults[0]?.id || '');

    if (initialType === 'income') setCategory('Salário');
    else if (initialType === 'expense') setCategory('Alimentação');
    else if (initialType === 'transfer') setCategory('Transferência');
    else setCategory('Cofre');
  }, [isOpen, initialType, initialVaultId, wallets, vaults]);

  if (!isOpen) return null;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    setError('');
    if (nextType === 'income') setCategory('Salário');
    else if (nextType === 'expense') setCategory('Alimentação');
    else if (nextType === 'transfer') setCategory('Transferência');
    else setCategory('Cofre');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount.replace(',', '.'));
    if (!numericAmount || numericAmount <= 0) {
      setError('Introduza um valor válido maior que zero.');
      return;
    }
    if (!walletId) {
      setError('Selecione uma carteira.');
      return;
    }
    if (type === 'transfer') {
      if (!toWalletId || toWalletId === walletId) {
        setError('Escolha uma carteira de destino diferente da origem.');
        return;
      }
    }
    if ((type === 'vault_deposit' || type === 'vault_withdraw') && !vaultId) {
      setError('Crie ou selecione um cofre primeiro.');
      return;
    }

    const selectedVault = vaults.find((v) => v.id === vaultId);
    const defaultTitle =
      type === 'transfer'
        ? 'Transferência entre carteiras'
        : type === 'vault_deposit'
          ? `Depósito: ${selectedVault?.name || 'Cofre'}`
          : type === 'vault_withdraw'
            ? `Resgate: ${selectedVault?.name || 'Cofre'}`
            : category;

    onSubmit({
      type,
      amount: numericAmount,
      category,
      title: title.trim() || defaultTitle,
      walletId,
      toWalletId: type === 'transfer' ? toWalletId : undefined,
      vaultId: type === 'vault_deposit' || type === 'vault_withdraw' ? vaultId : undefined,
      date,
      note: note.trim() || undefined,
    });
    onClose();
  };

  const tabItems: { id: TransactionType; label: string }[] = [
    { id: 'expense', label: 'Gasto' },
    { id: 'income', label: 'Entrada' },
    { id: 'transfer', label: 'Transferir' },
    { id: 'vault_deposit', label: 'Guardar' },
  ];

  if (initialType === 'vault_withdraw') {
    tabItems.push({ id: 'vault_withdraw', label: 'Resgatar' });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Nova Operação
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl mb-5">
          {tabItems.slice(0, 4).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTypeSwitch(item.id)}
              className={`min-h-[40px] px-2 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer ${
                type === item.id
                  ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {initialType === 'vault_withdraw' && (
          <div className="mb-4 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-xl px-3.5 py-2.5">
            <span>Modo selecionado: Resgate de Cofre para carteira</span>
            <button
              type="button"
              onClick={() => handleTypeSwitch('vault_withdraw')}
              className="font-semibold text-orange-600 dark:text-orange-400 cursor-pointer"
            >
              Ativo
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Valor ({currency})
            </label>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-13 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-2xl font-bold text-slate-900 dark:text-white font-mono-num focus:outline-none focus:ring-2 focus:ring-orange-500"
              autoFocus
            />
            <div className="flex flex-wrap gap-2 mt-2.5">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(String(val))}
                  className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-orange-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors cursor-pointer tabular-nums"
                >
                  {formatMoney(val, currency).replace(',00', '')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                {type === 'transfer'
                  ? 'Carteira de Origem'
                  : type === 'vault_withdraw'
                    ? 'Carteira de Destino'
                    : 'Carteira'}
              </label>
              <select
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({formatMoney(w.balance, currency)})
                  </option>
                ))}
              </select>
            </div>

            {type === 'transfer' ? (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Carteira de Destino
                </label>
                <select
                  value={toWalletId}
                  onChange={(e) => setToWalletId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : type === 'vault_deposit' || type === 'vault_withdraw' ? (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Cofre Pessoal
                </label>
                <select
                  value={vaultId}
                  onChange={(e) => setVaultId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {vaults.length === 0 ? (
                    <option value="">Sem cofres disponíveis</option>
                  ) : (
                    vaults.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({formatMoney(v.currentAmount, currency)})
                      </option>
                    ))
                  )}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Categoria
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {(type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Descrição
              </label>
              <input
                type="text"
                maxLength={80}
                placeholder={
                  type === 'income'
                    ? 'Ex: Pagamento freelance'
                    : type === 'expense'
                      ? 'Ex: Compra Credelec'
                      : 'Ex: Reserva semanal'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Data
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Nota pessoal (opcional)
            </label>
            <input
              type="text"
              maxLength={120}
              placeholder="Detalhes adicionais para seu controlo..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-[2] min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Confirmar Operação
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
