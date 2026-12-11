import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CurrencyCode, Wallet, WalletAccent, WalletKind } from '../types/finance';

interface WalletModalProps {
  isOpen: boolean;
  editingWallet?: Wallet | null;
  currency: CurrencyCode;
  onClose: () => void;
  onSave: (data: Omit<Wallet, 'id'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
  canDelete: boolean;
}

const KIND_OPTIONS: { value: WalletKind; label: string }[] = [
  { value: 'mobile_wallet', label: 'Carteira Móvel (estilo e-Mola)' },
  { value: 'bank', label: 'Conta Bancária' },
  { value: 'cash', label: 'Dinheiro em Mão' },
  { value: 'savings', label: 'Reserva Pessoal' },
];

const ACCENT_OPTIONS: { value: WalletAccent; label: string }[] = [
  { value: 'orange', label: 'Laranja' },
  { value: 'slate', label: 'Grafite' },
  { value: 'emerald', label: 'Esmeralda' },
  { value: 'indigo', label: 'Índigo' },
];

export const WalletModal: React.FC<WalletModalProps> = ({
  isOpen,
  editingWallet,
  currency,
  onClose,
  onSave,
  onDelete,
  canDelete,
}) => {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<WalletKind>('mobile_wallet');
  const [balance, setBalance] = useState('0');
  const [accent, setAccent] = useState<WalletAccent>('orange');
  const [isPrimary, setIsPrimary] = useState(false);
  const [note, setNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setConfirmDelete(false);
    if (editingWallet) {
      setName(editingWallet.name);
      setKind(editingWallet.kind);
      setBalance(String(editingWallet.balance));
      setAccent(editingWallet.accent);
      setIsPrimary(Boolean(editingWallet.isPrimary));
      setNote(editingWallet.note || '');
    } else {
      setName('');
      setKind('mobile_wallet');
      setBalance('0');
      setAccent('orange');
      setIsPrimary(false);
      setNote('');
    }
  }, [isOpen, editingWallet]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(
      {
        name: name.trim(),
        kind,
        balance: Number(balance) || 0,
        accent,
        isPrimary,
        note: note.trim() || undefined,
      },
      editingWallet?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {editingWallet ? 'Editar Carteira' : 'Nova Carteira Pessoal'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Nome da Carteira
            </label>
            <input
              type="text"
              required
              maxLength={40}
              placeholder="Ex: Carteira Pessoal, Banco..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Tipo de Recurso
              </label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as WalletKind)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {KIND_OPTIONS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Saldo Atual ({currency})
              </label>
              <input
                type="number"
                step="0.01"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono-num text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Cor de Identificação
            </label>
            <div className="grid grid-cols-4 gap-2">
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAccent(opt.value)}
                  className={`min-h-[40px] rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    accent === opt.value
                      ? 'border-orange-600 bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Nota (opcional)
            </label>
            <input
              type="text"
              maxLength={60}
              placeholder="Ex: Uso diário e pagamentos"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <label className="flex items-center gap-3 py-1 cursor-pointer">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="w-4 h-4 accent-orange-600 rounded"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              Definir como carteira principal
            </span>
          </label>

          <div className="pt-2 flex flex-col gap-2.5">
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {editingWallet ? 'Guardar Alterações' : 'Criar Carteira'}
            </button>

            {editingWallet && canDelete && onDelete && (
              !confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full min-h-[44px] rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                >
                  Remover Carteira
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Manter
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(editingWallet.id);
                      onClose();
                    }}
                    className="flex-1 min-h-[44px] rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirmar Remoção
                  </button>
                </div>
              )
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
