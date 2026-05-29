'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function PinScreen() {
  const t = useTranslations('workerAuth');
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleDigit(d: string) {
    if (digits.length >= 4) return;
    setDigits((prev) => [...prev, d]);
    setError('');
  }

  function handleClear() {
    setDigits([]);
    setError('');
  }

  async function handleEnter() {
    if (digits.length < 4) return;
    setLoading(true);
    setError('');

    // Unlock AudioContext on user interaction for future chimes
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') await ctx.resume();
        (window as unknown as { _audioCtx: AudioContext })._audioCtx = ctx;
      }
    } catch {
      // ignore audio errors
    }

    try {
      const res = await fetch('/api/worker-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: digits.join('') }),
      });
      const data = await res.json();

      if (data.success) {
        router.refresh();
      } else {
        setError(t('wrong'));
        setDigits([]);
      }
    } catch {
      setError(t('wrong'));
      setDigits([]);
    } finally {
      setLoading(false);
    }
  }

  const display = digits.map(() => '●').join(' ').padEnd(7, ' ·').slice(0, 7);

  const numpadKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xs space-y-8">
        {/* Branding */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-2">{t('title')}</h1>
          <p className="text-gray-400 text-lg">{t('subtitle')}</p>
        </div>

        {/* Display */}
        <div className="bg-gray-800 rounded-2xl px-6 py-4 text-center">
          <p className="text-3xl tracking-[0.4em] text-white font-mono min-h-[2rem]">
            {digits.map(() => '●').join(' ') || ' '}
          </p>
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        </div>

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-3">
          {numpadKeys.map((k) => (
            <button
              key={k}
              onClick={() => handleDigit(k)}
              disabled={loading || digits.length >= 4}
              className="h-16 rounded-2xl bg-gray-700 text-white text-2xl font-semibold
                hover:bg-gray-600 active:bg-gray-500 disabled:opacity-40 transition-colors
                flex items-center justify-center"
            >
              {k}
            </button>
          ))}

          {/* Bottom row: Clear | 0 | Enter */}
          <button
            onClick={handleClear}
            disabled={loading}
            className="h-16 rounded-2xl bg-gray-700 text-gray-300 text-sm font-medium
              hover:bg-gray-600 active:bg-gray-500 disabled:opacity-40 transition-colors
              flex items-center justify-center"
          >
            ✕
          </button>
          <button
            onClick={() => handleDigit('0')}
            disabled={loading || digits.length >= 4}
            className="h-16 rounded-2xl bg-gray-700 text-white text-2xl font-semibold
              hover:bg-gray-600 active:bg-gray-500 disabled:opacity-40 transition-colors
              flex items-center justify-center"
          >
            0
          </button>
          <button
            onClick={handleEnter}
            disabled={loading || digits.length < 4}
            className="h-16 rounded-2xl bg-teal-600 text-white text-base font-semibold
              hover:bg-teal-500 active:bg-teal-400 disabled:opacity-40 transition-colors
              flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('enter')}
          </button>
        </div>
      </div>
    </div>
  );
}
