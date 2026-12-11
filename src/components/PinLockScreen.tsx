import React, { useState } from 'react';
import { Delete, Lock, ShieldCheck } from 'lucide-react';

interface PinLockScreenProps {
  ownerName: string;
  expectedPin: string;
  onUnlock: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  ownerName,
  expectedPin,
  onUnlock,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError(false);

    if (next.length === 4) {
      if (next === expectedPin) {
        onUnlock();
      } else {
        setError(true);
        setTimeout(() => {
          setPin('');
        }, 450);
      }
    }
  };

  const handleBackspace = () => {
    setError(false);
    setPin((p) => p.slice(0, -1));
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6F7F9] dark:bg-[#0C1118] px-6 py-10">
      <div className="w-full max-w-sm bg-white dark:bg-[#151C26] border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-600/10 text-orange-600 flex items-center justify-center mb-4">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          MolaPessoal
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {ownerName} · Introduza o seu PIN de 4 dígitos
        </p>

        <div className="flex items-center justify-center gap-4 my-7" aria-label="Indicador de PIN">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full transition-colors ${
                  error
                    ? 'bg-rose-600'
                    : filled
                      ? 'bg-orange-600'
                      : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mb-4">
            PIN incorreto. Tente novamente.
          </p>
        )}

        <div className="grid grid-cols-3 gap-3 max-w-[260px] mx-auto">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 text-lg font-semibold text-slate-900 dark:text-white transition-all cursor-pointer tabular-nums"
            >
              {digit}
            </button>
          ))}
          <div className="h-14 flex items-center justify-center text-slate-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 text-lg font-semibold text-slate-900 dark:text-white transition-all cursor-pointer tabular-nums"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Apagar dígito"
            className="h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 flex items-center justify-center text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
