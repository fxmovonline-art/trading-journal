"use client";

import React, { useEffect, useMemo, useState } from 'react';

type TradeRecord = {
  id: number;
  pair: string;
  type: string;
  entryPrice: number;
  exitPrice?: number | null;
  quantity?: number | null;
  notes?: string | null;
  status?: string;
};

interface AddTradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: number;
  onTradeAdded?: () => void;
  onTradeUpdated?: () => void;
  mode?: 'create' | 'edit';
  trade?: TradeRecord | null;
}

const emptyForm = {
  pair: 'XAU/USD',
  type: 'Buy',
  entryPrice: '',
  exitPrice: '',
  quantity: '',
  notes: '',
  status: 'Open',
};

export default function AddTradeModal({
  isOpen,
  onClose,
  userId,
  onTradeAdded,
  onTradeUpdated,
  mode = 'create',
  trade,
}: AddTradeModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'edit' && trade) {
      setFormData({
        pair: trade.pair ?? 'XAU/USD',
        type: trade.type ?? 'Buy',
        entryPrice: trade.entryPrice?.toString() ?? '',
        exitPrice: trade.exitPrice !== null && trade.exitPrice !== undefined ? trade.exitPrice.toString() : '',
        quantity: trade.quantity !== null && trade.quantity !== undefined ? trade.quantity.toString() : '',
        notes: trade.notes ?? '',
        status: trade.status ?? 'Open',
      });
      return;
    }

    setFormData(emptyForm);
  }, [isOpen, mode, trade]);

  const profitPreview = useMemo(() => {
    const entry = parseFloat(formData.entryPrice || '0');
    const exit = formData.exitPrice ? parseFloat(formData.exitPrice) : null;
    const qty = formData.quantity ? parseFloat(formData.quantity) : 1;
    if (exit === null || Number.isNaN(entry) || Number.isNaN(qty)) return null;
    const multiplier = (formData.pair || '').toUpperCase().includes('XAU') ? 100 : 1;
    const profit = formData.type === 'Buy'
      ? (exit - entry) * qty * multiplier
      : (entry - exit) * qty * multiplier;
    return Number.isFinite(profit) ? profit : null;
  }, [formData.entryPrice, formData.exitPrice, formData.quantity, formData.type, formData.pair]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const userIdFromCookie = document.cookie
      .split('; ')
      .find(row => row.startsWith('userId='))
      ?.split('=')[1];

    const resolvedUserId = userIdFromCookie ? parseInt(userIdFromCookie) : userId;

    if (!resolvedUserId) {
      setError('Session expired. Please login again.');
      setLoading(false);
      return;
    }

    try {
      if (!formData.entryPrice) {
        throw new Error('Entry Price is required');
      }

      const entry = parseFloat(formData.entryPrice);
      const exit = formData.exitPrice ? parseFloat(formData.exitPrice) : null;
      const qty = formData.quantity ? parseFloat(formData.quantity) : 1;
      const multiplier = (formData.pair || '').toUpperCase().includes('XAU') ? 100 : 1;
      let computedProfit: number | null = null;

      if (exit !== null) {
        computedProfit = formData.type === 'Buy'
          ? (exit - entry) * qty * multiplier
          : (entry - exit) * qty * multiplier;
      }

      const response = await fetch('/api/trades', {
        method: mode === 'edit' ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...(trade?.id ? { id: trade.id } : {}),
          ...formData,
          userId: resolvedUserId,
          entryPrice: entry,
          exitPrice: exit,
          quantity: qty,
          profit: computedProfit,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save trade');
      }

      setFormData(emptyForm);
      if (mode === 'edit') {
        onTradeUpdated?.();
      } else {
        onTradeAdded?.();
      }
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 backdrop-blur-sm p-4 py-6">
      <div className="bg-[#121212] border border-white/10 w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[calc(100vh-3rem)] overflow-y-auto">
        <div className="sticky top-0 z-10 flex justify-between items-center bg-[#121212] pb-4 mb-4">
          <h2 className="text-xl font-bold text-white">{mode === 'edit' ? 'Update Trade' : 'Add New Trade'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 pb-2">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Pair</label>
            <input
              type="text"
              name="pair"
              value={formData.pair}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none appearance-none"
              >
                <option>Buy</option>
                <option>Sell</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Entry Price</label>
              <input
                type="number"
                name="entryPrice"
                placeholder="2042.50"
                value={formData.entryPrice}
                onChange={handleChange}
                step="0.01"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Exit Price (Optional)</label>
              <input
                type="number"
                name="exitPrice"
                placeholder="2050.00"
                value={formData.exitPrice}
                onChange={handleChange}
                step="0.01"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Quantity (Optional)</label>
              <input
                type="number"
                name="quantity"
                placeholder="1.5"
                value={formData.quantity}
                onChange={handleChange}
                step="0.01"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none appearance-none"
            >
              <option>Open</option>
              <option>Closed</option>
              <option>Win</option>
              <option>Loss</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Notes (Optional)</label>
            <textarea
              name="notes"
              placeholder="Add any notes about this trade..."
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none resize-none"
            />
          </div>

          {profitPreview !== null && (
            <div className={`p-3 rounded-xl text-sm font-bold ${profitPreview >= 0 ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
              P&amp;L Preview: {profitPreview >= 0 ? '+' : ''}${profitPreview.toFixed(2)}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-bold py-4 rounded-2xl mt-4 transition-all shadow-lg shadow-blue-600/20"
          >
            {loading ? 'Saving...' : mode === 'edit' ? 'Update Trade' : 'Save Trade'}
          </button>
        </form>
      </div>
    </div>
  );
}

