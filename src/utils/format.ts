import { CurrencyCode, Transaction, Wallet } from '../types/finance';

export const CURRENCY_META: Record<CurrencyCode, { symbol: string; label: string; locale: string }> = {
  MZN: { symbol: 'MT', label: 'Metical Moçambicano (MT)', locale: 'pt-PT' },
  AOA: { symbol: 'Kz', label: 'Kwanza Angolano (Kz)', locale: 'pt-PT' },
  BRL: { symbol: 'R$', label: 'Real Brasileiro (R$)', locale: 'pt-BR' },
  EUR: { symbol: '€', label: 'Euro (€)', locale: 'pt-PT' },
  USD: { symbol: '$', label: 'Dólar Americano ($)', locale: 'en-US' },
};

export function formatMoney(amount: number, currency: CurrencyCode, hidden = false): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.MZN;
  if (hidden) {
    return `•••••• ${meta.symbol}`;
  }
  const formattedNumber = new Intl.NumberFormat(meta.locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  const prefix = amount < 0 ? '-' : '';
  if (currency === 'EUR' || currency === 'MZN' || currency === 'AOA') {
    return `${prefix}${formattedNumber} ${meta.symbol}`;
  }
  return `${prefix}${meta.symbol} ${formattedNumber}`;
}

export function formatCompactMoney(amount: number, currency: CurrencyCode, hidden = false): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.MZN;
  if (hidden) return `•••• ${meta.symbol}`;
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1)}M ${meta.symbol}`;
  }
  if (abs >= 10_000) {
    return `${sign}${(abs / 1_000).toFixed(1)}k ${meta.symbol}`;
  }
  return formatMoney(amount, currency, false);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatDateShort(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' });
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  const dt = new Date(y, m - 1, 1);
  return dt.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' });
}

export function exportTransactionsCSV(
  transactions: Transaction[],
  wallets: Wallet[],
  currency: CurrencyCode
): void {
  const walletMap = new Map(wallets.map((w) => [w.id, w.name]));
  const headers = ['Data', 'Tipo', 'Título', 'Categoria', 'Carteira Origem', 'Carteira Destino', `Valor (${currency})`, 'Nota'];
  const typeLabel: Record<Transaction['type'], string> = {
    income: 'Entrada',
    expense: 'Gasto',
    transfer: 'Transferência',
    vault_deposit: 'Depósito Cofre',
    vault_withdraw: 'Resgate Cofre',
  };
  const rows = transactions.map((tx) => [
    tx.date,
    typeLabel[tx.type],
    `"${tx.title.replace(/"/g, '""')}"`,
    tx.category,
    `"${(walletMap.get(tx.walletId) || 'Carteira').replace(/"/g, '""')}"`,
    tx.toWalletId ? `"${(walletMap.get(tx.toWalletId) || '').replace(/"/g, '""')}"` : '',
    tx.amount.toFixed(2),
    tx.note ? `"${tx.note.replace(/"/g, '""')}"` : '',
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `molapessoal-extrato-${getTodayISO()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
