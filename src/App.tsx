import { useState } from 'react';
import {
  FileText,
  Home,
  Lock,
  PiggyBank,
  Plus,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import { BudgetsView } from './components/BudgetsView';
import { LedgerView } from './components/LedgerView';
import { OperationModal } from './components/OperationModal';
import { OverviewView } from './components/OverviewView';
import { OfflineIndicator } from './components/PWAInstallButton';
import { PinLockScreen } from './components/PinLockScreen';
import { SettingsView } from './components/SettingsView';
import { VaultsView } from './components/VaultsView';
import { WalletModal } from './components/WalletModal';
import { useFinanceStore } from './store/useFinanceStore';
import { TransactionType, Wallet } from './types/finance';

type NavTab = 'overview' | 'ledger' | 'vaults' | 'budgets' | 'settings';

export default function App() {
  const {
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
  } = useFinanceStore();

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => !state.settings.pinEnabled);

  const [operationModal, setOperationModal] = useState<{
    open: boolean;
    type: TransactionType;
    vaultId?: string;
  }>({ open: false, type: 'expense' });

  const [walletModal, setWalletModal] = useState<{
    open: boolean;
    wallet?: Wallet | null;
  }>({ open: false, wallet: null });

  if (state.settings.pinEnabled && !isUnlocked) {
    return (
      <PinLockScreen
        ownerName={state.settings.ownerName}
        expectedPin={state.settings.pinCode}
        onUnlock={() => setIsUnlocked(true)}
      />
    );
  }

  const openOperation = (type: TransactionType = 'expense', vaultId?: string) => {
    setOperationModal({ open: true, type, vaultId });
  };

  const navItems: { id: NavTab; desktopLabel: string; mobileLabel: string; icon: typeof Home }[] = [
    { id: 'overview', desktopLabel: 'Resumo', mobileLabel: 'Início', icon: Home },
    { id: 'ledger', desktopLabel: 'Extrato', mobileLabel: 'Extrato', icon: FileText },
    { id: 'vaults', desktopLabel: 'Cofres', mobileLabel: 'Cofres', icon: PiggyBank },
    { id: 'budgets', desktopLabel: 'Orçamentos', mobileLabel: 'Limites', icon: SlidersHorizontal },
    { id: 'settings', desktopLabel: 'Definições', mobileLabel: 'Mais', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#0C1118] text-slate-900 dark:text-slate-100">
      {/* Desktop Top Bar (3-zone contract) */}
      <header className="hidden md:block sticky top-0 z-30 bg-white/90 dark:bg-[#151C26]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="text-xl font-extrabold font-display tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            MolaPessoal
          </button>

          {/* Zone 2: 5 clean single-line text navigation links */}
          <nav className="flex items-center gap-7" aria-label="Navegação principal">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-2 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-orange-600 text-orange-600 dark:text-orange-400'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.desktopLabel}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => openOperation('expense')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Operação</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Top Bar (48px) */}
      <header className="md:hidden sticky top-0 z-30 h-12 pt-safe bg-white/90 dark:bg-[#151C26]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 flex items-center justify-between">
        <span className="text-base font-extrabold font-display tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
          MolaPessoal
        </span>

        <div className="flex items-center gap-1">
          {state.settings.pinEnabled && (
            <button
              type="button"
              onClick={() => setIsUnlocked(false)}
              aria-label="Bloquear aplicação"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => openOperation('expense')}
            className="min-h-[36px] px-3 rounded-xl bg-orange-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Registar</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-12">
        {activeTab === 'overview' && (
          <OverviewView
            ownerName={state.settings.ownerName}
            currency={state.settings.currency}
            hideBalances={state.settings.hideBalances}
            wallets={state.wallets}
            transactions={state.transactions}
            vaults={state.vaults}
            recurringBills={state.recurringBills}
            onToggleHideBalances={() =>
              updateSettings({ hideBalances: !state.settings.hideBalances })
            }
            onQuickAction={(type) => openOperation(type)}
            onOpenWalletModal={(wallet) => setWalletModal({ open: true, wallet: wallet || null })}
            onPayBill={payRecurringBill}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'ledger' && (
          <LedgerView
            currency={state.settings.currency}
            hideBalances={state.settings.hideBalances}
            wallets={state.wallets}
            transactions={state.transactions}
            onDeleteTransaction={deleteTransaction}
            onNewOperation={(type) => openOperation(type)}
          />
        )}

        {activeTab === 'vaults' && (
          <VaultsView
            currency={state.settings.currency}
            hideBalances={state.settings.hideBalances}
            vaults={state.vaults}
            onAddVault={addVault}
            onDeleteVault={deleteVault}
            onVaultAction={(type, vaultId) => openOperation(type, vaultId)}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetsView
            currency={state.settings.currency}
            hideBalances={state.settings.hideBalances}
            budgets={state.budgets}
            recurringBills={state.recurringBills}
            transactions={state.transactions}
            wallets={state.wallets}
            onUpsertBudget={upsertBudget}
            onDeleteBudget={deleteBudget}
            onAddRecurringBill={addRecurringBill}
            onPayRecurringBill={payRecurringBill}
            onDeleteRecurringBill={deleteRecurringBill}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={state.settings}
            onUpdateSettings={updateSettings}
            onExportBackup={exportBackupJSON}
            onImportBackup={importBackupJSON}
            onResetEmpty={resetToEmpty}
            onResetSample={resetToSample}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (60px) */}
      <nav
        aria-label="Navegação inferior"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#151C26]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-[60px]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  active
                    ? 'text-orange-600 dark:text-orange-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-[11px] font-medium tracking-tight mt-1">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />

      <OperationModal
        isOpen={operationModal.open}
        initialType={operationModal.type}
        initialVaultId={operationModal.vaultId}
        wallets={state.wallets}
        vaults={state.vaults}
        currency={state.settings.currency}
        onClose={() => setOperationModal({ open: false, type: 'expense' })}
        onSubmit={addTransaction}
      />

      <WalletModal
        isOpen={walletModal.open}
        editingWallet={walletModal.wallet}
        currency={state.settings.currency}
        onClose={() => setWalletModal({ open: false, wallet: null })}
        onSave={(data, existingId) => {
          if (existingId) updateWallet(existingId, data);
          else addWallet(data);
        }}
        onDelete={deleteWallet}
        canDelete={state.wallets.length > 1}
      />
    </div>
  );
}
