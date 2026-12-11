import React, { useRef, useState } from 'react';
import {
  Download,
  Lock,
  Moon,
  RotateCcw,
  Shield,
  Smartphone,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { CurrencyCode, UserSettings } from '../types/finance';
import { CURRENCY_META } from '../utils/format';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => boolean;
  onResetEmpty: () => void;
  onResetSample: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onResetEmpty,
  onResetSample,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMessage, setImportMessage] = useState<string>('');
  const [confirmClear, setConfirmClear] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result || ''));
      setImportMessage(
        ok ? 'Cópia de segurança restaurada com sucesso.' : 'Ficheiro de backup inválido.'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Definições & Android
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Personalize a sua conta individual, privacidade, cópias de segurança e instalação Android.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile & Security */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Perfil & Preferências
            </h2>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Nome da Conta Pessoal
              </label>
              <input
                type="text"
                maxLength={40}
                value={settings.ownerName}
                onChange={(e) => onUpdateSettings({ ownerName: e.target.value })}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Moeda Principal
              </label>
              <select
                value={settings.currency}
                onChange={(e) => onUpdateSettings({ currency: e.target.value as CurrencyCode })}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              >
                {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCY_META[code].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 flex items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                {settings.darkMode ? (
                  <Moon className="w-5 h-5 text-orange-500" />
                ) : (
                  <Sun className="w-5 h-5 text-orange-600" />
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Modo Escuro
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Conforto visual noturno
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
                className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                  settings.darkMode
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {settings.darkMode ? 'Ativado' : 'Desativado'}
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-orange-600" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Segurança por PIN Local
              </h2>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Exigir PIN ao abrir
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Protege o acesso aos seus saldos neste dispositivo
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ pinEnabled: !settings.pinEnabled })}
                className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer ${
                  settings.pinEnabled
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {settings.pinEnabled ? 'Ativo' : 'Inativo'}
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Código PIN (4 dígitos)
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                pattern="\d{4}"
                value={settings.pinCode}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                  onUpdateSettings({ pinCode: digits });
                }}
                className="w-36 min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-center font-mono-num text-base tracking-widest text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Android APK & Backups */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-5 h-5 text-orange-600" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Android & Compilação APK
              </h2>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Este projeto inclui suporte completo para instalação imediata no Android (PWA offline) e projeto nativo Capacitor (<span className="font-mono text-xs">android/</span>) pronto para compilar o ficheiro <span className="font-mono text-xs">.apk</span>.
            </p>

            <div className="pt-1">
              <PWAInstallButton />
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-white">
                Como gerar o ficheiro app-debug.apk localmente ou via GitHub Actions:
              </p>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
{`npm run build
npx cap sync android
cd android && ./gradlew assembleDebug`}
              </pre>
              <p className="text-slate-500 dark:text-slate-400">
                O ficheiro final será criado em{' '}
                <span className="font-mono">android/app/build/outputs/apk/debug/app-debug.apk</span>. O workflow automático também está configurado em <span className="font-mono">.github/workflows/android-apk.yml</span>.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#151C26] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Shield className="w-5 h-5 text-orange-600" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Dados Locais & Cópias de Segurança
              </h2>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Todos os seus saldos, transações e metas ficam guardados localmente neste dispositivo com privacidade total.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onExportBackup}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Exportar Backup</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Restaurar Backup</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {importMessage && (
              <p className="text-xs font-medium text-orange-700 dark:text-orange-400">
                {importMessage}
              </p>
            )}

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onResetSample}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Repor Dados Exemplo</span>
              </button>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="min-h-[44px] px-4 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Começar do Zero</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetEmpty();
                      setConfirmClear(false);
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirmar Limpeza Total
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[40px] px-3 text-xs text-slate-500 cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
