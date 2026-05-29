'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { Loader2, QrCode, Eye, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { createBrowserClient } from '@/lib/supabase';
import type { Umbrella } from '@/lib/database.types';

interface Props {
  initialUmbrellas: Umbrella[];
}

export default function UmbrellasPage({ initialUmbrellas }: Props) {
  const t = useTranslations('umbrellas');
  const locale = useLocale();
  const [umbrellas, setUmbrellas] = useState<Umbrella[]>(initialUmbrellas);
  const [numberInput, setNumberInput] = useState('');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');
  const [confirmToggle, setConfirmToggle] = useState<Umbrella | null>(null);
  const [viewQr, setViewQr] = useState<Umbrella | null>(null);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setAddError('');
    const num = parseInt(numberInput);
    if (!num || num <= 0) {
      setAddError(t('invalidNumber'));
      return;
    }
    if (umbrellas.some((u) => u.number === num)) {
      setAddError(t('duplicateNumber', { number: num }));
      return;
    }
    setAdding(true);
    const supabase = createBrowserClient();
    const { data, error } = await supabase
      .from('umbrellas')
      .insert({ number: num })
      .select()
      .single();

    if (error) {
      setAddError(error.message);
    } else if (data) {
      setUmbrellas((prev) => [...prev, data].sort((a, b) => a.number - b.number));
      setNumberInput('');
    }
    setAdding(false);
  }

  async function handleToggleActive(umbrella: Umbrella) {
    const supabase = createBrowserClient();
    const { data } = await supabase
      .from('umbrellas')
      .update({ active: !umbrella.active })
      .eq('id', umbrella.id)
      .select()
      .single();
    if (data) {
      setUmbrellas((prev) => prev.map((u) => u.id === umbrella.id ? data : u));
    }
    setConfirmToggle(null);
  }

  // Shared action buttons used in both desktop and mobile
  function ActionButtons({ u }: { u: Umbrella }) {
    return (
      <>
        <button
          onClick={() => setViewQr(u)}
          className="px-3 py-1.5 bg-white border border-teal-200 text-teal-700 text-xs rounded-lg
            hover:bg-teal-50 flex items-center gap-1 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          View QR
        </button>
        <Link
          href={`/${locale}/owner/umbrellas/${u.id}/print`}
          className="px-3 py-1.5 bg-white border border-gray-200 text-xs rounded-lg
            hover:bg-gray-50 flex items-center gap-1 text-gray-700"
        >
          <QrCode className="w-3.5 h-3.5" />
          {t('printQr')}
        </Link>
        <button
          onClick={() => setConfirmToggle(u)}
          className={`px-3 py-1.5 text-xs rounded-lg border transition-colors
            ${u.active
              ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
              : 'border-green-200 text-green-700 hover:bg-green-50'
            }`}
        >
          {u.active ? t('deactivate') : t('reactivate')}
        </button>
      </>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <Link
          href={`/${locale}/owner/umbrellas/print-all`}
          className="px-4 py-2 bg-white border border-gray-200 text-sm font-medium text-gray-700
            rounded-lg hover:bg-gray-50 flex items-center gap-2"
        >
          <QrCode className="w-4 h-4" />
          {t('printAll')}
        </Link>
      </div>

      {/* Add form */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <form onSubmit={handleAdd} className="flex gap-3 items-end flex-wrap">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('umbrellaNumber')}</label>
            <input
              type="number"
              min="1"
              value={numberInput}
              onChange={(e) => setNumberInput(e.target.value)}
              className="w-32 px-3 py-2 border border-gray-200 rounded-lg text-sm
                focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
          <button
            type="submit"
            disabled={adding}
            className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium
              hover:bg-teal-700 disabled:opacity-60 flex items-center gap-2"
          >
            {adding && <Loader2 className="w-4 h-4 animate-spin" />}
            {adding ? t('adding') : t('addUmbrella')}
          </button>
          {addError && <p className="text-red-500 text-sm w-full">{addError}</p>}
        </form>
      </div>

      {/* Umbrellas table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Number', 'Status', 'Created', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-start text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {umbrellas.map((u) => (
                <tr key={u.id} className={`hover:bg-gray-50 ${!u.active ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3 font-bold text-gray-900 text-lg">#{u.number}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium
                      ${u.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {u.active ? t('active') : t('inactive')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <ActionButtons u={u} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile */}
        <div className="md:hidden divide-y divide-gray-100">
          {umbrellas.map((u) => (
            <div key={u.id} className={`p-4 space-y-2 ${!u.active ? 'opacity-50' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 text-xl">#{u.number}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium
                  ${u.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {u.active ? t('active') : t('inactive')}
                </span>
              </div>
              <div className="flex gap-2 flex-wrap">
                <ActionButtons u={u} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* View QR modal */}
      {viewQr && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setViewQr(null)}
        >
          <div
            className="bg-white rounded-2xl p-8 shadow-2xl flex flex-col items-center gap-5 w-full max-w-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between w-full">
              <p className="font-bold text-gray-900 text-lg">Umbrella #{viewQr.number}</p>
              <button
                onClick={() => setViewQr(null)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <QRCodeSVG
              value={`${appUrl}/menu/${viewQr.id}`}
              size={220}
              level="M"
            />

            <p className="text-xs text-gray-400 font-mono break-all text-center">
              {appUrl}/menu/{viewQr.id}
            </p>

            <Link
              href={`/${locale}/owner/umbrellas/${viewQr.id}/print`}
              className="w-full text-center px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-medium
                hover:bg-teal-700 transition-colors flex items-center justify-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              {t('printQr')}
            </Link>
          </div>
        </div>
      )}

      {/* Confirm toggle dialog */}
      {confirmToggle && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4">
            <p className="text-gray-800 font-medium">
              {confirmToggle.active
                ? t('confirmDeactivate', { number: confirmToggle.number })
                : t('confirmReactivate', { number: confirmToggle.number })}
            </p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setConfirmToggle(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
              <button
                onClick={() => handleToggleActive(confirmToggle)}
                className="px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
