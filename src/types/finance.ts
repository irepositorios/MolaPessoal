export type CurrencyCode = 'MZN' | 'AOA' | 'BRL' | 'EUR' | 'USD';

export type WalletKind = 'mobile_wallet' | 'cash' | 'bank' | 'savings';

export type WalletAccent = 'orange' | 'slate' | 'emerald' | 'indigo';

export interface Wallet {
  id: string;
  name: string;
  kind: WalletKind;
  balance: number;
  accent: WalletAccent;
  isPrimary?: boolean;
  note?: string;
}

export type TransactionType = 'income' | 'expense' | 'transfer' | 'vault_deposit' | 'vault_withdraw';

export type TransactionCategory =
  | 'Salário'
  | 'Freelance'
  | 'Outros Ganhos'
  | 'Alimentação'
  | 'Transporte'
  | 'Casa & Energia'
  | 'Água & Internet'
  | 'Saúde'
  | 'Educação'
  | 'Lazer'
  | 'Compras'
  | 'Transferência'
  | 'Cofre';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  title: string;
  walletId: string;
  toWalletId?: string;
  vaultId?: string;
  date: string; // YYYY-MM-DD
  note?: string;
  createdAt: string;
}

export interface SavingsVault {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  category: string;
  createdAt: string;
}

export interface MonthlyBudget {
  id: string;
  category: TransactionCategory;
  limitAmount: number;
}

export interface RecurringBill {
  id: string;
  title: string;
  amount: number;
  category: TransactionCategory;
  walletId: string;
  dueDay: number;
  lastPaidMonth?: string; // YYYY-MM
}

export interface UserSettings {
  ownerName: string;
  currency: CurrencyCode;
  hideBalances: boolean;
  darkMode: boolean;
  pinEnabled: boolean;
  pinCode: string;
  monthlyIncomeTarget: number;
}

export interface FinanceState {
  wallets: Wallet[];
  transactions: Transaction[];
  vaults: SavingsVault[];
  budgets: MonthlyBudget[];
  recurringBills: RecurringBill[];
  settings: UserSettings;
}
