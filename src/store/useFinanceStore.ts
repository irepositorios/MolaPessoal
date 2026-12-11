import { useCallback, useEffect, useState } from 'react';
import {
  FinanceState,
  MonthlyBudget,
  RecurringBill,
  SavingsVault,
  Transaction,
  TransactionCategory,
  TransactionType,
  UserSettings,
  Wallet,
} from '../types/finance';
import { getMonthKey, getTodayISO } from '../utils/format';

const STORAGE_KEY = 'molapessoal_state_v1';

function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function shiftDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createSampleState(): FinanceState {
  const currentMonth = getMonthKey();
  return {
    wallets: [
      {
        id: 'w_emola',
        name: 'Carteira Principal',
        kind: 'mobile_wallet',
        balance: 18450.0,
        accent: 'orange',
        isPrimary: true,
        note: 'Dia-a-dia e gastos correntes',
      },
      {
        id: 'w_bank',
        name: 'Conta Bancária',
        kind: 'bank',
        balance: 42300.0,
        accent: 'slate',
        isPrimary: false,
        note: 'Recebimento de salário',
      },
      {
        id: 'w_cash',
        name: 'Dinheiro em Mão',
        kind: 'cash',
        balance: 3250.0,
        accent: 'emerald',
        isPrimary: false,
        note: 'Transporte e pequenas compras',
      },
    ],
    transactions: [
      {
        id: 'tx_1',
        type: 'income',
        amount: 38500,
        category: 'Salário',
        title: 'Salário Mensal',
        walletId: 'w_bank',
        date: shiftDate(-10),
        note: 'Remuneração mensal líquida',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'tx_2',
        type: 'transfer',
        amount: 15000,
        category: 'Transferência',
        title: 'Reforço Carteira Principal',
        walletId: 'w_bank',
        toWalletId: 'w_emola',
        date: shiftDate(-9),
        note: 'Alocação para despesas da semana',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'tx_3',
        type: 'expense',
        amount: 2200,
        category: 'Casa & Energia',
        title: 'Compra Credelec',
        walletId: 'w_emola',
        date: shiftDate(-7),
        note: 'Energia elétrica residencial',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'tx_4',
        type: 'expense',
        amount: 4380,
        category: 'Alimentação',
        title: 'Supermercado & Mercearia',
        walletId: 'w_emola',
        date: shiftDate(-5),
        note: 'Compras essenciais da semana',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'tx_5',
        type: 'vault_deposit',
        amount: 6000,
        category: 'Cofre',
        title: 'Depósito: Fundo de Emergência',
        walletId: 'w_bank',
        vaultId: 'v_emerg',
        date: shiftDate(-4),
        note: 'Meta mensal de reserva',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'tx_6',
        type: 'expense',
        amount: 650,
        category: 'Água & Internet',
        title: 'Pacote Dados Móveis',
        walletId: 'w_emola',
        date: shiftDate(-2),
        note: 'Recarga mensal internet',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'tx_7',
        type: 'expense',
        amount: 420,
        category: 'Transporte',
        title: 'Transporte & Chapa',
        walletId: 'w_cash',
        date: shiftDate(-1),
        createdAt: new Date().toISOString(),
      },
      {
        id: 'tx_8',
        type: 'income',
        amount: 4500,
        category: 'Freelance',
        title: 'Serviço de Consultoria',
        walletId: 'w_emola',
        date: getTodayISO(),
        note: 'Trabalho extra concluído',
        createdAt: new Date().toISOString(),
      },
    ],
    vaults: [
      {
        id: 'v_emerg',
        name: 'Fundo de Emergência',
        targetAmount: 100000,
        currentAmount: 36000,
        deadline: '2027-06-30',
        category: 'Segurança',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'v_phone',
        name: 'Novo Smartphone',
        targetAmount: 28000,
        currentAmount: 14500,
        deadline: '2027-03-15',
        category: 'Equipamento',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'v_course',
        name: 'Formação Técnica',
        targetAmount: 18000,
        currentAmount: 9000,
        deadline: '2027-04-01',
        category: 'Educação',
        createdAt: new Date().toISOString(),
      },
    ],
    budgets: [
      { id: 'b_food', category: 'Alimentação', limitAmount: 10000 },
      { id: 'b_energy', category: 'Casa & Energia', limitAmount: 5500 },
      { id: 'b_net', category: 'Água & Internet', limitAmount: 2500 },
      { id: 'b_trans', category: 'Transporte', limitAmount: 3500 },
    ],
    recurringBills: [
      {
        id: 'r_credelec',
        title: 'Energia Credelec',
        amount: 2200,
        category: 'Casa & Energia',
        walletId: 'w_emola',
        dueDay: 5,
        lastPaidMonth: currentMonth,
      },
      {
        id: 'r_net',
        title: 'Internet Residencial',
        amount: 1650,
        category: 'Água & Internet',
        walletId: 'w_emola',
        dueDay: 15,
      },
      {
        id: 'r_water',
        title: 'Água Mensal',
        amount: 850,
        category: 'Água & Internet',
        walletId: 'w_emola',
        dueDay: 20,
      },
    ],
    settings: {
      ownerName: 'Minha Conta',
      currency: 'MZN',
      hideBalances: false,
      darkMode: false,
      pinEnabled: false,
      pinCode: '1234',
      monthlyIncomeTarget: 45000,
    },
  };
}

export function createEmptyState(): FinanceState {
  return {
    wallets: [
      {
        id: uid('w'),
        name: 'Carteira Principal',
        kind: 'mobile_wallet',
        balance: 0,
        accent: 'orange',
        isPrimary: true,
        note: 'Saldo inicial pessoal',
      },
    ],
    transactions: [],
    vaults: [],
    budgets: [],
    recurringBills: [],
    settings: {
      ownerName: 'Minha Conta',
      currency: 'MZN',
      hideBalances: false,
      darkMode: false,
      pinEnabled: false,
      pinCode: '1234',
      monthlyIncomeTarget: 30000,
    },
  };
}

function loadState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSampleState();
    const parsed = JSON.parse(raw) as FinanceState;
    if (!parsed || !Array.isArray(parsed.wallets)) return createSampleState();
    return parsed;
  } catch {
    return createSampleState();
  }
}

export function useFinanceStore() {
  const [state, setState] = useState<FinanceState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.darkMode]);

  const addTransaction = useCallback(
    (input: {
      type: TransactionType;
      amount: number;
      category: TransactionCategory;
      title: string;
      walletId: string;
      toWalletId?: string;
      vaultId?: string;
      date: string;
      note?: string;
    }) => {
      const amount = Math.max(0, Number(input.amount) || 0);
      if (amount <= 0) return;

      const tx: Transaction = {
        id: uid('tx'),
        ...input,
        amount,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        const wallets = prev.wallets.map((w) => {
          if (input.type === 'income' && w.id === input.walletId) {
            return { ...w, balance: w.balance + amount };
          }
          if (input.type === 'expense' && w.id === input.walletId) {
            return { ...w, balance: w.balance - amount };
          }
          if (input.type === 'transfer') {
            if (w.id === input.walletId) return { ...w, balance: w.balance - amount };
            if (w.id === input.toWalletId) return { ...w, balance: w.balance + amount };
          }
          if (input.type === 'vault_deposit' && w.id === input.walletId) {
            return { ...w, balance: w.balance - amount };
          }
          if (input.type === 'vault_withdraw' && w.id === input.walletId) {
            return { ...w, balance: w.balance + amount };
          }
          return w;
        });

        const vaults = prev.vaults.map((v) => {
          if (input.type === 'vault_deposit' && v.id === input.vaultId) {
            return { ...v, currentAmount: v.currentAmount + amount };
          }
          if (input.type === 'vault_withdraw' && v.id === input.vaultId) {
            return { ...v, currentAmount: Math.max(0, v.currentAmount - amount) };
          }
          return v;
        });

        return {
          ...prev,
          wallets,
          vaults,
          transactions: [tx, ...prev.transactions],
        };
      });
    },
    []
  );

  const deleteTransaction = useCallback((txId: string) => {
    setState((prev) => {
      const target = prev.transactions.find((t) => t.id === txId);
      if (!target) return prev;

      const wallets = prev.wallets.map((w) => {
        if (target.type === 'income' && w.id === target.walletId) {
          return { ...w, balance: w.balance - target.amount };
        }
        if (target.type === 'expense' && w.id === target.walletId) {
          return { ...w, balance: w.balance + target.amount };
        }
        if (target.type === 'transfer') {
          if (w.id === target.walletId) return { ...w, balance: w.balance + target.amount };
          if (w.id === target.toWalletId) return { ...w, balance: w.balance - target.amount };
        }
        if (target.type === 'vault_deposit' && w.id === target.walletId) {
          return { ...w, balance: w.balance + target.amount };
        }
        if (target.type === 'vault_withdraw' && w.id === target.walletId) {
          return { ...w, balance: w.balance - target.amount };
        }
        return w;
      });

      const vaults = prev.vaults.map((v) => {
        if (target.type === 'vault_deposit' && v.id === target.vaultId) {
          return { ...v, currentAmount: Math.max(0, v.currentAmount - target.amount) };
        }
        if (target.type === 'vault_withdraw' && v.id === target.vaultId) {
          return { ...v, currentAmount: v.currentAmount + target.amount };
        }
        return v;
      });

      return {
        ...prev,
        wallets,
        vaults,
        transactions: prev.transactions.filter((t) => t.id !== txId),
      };
    });
  }, []);

  const addWallet = useCallback((wallet: Omit<Wallet, 'id'>) => {
    const newWallet: Wallet = { ...wallet, id: uid('w') };
    setState((prev) => ({
      ...prev,
      wallets: wallet.isPrimary
        ? [...prev.wallets.map((w) => ({ ...w, isPrimary: false })), newWallet]
        : [...prev.wallets, newWallet],
    }));
  }, []);

  const updateWallet = useCallback((id: string, patch: Partial<Wallet>) => {
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) => {
        if (w.id === id) return { ...w, ...patch };
        if (patch.isPrimary) return { ...w, isPrimary: false };
        return w;
      }),
    }));
  }, []);

  const deleteWallet = useCallback((id: string) => {
    setState((prev) => {
      if (prev.wallets.length <= 1) return prev;
      const remaining = prev.wallets.filter((w) => w.id !== id);
      if (!remaining.some((w) => w.isPrimary) && remaining[0]) {
        remaining[0] = { ...remaining[0], isPrimary: true };
      }
      return { ...prev, wallets: remaining };
    });
  }, []);

  const addVault = useCallback(
    (vault: Omit<SavingsVault, 'id' | 'createdAt'>) => {
      const newVault: SavingsVault = {
        ...vault,
        id: uid('v'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, vaults: [newVault, ...prev.vaults] }));
    },
    []
  );

  const deleteVault = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      vaults: prev.vaults.filter((v) => v.id !== id),
    }));
  }, []);

  const upsertBudget = useCallback((category: TransactionCategory, limitAmount: number) => {
    const cleanLimit = Math.max(1, Number(limitAmount) || 0);
    setState((prev) => {
      const existing = prev.budgets.find((b) => b.category === category);
      if (existing) {
        return {
          ...prev,
          budgets: prev.budgets.map((b) =>
            b.id === existing.id ? { ...b, limitAmount: cleanLimit } : b
          ),
        };
      }
      const next: MonthlyBudget = { id: uid('b'), category, limitAmount: cleanLimit };
      return { ...prev, budgets: [...prev.budgets, next] };
    });
  }, []);

  const deleteBudget = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      budgets: prev.budgets.filter((b) => b.id !== id),
    }));
  }, []);

  const addRecurringBill = useCallback((bill: Omit<RecurringBill, 'id'>) => {
    const next: RecurringBill = { ...bill, id: uid('r') };
    setState((prev) => ({ ...prev, recurringBills: [...prev.recurringBills, next] }));
  }, []);

  const payRecurringBill = useCallback((billId: string) => {
    const month = getMonthKey();
    const today = getTodayISO();
    setState((prev) => {
      const bill = prev.recurringBills.find((b) => b.id === billId);
      if (!bill) return prev;
      const tx: Transaction = {
        id: uid('tx'),
        type: 'expense',
        amount: bill.amount,
        category: bill.category,
        title: bill.title,
        walletId: bill.walletId,
        date: today,
        note: 'Pagamento de conta recorrente',
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        wallets: prev.wallets.map((w) =>
          w.id === bill.walletId ? { ...w, balance: w.balance - bill.amount } : w
        ),
        transactions: [tx, ...prev.transactions],
        recurringBills: prev.recurringBills.map((b) =>
          b.id === billId ? { ...b, lastPaidMonth: month } : b
        ),
      };
    });
  }, []);

  const deleteRecurringBill = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      recurringBills: prev.recurringBills.filter((b) => b.id !== id),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetToEmpty = useCallback(() => {
    setState(createEmptyState());
  }, []);

  const resetToSample = useCallback(() => {
    setState(createSampleState());
  }, []);

  const exportBackupJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `molapessoal-backup-${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [state]);

  const importBackupJSON = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as FinanceState;
      if (!parsed || !Array.isArray(parsed.wallets) || !Array.isArray(parsed.transactions)) {
        return false;
      }
      setState(parsed);
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    state,
    addTransaction,
    deleteTransaction,
    addWallet,
    updateWallet,
    deleteWallet,
    addVault,
    deleteVault,
    upsertBudget,
    deleteBudget,
    addRecurringBill,
    payRecurringBill,
    deleteRecurringBill,
    updateSettings,
    resetToEmpty,
    resetToSample,
    exportBackupJSON,
    importBackupJSON,
  };
}
