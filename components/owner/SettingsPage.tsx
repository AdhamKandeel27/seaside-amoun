'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Loader2 } from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase';

export default function SettingsPage() {
  const t = useTranslations('settings');
  const [newPin, setNewPin] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPin)) {
      setMessage({ type: 'error', text: t('pinError') });
      return;
    }
    setSaving(true);
    setMessage(null);

    const supabase = createBrowserClient();
    const { error } = await supabase
      .from('app_settings')
      .update({ value: newPin })
      .eq('key', 'worker_pin');

    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: t('pinSaved') });
      setNewPin('');
    }
    setSaving(false);
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <div>
          <h2 className="font-semibold text-gray-800">{t('workerPinSection')}</h2>
          <p className="text-sm text-gray-500 mt-1">{t('workerPinDesc')}</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-600">{t('currentPin')}:</span>
          <span className="font-mono text-xl tracking-widest text-gray-800">••••</span>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('newPin')}</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="0000"
              className="w-32 px-4 py-3 border border-gray-200 rounded-xl text-center text-xl
                tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>

          {message && (
            <p className={`text-sm ${message.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || newPin.length < 4}
            className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium
              hover:bg-teal-700 disabled:opacity-60 flex items-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {t('savePin')}
          </button>
        </form>
      </div>
    </div>
  );
}
