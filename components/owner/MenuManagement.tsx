'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Loader2, Pencil, Trash2, X, Check } from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase';
import type { MenuItem } from '@/lib/database.types';

interface Props {
  initialItems: MenuItem[];
}

const EMPTY_FORM = { name_en: '', name_ar: '', price: '', has_milk_option: false, available: true };

export default function MenuManagement({ initialItems }: Props) {
  const t = useTranslations('menuMgmt');
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  function openEdit(item: MenuItem) {
    setEditId(item.id);
    setForm({
      name_en: item.name_en,
      name_ar: item.name_ar,
      price: String(item.price),
      has_milk_option: item.has_milk_option,
      available: item.available,
    });
  }

  function cancelEdit() {
    setEditId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name_en.trim() || !form.name_ar.trim() || !form.price) return;
    setSaving(true);

    const supabase = createBrowserClient();
    const payload = {
      name_en: form.name_en.trim(),
      name_ar: form.name_ar.trim(),
      price: parseFloat(form.price),
      has_milk_option: form.has_milk_option,
      available: form.available,
    };

    if (editId) {
      const { data } = await supabase.from('menu_items').update(payload).eq('id', editId).select().single();
      if (data) setItems((prev) => prev.map((i) => i.id === editId ? data : i));
      setEditId(null);
    } else {
      const { data } = await supabase.from('menu_items').insert(payload).select().single();
      if (data) setItems((prev) => [...prev, data]);
    }

    setForm(EMPTY_FORM);
    setSaving(false);
  }

  async function handleDelete(id: string) {
    const supabase = createBrowserClient();
    await supabase.from('menu_items').delete().eq('id', id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    setDeleteConfirm(null);
  }

  async function toggleAvailable(item: MenuItem) {
    const supabase = createBrowserClient();
    const { data } = await supabase
      .from('menu_items')
      .update({ available: !item.available })
      .eq('id', item.id)
      .select()
      .single();
    if (data) setItems((prev) => prev.map((i) => i.id === item.id ? data : i));
  }

  return (
    <div className="space-y-6">
      {/* Add / Edit form */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-800 mb-4">{editId ? t('save') : t('addItem')}</h2>
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">{t('nameEn')}</label>
            <input value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })}
              required className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">{t('nameAr')}</label>
            <input value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })}
              required dir="rtl" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">{t('price')}</label>
            <input type="number" step="0.01" min="0" value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400" />
          </div>
          <div className="flex items-center gap-6 pt-5">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.has_milk_option}
                onChange={(e) => setForm({ ...form, has_milk_option: e.target.checked })}
                className="w-4 h-4 rounded accent-teal-600" />
              {t('hasMilk')}
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.available}
                onChange={(e) => setForm({ ...form, available: e.target.checked })}
                className="w-4 h-4 rounded accent-teal-600" />
              {t('available')}
            </label>
          </div>
          <div className="sm:col-span-2 flex gap-2 justify-end">
            {editId && (
              <button type="button" onClick={cancelEdit}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
                {t('cancel')}
              </button>
            )}
            <button type="submit" disabled={saving}
              className="px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 disabled:opacity-60 flex items-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? t('saving') : t('save')}
            </button>
          </div>
        </form>
      </div>

      {/* Items table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['English', 'Arabic', 'Price (EGP)', 'Milk', 'Available', ''].map((h) => (
                  <th key={h} className="px-4 py-3 text-start text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{item.name_en}</td>
                  <td className="px-4 py-3 text-gray-700" dir="rtl">{item.name_ar}</td>
                  <td className="px-4 py-3">{item.price.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    {item.has_milk_option ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-gray-300" />}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleAvailable(item)}
                      className={`px-2 py-0.5 rounded-full text-xs font-medium transition-colors
                        ${item.available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {item.available ? 'Yes' : 'No'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(item)}
                        className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteConfirm(item.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {items.map((item) => (
            <div key={item.id} className="p-4 flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-gray-900">{item.name_en}</p>
                <p className="text-gray-500 text-sm" dir="rtl">{item.name_ar}</p>
                <p className="text-sm mt-1">{item.price.toFixed(2)} EGP</p>
                <button onClick={() => toggleAvailable(item)}
                  className={`mt-1 px-2 py-0.5 rounded-full text-xs font-medium
                    ${item.available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {item.available ? t('available') : 'Unavailable'}
                </button>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => setDeleteConfirm(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Delete confirmation dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4">
            <p className="text-gray-800 font-medium">{t('confirmDelete')}</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
                {t('cancel')}
              </button>
              <button onClick={() => handleDelete(deleteConfirm)}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700">
                {t('delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
