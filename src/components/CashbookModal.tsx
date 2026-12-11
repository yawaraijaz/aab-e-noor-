import React, { useState, useMemo } from 'react';
import { CashTransaction, SavedCustomer, TransactionType, PaymentCompleteness } from '../types';
import { formatDateDisplay } from '../utils/waterBillUtils';
import {
  X,
  PlusCircle,
  TrendingUp,
  Wallet,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  Trash2,
  Share2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface CashbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: CashTransaction[];
  customers: SavedCustomer[];
  onAddTransaction: (tx: Omit<CashTransaction, 'id' | 'createdAt'>) => void;
  onDeleteTransaction: (id: string) => void;
  totalMarketBaqaya: number;
}

export const CashbookModal: React.FC<CashbookModalProps> = ({
  isOpen,
  onClose,
  transactions,
  customers,
  onAddTransaction,
  onDeleteTransaction,
  totalMarketBaqaya,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'customer' | 'plant'>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [formType, setFormType] = useState<TransactionType>('customer_payment');
  const [partyName, setPartyName] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [completeness, setCompleteness] = useState<PaymentCompleteness>('full');
  const [paymentMode, setPaymentMode] = useState<CashTransaction['paymentMode']>('Cash');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [bottlesCount, setBottlesCount] = useState<number | ''>('');
  const [notes, setNotes] = useState('');

  // Summary Metrics
  const metrics = useMemo(() => {
    let totalCustomerIn = 0;
    let fullPaymentCount = 0;
    let partialPaymentCount = 0;
    let totalPlantOut = 0;

    transactions.forEach((tx) => {
      if (tx.type === 'customer_payment') {
        totalCustomerIn += Number(tx.amount) || 0;
        if (tx.completeness === 'full') fullPaymentCount++;
        else partialPaymentCount++;
      } else if (tx.type === 'plant_expense') {
        totalPlantOut += Number(tx.amount) || 0;
      }
    });

    const netProfit = totalCustomerIn - totalPlantOut;

    return {
      totalCustomerIn,
      fullPaymentCount,
      partialPaymentCount,
      totalPlantOut,
      netProfit,
    };
  }, [transactions]);

  // Filtered List
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (activeTab === 'customer' && tx.type !== 'customer_payment') return false;
      if (activeTab === 'plant' && tx.type !== 'plant_expense') return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        tx.partyName.toLowerCase().includes(q) ||
        (tx.notes && tx.notes.toLowerCase().includes(q)) ||
        (tx.relatedBillNumber && tx.relatedBillNumber.toLowerCase().includes(q)) ||
        tx.paymentMode.toLowerCase().includes(q)
      );
    });
  }, [transactions, activeTab, searchQuery]);

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partyName.trim()) {
      alert('Please enter a party, customer, or supplier name.');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      alert('Please enter a valid amount.');
      return;
    }

    onAddTransaction({
      type: formType,
      partyName: partyName.trim(),
      amount: Number(amount),
      completeness: formType === 'customer_payment' ? completeness : undefined,
      date,
      paymentMode,
      bottlesCount: bottlesCount ? Number(bottlesCount) : undefined,
      notes: notes.trim() || undefined,
    });

    // Reset Form
    setPartyName('');
    setAmount('');
    setNotes('');
    setBottlesCount('');
    setShowAddForm(false);
  };

  // WhatsApp Cashbook Summary
  const handleShareRoznamcha = () => {
    const today = formatDateDisplay(new Date().toISOString().split('T')[0]);
    let report = `*💧 AAB-E-NOOR WATER - CASHBOOK & EXPENSE REPORT*\n`;
    report += `*Date:* ${today}\n`;
    report += `----------------------------------------\n`;
    report += `*💰 Customer Receipts (Inflow):* Rs ${metrics.totalCustomerIn}\n`;
    report += `  • Full Payments: ${metrics.fullPaymentCount}\n`;
    report += `  • Partial Payments: ${metrics.partialPaymentCount}\n`;
    report += `*🏭 Supplier & Plant Expenses (Outflow):* Rs ${metrics.totalPlantOut}\n`;
    report += `*💵 Net Cash In Hand:* Rs ${metrics.netProfit}\n`;
    report += `*⚠️ Outstanding Customer Due:* Rs ${totalMarketBaqaya}\n`;
    report += `----------------------------------------\n`;
    report += `*Recent Transactions:*\n`;

    transactions.slice(0, 5).forEach((t, i) => {
      const sign = t.type === 'customer_payment' ? '+' : '-';
      const label = t.type === 'customer_payment' ? `Customer (${t.completeness || 'Payment'})` : 'Water Plant';
      report += `${i + 1}. ${formatDateDisplay(t.date)}: ${t.partyName} [${label}] = ${sign}Rs ${t.amount} (${t.paymentMode})\n`;
    });

    report += `\n_Computer Generated Cashbook · Aab-e-Noor Billing System_`;

    const encoded = encodeURIComponent(report);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn no-print">
      <div className="bg-[#091426] border border-[#182E54] w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl flex flex-col text-slate-100 overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#14294E] flex items-center justify-between bg-[#070F1E]">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-600 flex items-center justify-center shadow-md">
                <Wallet className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <span>Daybook & Cashbook</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800">
                    Active Ledger
                  </span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Customer receipts (Full/Partial) and water plant / refill expense tracking
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShareRoznamcha}
              className="text-xs px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              title="Share Cashbook Summary on WhatsApp"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">WhatsApp Summary</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="text-xs px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{showAddForm ? 'Close Entry' : '+ New Entry'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4 Financial Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 p-3 sm:p-4 bg-[#060D1A] border-b border-[#14294E]">
          {/* 1. Customer Receipts */}
          <div className="p-3 rounded-xl bg-[#0B182E] border border-[#162D50] relative overflow-hidden">
            <div className="flex items-center justify-between text-slate-400 text-[11px] font-semibold">
              <span className="flex items-center gap-1">
                <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
                <span>Customer Receipts (Inflow)</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">
                {metrics.fullPaymentCount + metrics.partialPaymentCount} entries
              </span>
            </div>
            <div className="mt-1 text-base sm:text-lg font-black font-mono text-emerald-400 tabular-nums">
              Rs {metrics.totalCustomerIn.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-2">
              <span className="text-emerald-300 font-medium">{metrics.fullPaymentCount} Full</span>
              <span>•</span>
              <span className="text-amber-300 font-medium">{metrics.partialPaymentCount} Partial</span>
            </div>
          </div>

          {/* 2. Plant Expenses */}
          <div className="p-3 rounded-xl bg-[#0B182E] border border-[#162D50]">
            <div className="flex items-center justify-between text-slate-400 text-[11px] font-semibold">
              <span className="flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5 text-rose-400" />
                <span>Supplier Expenses (Outflow)</span>
              </span>
            </div>
            <div className="mt-1 text-base sm:text-lg font-black font-mono text-rose-400 tabular-nums">
              Rs {metrics.totalPlantOut.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Refill & Supplier payments
            </div>
          </div>

          {/* 3. Net Cash in Hand */}
          <div className={`p-3 rounded-xl border ${
            metrics.netProfit >= 0
              ? 'bg-[#0A2218] border-emerald-800/60'
              : 'bg-[#290B14] border-rose-800/60'
          }`}>
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
              <span className="flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
                <span>Net Cash in Hand</span>
              </span>
            </div>
            <div className={`mt-1 text-base sm:text-lg font-black font-mono tabular-nums ${
              metrics.netProfit >= 0 ? 'text-emerald-300' : 'text-rose-300'
            }`}>
              Rs {metrics.netProfit.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-300/80 mt-0.5">
              (Receipts - Plant Expenses)
            </div>
          </div>

          {/* 4. Customer Balance Due */}
          <div className="p-3 rounded-xl bg-[#0B182E] border border-[#162D50]">
            <div className="flex items-center justify-between text-slate-400 text-[11px] font-semibold">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Customer Balance Due</span>
              </span>
            </div>
            <div className="mt-1 text-base sm:text-lg font-black font-mono text-amber-400 tabular-nums">
              Rs {totalMarketBaqaya.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Pending customer receivables
            </div>
          </div>
        </div>

        {/* Quick Add Form Section */}
        {showAddForm && (
          <form onSubmit={handleSubmitForm} className="p-4 bg-[#0A1629] border-b border-[#1A345E] animate-fadeIn">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4" />
                <span>Record New Transaction</span>
              </span>

              {/* Inflow vs Outflow toggle */}
              <div className="flex items-center gap-1 bg-[#060D1A] p-1 rounded-xl border border-slate-700">
                <button
                  type="button"
                  onClick={() => setFormType('customer_payment')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    formType === 'customer_payment'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  <span>Customer Receipt (Inflow)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormType('plant_expense')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    formType === 'plant_expense'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Plant Expense (Outflow)</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {/* Party Name */}
              <div>
                <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                  {formType === 'customer_payment' ? 'Customer Name:' : 'Supplier / Plant Name:'}
                </label>
                {formType === 'customer_payment' ? (
                  <div className="relative">
                    <input
                      type="text"
                      list="customer-suggestions"
                      value={partyName}
                      onChange={(e) => setPartyName(e.target.value)}
                      placeholder="e.g. Dr Asad, Tariq, Kababjees"
                      className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A3662] text-white focus:border-sky-400 outline-none"
                      required
                    />
                    <datalist id="customer-suggestions">
                      {customers.map((c) => (
                        <option key={c.id} value={c.name} />
                      ))}
                    </datalist>
                  </div>
                ) : (
                  <input
                    type="text"
                    value={partyName}
                    onChange={(e) => setPartyName(e.target.value)}
                    placeholder="e.g. Aab-e-Noor Plant, Refill Supplier"
                    className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A3662] text-white focus:border-rose-400 outline-none"
                    required
                  />
                )}
              </div>

              {/* Amount */}
              <div>
                <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                  Amount (Rs):
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono">Rs</span>
                  <input
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="500"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A3662] text-white font-mono font-bold focus:border-sky-400 outline-none"
                    required
                  />
                </div>
              </div>

              {/* Completeness / Bottles Count */}
              {formType === 'customer_payment' ? (
                <div>
                  <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                    Payment Status:
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCompleteness('full')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        completeness === 'full'
                          ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300'
                          : 'bg-[#060D1A] border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Full Payment</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompleteness('partial')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        completeness === 'partial'
                          ? 'bg-amber-950/80 border-amber-500 text-amber-300'
                          : 'bg-[#060D1A] border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Partial</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                    Refill Bottles Count:
                  </label>
                  <input
                    type="number"
                    value={bottlesCount}
                    onChange={(e) => setBottlesCount(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="50 bottles"
                    className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A3662] text-white font-mono focus:border-rose-400 outline-none"
                  />
                </div>
              )}

              {/* Payment Mode */}
              <div>
                <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                  Payment Method:
                </label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value as CashTransaction['paymentMode'])}
                  className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A3662] text-white focus:border-sky-400 outline-none"
                >
                  <option value="Cash">Cash</option>
                  <option value="NayaPay">NayaPay (03338811797)</option>
                  <option value="Bank Transfer">Bank Transfer / Online</option>
                  <option value="EasyPaisa">EasyPaisa</option>
                  <option value="JazzCash">JazzCash</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Row 2: Date & Notes + Save Button */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mt-3 items-end">
              <div className="sm:col-span-3">
                <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                  Date:
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A3662] text-white font-mono text-xs focus:border-sky-400 outline-none"
                  required
                />
              </div>

              <div className="sm:col-span-6">
                <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                  Notes / Reference (Optional):
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Balance remaining, will pay next week / refill payment"
                  className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A3662] text-white text-xs focus:border-sky-400 outline-none"
                />
              </div>

              <div className="sm:col-span-3 flex items-center gap-2">
                <button
                  type="submit"
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all ${
                    formType === 'customer_payment'
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-rose-600 hover:bg-rose-500 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Entry</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Filter Bar & Search */}
        <div className="p-3 border-b border-[#14294E] flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#070F1E]">
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-[#0B1527] p-1 rounded-xl border border-slate-800 text-xs w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Entries ({transactions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('customer')}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'customer'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-400 hover:text-white'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>Customer Receipts ({metrics.fullPaymentCount + metrics.partialPaymentCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('plant')}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'plant'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-rose-400 hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Plant Expenses</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, notes, NayaPay..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#0B1527] border border-slate-700 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none"
            />
          </div>
        </div>

        {/* Transactions Table */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 divide-y divide-slate-800/80">
          {filteredTransactions.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <Wallet className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="font-semibold text-sm">No transactions found.</p>
              <span className="text-slate-500 mt-1 block">
                Click "+ New Entry" above to record a customer payment or plant expense.
              </span>
            </div>
          ) : (
            filteredTransactions.map((tx) => {
              const isInflow = tx.type === 'customer_payment';

              return (
                <div
                  key={tx.id}
                  className="py-3 px-2 sm:px-3 rounded-xl hover:bg-[#0E1D36] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="flex items-start sm:items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${
                      isInflow ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800' : 'bg-rose-950/80 text-rose-400 border border-rose-800'
                    }`}>
                      {isInflow ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-white">
                          {tx.partyName}
                        </span>

                        {isInflow ? (
                          <span className={`text-[10px] font-bold px-2 py-0.2 rounded-md uppercase font-mono tracking-wider ${
                            tx.completeness === 'full'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                              : 'bg-amber-950 text-amber-300 border border-amber-700/60'
                          }`}>
                            {tx.completeness === 'full' ? 'FULL PAYMENT' : 'PARTIAL PAYMENT'}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.2 rounded-md uppercase font-mono tracking-wider bg-rose-950 text-rose-300 border border-rose-700/60">
                            PLANT EXPENSE
                          </span>
                        )}

                        <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {tx.paymentMode}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-slate-400">{formatDateDisplay(tx.date)}</span>
                        {tx.bottlesCount ? (
                          <>
                            <span>•</span>
                            <span className="text-sky-300 font-mono font-medium">{tx.bottlesCount} Bottles</span>
                          </>
                        ) : null}
                        {tx.notes ? (
                          <>
                            <span>•</span>
                            <span className="text-slate-300 italic">"{tx.notes}"</span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Amount & Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 pl-11 sm:pl-0">
                    <div className="text-left sm:text-right font-mono tabular-nums">
                      <span className={`text-base font-black ${
                        isInflow ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {isInflow ? '+' : '-'} Rs {Number(tx.amount).toLocaleString()}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete this entry (${tx.partyName} - Rs ${tx.amount})?`)) {
                          onDeleteTransaction(tx.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
                      title="Delete entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
