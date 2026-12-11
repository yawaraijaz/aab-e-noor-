import React, { useState, useMemo } from 'react';
import { WaterBill } from '../types';
import { calculateBillTotals, formatDateDisplay, openWhatsAppWithBill } from '../utils/waterBillUtils';
import { X, Search, CheckCircle, AlertCircle, Trash2, ArrowUpRight, Share2, Download, Upload } from 'lucide-react';

interface SavedBillsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bills: WaterBill[];
  onSelectBill: (bill: WaterBill) => void;
  onDeleteBill: (id: string) => void;
  onImportBills: (importedBills: WaterBill[]) => void;
}

export const SavedBillsModal: React.FC<SavedBillsModalProps> = ({
  isOpen,
  onClose,
  bills,
  onSelectBill,
  onDeleteBill,
  onImportBills,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unpaid' | 'paid'>('all');

  // KPI Calculations
  const metrics = useMemo(() => {
    let totalBottles = 0;
    let totalBilled = 0;
    let totalCollected = 0;
    let totalBaqaya = 0;

    bills.forEach((b) => {
      const t = calculateBillTotals(b);
      totalBottles += t.totalBottles;
      totalBilled += t.grandTotal;
      totalCollected += t.amountPaid;
      totalBaqaya += t.balanceDue;
    });

    return { totalBottles, totalBilled, totalCollected, totalBaqaya };
  }, [bills]);

  // Filtered bills
  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        b.customerName.toLowerCase().includes(q) ||
        b.contactNo.toLowerCase().includes(q) ||
        b.customerAddress.toLowerCase().includes(q) ||
        b.billNumber.toLowerCase().includes(q);

      const totals = calculateBillTotals(b);
      const isUnpaid = totals.balanceDue > 0 || b.paymentStatus === 'unpaid';

      if (filterStatus === 'unpaid') return matchesSearch && isUnpaid;
      if (filterStatus === 'paid') return matchesSearch && !isUnpaid;
      return matchesSearch;
    });
  }, [bills, searchQuery, filterStatus]);

  // Export JSON Backup
  const handleExportBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(bills, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `water_bills_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON Backup
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            onImportBills(parsed);
            alert(`Successfully imported ${parsed.length} invoices!`);
          }
        } catch {
          alert('Invalid file format. Please upload a valid JSON backup file.');
        }
      };
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#0B1527] border border-[#1C355E] w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl flex flex-col text-slate-100 overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-[#182E54] flex items-center justify-between">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <span>Saved Invoices & Customer Ledger</span>
              <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-sky-950 text-sky-400 border border-sky-800">
                {bills.length} Invoices
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Comprehensive ledger of deliveries, payments collected, and outstanding balances
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportBackup}
              title="Download backup file"
              className="text-xs px-2.5 py-1.5 rounded-lg bg-[#14294E] hover:bg-[#1E3B70] text-sky-300 border border-[#23447B] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export Backup</span>
            </button>

            <label
              title="Restore from JSON backup"
              className="text-xs px-2.5 py-1.5 rounded-lg bg-[#14294E] hover:bg-[#1E3B70] text-slate-300 border border-[#23447B] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Restore</span>
              <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
            </label>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4-Stat KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-[#07101E] border-b border-[#182E54]">
          <div className="p-3 rounded-xl bg-[#0E1E38] border border-[#193258]">
            <span className="text-[11px] font-semibold text-slate-400 block">Total Bottles</span>
            <span className="text-lg sm:text-xl font-bold font-mono text-sky-300">
              {metrics.totalBottles} <span className="text-xs font-sans text-slate-400">Bottles</span>
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#0E1E38] border border-[#193258]">
            <span className="text-[11px] font-semibold text-slate-400 block">Total Invoiced</span>
            <span className="text-lg sm:text-xl font-bold font-mono text-white">
              Rs {metrics.totalBilled}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#0E1E38] border border-[#193258]">
            <span className="text-[11px] font-semibold text-emerald-400 block">Total Collected (Cash)</span>
            <span className="text-lg sm:text-xl font-bold font-mono text-emerald-400">
              Rs {metrics.totalCollected}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#0E1E38] border border-[#193258]">
            <span className="text-[11px] font-semibold text-rose-400 block">Total Balance Due</span>
            <span className="text-lg sm:text-xl font-bold font-mono text-rose-400">
              Rs {metrics.totalBaqaya}
            </span>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-3 sm:p-4 border-b border-[#182E54] flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, address, invoice #..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#071120] border border-[#1C3662] text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-[#071120] rounded-xl border border-[#1C3662] self-stretch sm:self-auto justify-center">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                filterStatus === 'all'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All ({bills.length})
            </button>
            <button
              onClick={() => setFilterStatus('unpaid')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                filterStatus === 'unpaid'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-rose-400 hover:text-white'
              }`}
            >
              <AlertCircle className="w-3 h-3" />
              <span>Balance Due</span>
            </button>
            <button
              onClick={() => setFilterStatus('paid')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                filterStatus === 'paid'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-400 hover:text-white'
              }`}
            >
              <CheckCircle className="w-3 h-3" />
              <span>Paid</span>
            </button>
          </div>
        </div>

        {/* Bills List Table */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 divide-y divide-[#152848]">
          {filteredBills.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <p className="text-sm">No invoices found matching criteria.</p>
              <span className="text-xs text-slate-500 mt-1 block">
                Create a new invoice by clicking "New Invoice".
              </span>
            </div>
          ) : (
            filteredBills.map((b) => {
              const totals = calculateBillTotals(b);
              const isDue = totals.balanceDue > 0;

              return (
                <div
                  key={b.id}
                  className="py-3.5 px-3 rounded-xl hover:bg-[#0E1E36] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-white text-sm sm:text-base">
                        {b.customerName || 'Unnamed Customer'}
                      </span>
                      <span className="text-[11px] font-mono text-sky-400">
                        {b.contactNo}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isDue
                            ? 'bg-rose-950/80 text-rose-300 border border-rose-800'
                            : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                        }`}
                      >
                        {isDue ? `Due: Rs ${totals.balanceDue}` : 'PAID'}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 flex items-center gap-2 flex-wrap">
                      <span>{b.customerAddress}</span>
                      <span>•</span>
                      <span>{totals.totalBottles} Bottles (@ Rs {b.ratePerBottle})</span>
                      <span>•</span>
                      <span className="text-slate-400">
                        Deposit Bottles: <strong className="text-amber-300 font-mono">{b.companyBottles}</strong>
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 font-mono">
                      Date: {formatDateDisplay(b.paidDate || b.date || '')} · Invoice No: {b.billNumber}
                    </div>
                  </div>

                  {/* Financial & Action Buttons */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1A3156]">
                    <div className="text-left sm:text-right font-mono tabular-nums">
                      <div className="text-xs text-slate-400">Total: Rs {totals.grandTotal}</div>
                      <div className="text-xs text-emerald-400">Paid: Rs {totals.amountPaid}</div>
                      {isDue && (
                        <div className="text-sm font-bold text-rose-400">Due: Rs {totals.balanceDue}</div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openWhatsAppWithBill(b)}
                        title="Send invoice via WhatsApp"
                        className="p-2 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-800/80 transition-colors cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onSelectBill(b);
                          onClose();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
                      >
                        <span>Open Invoice</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete invoice "${b.billNumber}" for "${b.customerName}"?`)) {
                            onDeleteBill(b.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
                        title="Delete invoice"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
