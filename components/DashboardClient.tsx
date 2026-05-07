"use client";

import { useEffect, useMemo, useState } from 'react';
import AddTradeModal from '@/components/Addtrade';

interface Trade {
  id: number;
  pair: string;
  type: string;
  entryPrice: number;
  exitPrice?: number;
  quantity?: number;
  profit?: number;
  status: string;
  notes?: string | null;
  createdAt: string;
}

interface UserInfo {
  id: number;
  username: string;
  balance: number;
}

interface DashboardClientProps {
  username: string;
}

export default function DashboardClient({ username }: DashboardClientProps) {
  const [userId, setUserId] = useState<number | null>(null);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [isBalanceModalOpen, setIsBalanceModalOpen] = useState(false);
  const [balanceInput, setBalanceInput] = useState('');
  const [balanceSaving, setBalanceSaving] = useState(false);
  const [balanceError, setBalanceError] = useState('');
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get userId from cookie
    const userIdFromCookie = document.cookie
      .split('; ')
      .find(row => row.startsWith('userId='))
      ?.split('=')[1];

    if (userIdFromCookie) {
      const resolvedUserId = parseInt(userIdFromCookie);
      setUserId(resolvedUserId);
      fetchUser(resolvedUserId);
      fetchTrades(resolvedUserId);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async (resolvedUserId: number) => {
    try {
      const response = await fetch(`/api/user?userId=${resolvedUserId}`);
      if (response.ok) {
        const data = await response.json();
        setUserInfo(data);
        setBalanceInput(data.balance?.toString() ?? '0');
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const fetchTrades = async (userId: number) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/trades?userId=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setTrades(data);
      }
    } catch (error) {
      console.error('Failed to fetch trades:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTradeAdded = () => {
    if (userId) {
      fetchTrades(userId);
    }
  };

  const totalProfit = useMemo(() => {
    return trades.reduce((sum, trade) => sum + (trade.profit ?? 0), 0);
  }, [trades]);

  const winRate = useMemo(() => {
    if (trades.length === 0) return 0;

    const winningTrades = trades.filter(trade => (trade.profit ?? 0) > 0).length;
    return Math.round((winningTrades / trades.length) * 100);
  }, [trades]);

  const baseBalance = userInfo?.balance ?? 0;
  const currentBalance = baseBalance + totalProfit;

  const formatMoney = (value: number) => {
    const formatted = Math.abs(value).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${value < 0 ? '-' : ''}$${formatted}`;
  };

  const handleSaveBalance = async () => {
    if (!userId) return;

    setBalanceSaving(true);
    setBalanceError('');

    try {
      const response = await fetch('/api/user', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId, balance: balanceInput }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update balance');
      }

      const updatedUser = await response.json();
      setUserInfo(updatedUser);
      setBalanceInput(updatedUser.balance?.toString() ?? '0');
      setIsBalanceModalOpen(false);
    } catch (error: any) {
      setBalanceError(error.message);
    } finally {
      setBalanceSaving(false);
    }
  };

  const handleEditTrade = (trade: Trade) => {
    setSelectedTrade(trade);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleDeleteTrade = async (tradeId: number) => {
    if (!userId) return;
    const confirmed = window.confirm('Delete this trade?');
    if (!confirmed) return;

    try {
      const response = await fetch('/api/trades', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: tradeId, userId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete trade');
      }

      fetchTrades(userId);
    } catch (error) {
      console.error('Failed to delete trade:', error);
    }
  };

  return (
    <>
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Trading Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {username}. Analyze your Gold performance.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Balance"
          value={formatMoney(currentBalance)}
          change={`Base ${formatMoney(baseBalance)}`}
          color="blue"
          onEdit={() => setIsBalanceModalOpen(true)}
        />
        <StatCard
          title="Win Rate"
          value={`${winRate}%`}
          change={`${trades.filter(trade => (trade.profit ?? 0) > 0).length} wins`}
          color="green"
        />
        <StatCard title="Total Trades" value={trades.length.toString()} change="this month" color="purple" />
        <StatCard
          title="Profit/Loss"
          value={formatMoney(totalProfit)}
          change="from saved trades"
          color={totalProfit >= 0 ? 'green' : 'red'}
        />
      </div>

      {/* Main Widgets Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Trade History Table */}
        <div className="xl:col-span-2 border border-white/10 bg-[#121212]/50 backdrop-blur-sm rounded-3xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">Recent Trades</h3>
            <button
              onClick={() => {
                setModalMode('create');
                setSelectedTrade(null);
                setIsModalOpen(true);
              }}
              className="text-xs bg-white text-black px-4 py-2 rounded-full font-bold hover:bg-gray-200 transition-colors"
            >
              Add Trade
            </button>
          </div>
          <div className="space-y-4">
            {loading ? (
              <p className="text-gray-500">Loading trades...</p>
            ) : trades.length === 0 ? (
              <p className="text-gray-500">No trades yet. Click "Add Trade" to create your first trade.</p>
            ) : (
              trades.map(trade => (
                <TradeRow
                  key={trade.id}
                  tradeId={trade.id}
                  pair={trade.pair}
                  type={trade.type}
                  entry={trade.entryPrice.toFixed(2)}
                  profit={trade.profit !== null && trade.profit !== undefined ? `${trade.profit > 0 ? '+' : ''}$${trade.profit.toFixed(2)}` : 'N/A'}
                  status={trade.status}
                  onEdit={() => handleEditTrade(trade)}
                  onDelete={() => handleDeleteTrade(trade.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* Market Watch / Watchlist */}
        <div className="border border-white/10 bg-[#121212]/50 backdrop-blur-sm rounded-3xl p-6">
          <h3 className="text-lg font-semibold mb-6">Market Watch</h3>
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Gold (XAU/USD)</span>
              <span className="text-green-400 font-mono">2042.50</span>
            </div>
            <div className="flex justify-between items-center border-t border-white/5 pt-4">
              <span className="text-gray-400">DXY</span>
              <span className="text-red-400 font-mono">104.20</span>
            </div>
          </div>
        </div>
      </div>

      {/* Add Trade Modal */}
      {userId && (
        <AddTradeModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTrade(null);
            setModalMode('create');
          }}
          userId={userId}
          onTradeAdded={handleTradeAdded}
          onTradeUpdated={handleTradeAdded}
          mode={modalMode}
          trade={selectedTrade}
        />
      )}

      {isBalanceModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Update Balance</h3>
              <button onClick={() => setIsBalanceModalOpen(false)} className="text-2xl text-gray-400 hover:text-white">&times;</button>
            </div>

            <p className="text-sm text-gray-500 mb-4">Set your starting or current account balance here.</p>

            {balanceError && (
              <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                {balanceError}
              </div>
            )}

            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Balance</label>
            <input
              type="number"
              step="0.01"
              value={balanceInput}
              onChange={(e) => setBalanceInput(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-blue-500"
            />

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setIsBalanceModalOpen(false)}
                className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-white hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveBalance}
                disabled={balanceSaving}
                className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:bg-blue-600/50"
              >
                {balanceSaving ? 'Saving...' : 'Save Balance'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Helper Components
function StatCard({ title, value, change, color, onEdit }: any) {
  return (
    <div className="p-6 border border-white/10 bg-[#121212]/50 backdrop-blur-sm rounded-3xl relative">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">{title}</p>
        {onEdit && (
          <button onClick={onEdit} className="text-[10px] rounded-full border border-blue-500/30 px-2 py-1 font-bold text-blue-300 hover:bg-blue-500/10">
            Edit
          </button>
        )}
      </div>
      <div className="flex items-end justify-between mt-2">
        <h4 className="text-2xl font-bold">{value}</h4>
        <span className={`text-[10px] px-2 py-1 rounded-full bg-${color}-500/10 text-${color}-400 font-bold`}>{change}</span>
      </div>
    </div>
  );
}

function TradeRow({ pair, type, entry, profit, status, onEdit, onDelete }: any) {
  return (
    <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${status === 'Win' || status === 'Closed' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
          {pair.charAt(0)}
        </div>
        <div>
          <p className="text-sm font-bold">{pair}</p>
          <p className="text-[10px] text-gray-500">{type} @ {entry}</p>
        </div>
      </div>
      <div className="text-right flex items-center gap-4">
        <div>
          <p className={`text-sm font-bold ${profit?.includes('+') ? 'text-green-400' : 'text-red-400'}`}>{profit}</p>
          <p className="text-[10px] text-gray-600">{status}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={onEdit} className="text-[10px] px-3 py-1 rounded-full border border-blue-500/30 text-blue-300 hover:bg-blue-500/10 transition-colors">Edit</button>
          <button onClick={onDelete} className="text-[10px] px-3 py-1 rounded-full border border-red-500/30 text-red-300 hover:bg-red-500/10 transition-colors">Delete</button>
        </div>
      </div>
    </div>
  );
}
