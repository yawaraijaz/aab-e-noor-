import React, { useState, useMemo, useEffect } from 'react';
import { WaterBill, PaymentStatus } from '../types';
import { calculateBillTotals, formatDateDisplay, openWhatsAppWithBill } from '../utils/waterBillUtils';
import { WaterBillPreview } from './WaterBillPreview';
import {
  X,
  Search,
  CheckCircle,
  AlertCircle,
  Trash2,
  ArrowUpRight,
  Share2,
  Download,
  Upload,
  Eye,
  ArrowLeft,
  Save,
  Check,
  Edit3,
} from 'lucide-react';

interface SavedBillsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bills: WaterBill[];
  onSelectBill: (bill: WaterBill) => void;
  onUpdateBill?: (updatedBill: WaterBill) => void;
  onDeleteBill: (id: string) => void;
  onImportBills: (importedBills: WaterBill[]) => void;
}

export const SavedBillsModal: React.FC<SavedBillsModalProps> = ({
  isOpen,
  onClose,
  bills,
  onSelectBill,
  onUpdateBill,
  onDeleteBill,
  onImportBills,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [viewingBill, setViewingBill] = useState<WaterBill | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Quick edit fields inside Full-Access View Bill mode
  const [quickStatus, setQuickStatus] = useState<PaymentStatus>('unpaid');
  const [quickPaidAmount, setQuickPaidAmount] = useState<number>(0);

  // Reset sub-states when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setViewingBill(null);
      setConfirmDeleteId(null);
      setStatusNotice(null);
    }
  }, [isOpen]);

  // Sync quick payment fields whenever viewingBill changes
  useEffect(() => {
    if (viewingBill) {
      setQuickStatus(viewingBill.paymentStatus);
      setQuickPaidAmount(Number(viewingBill.amountPaid) || 0);
    }
  }, [viewingBill]);

  const showLocalNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 3000);
  };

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

  // Filtered bills (supports Invoice Serial No, Customer Name, Phone, Address, Date)
  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      const q = searchQuery.toLowerCase().trim();
      const dateStr = (b.paidDate || b.date || '').toLowerCase();
      const formattedDate = formatDateDisplay(b.paidDate || b.date || '').toLowerCase();

      const matchesSearch =
        !q ||
        (b.billNumber || '').toLowerCase().includes(q) ||
        (b.customerName || '').toLowerCase().includes(q) ||
        (b.contactNo || '').toLowerCase().includes(q) ||
        (b.customerAddress || '').toLowerCase().includes(q) ||
        dateStr.includes(q) ||
        formattedDate.includes(q);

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
    showLocalNotice('Backup downloaded!');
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
            showLocalNotice(`Imported ${parsed.length} invoices!`);
          }
        } catch {
          showLocalNotice('Invalid JSON backup file.');
        }
      };
    }
  };

  // Save quick payment edits directly from Full-Access View Bill mode
  const handleSaveViewedBillPayment = () => {
    if (!viewingBill) return;
    const totals = calculateBillTotals({ ...viewingBill, amountPaid: quickPaidAmount });
    const computedStatus: PaymentStatus =
      quickStatus === 'paid' || totals.balanceDue === 0
        ? 'paid'
        : quickPaidAmount > 0
        ? 'partial'
        : 'unpaid';

    const finalPaid =
      quickStatus === 'paid' && quickPaidAmount === 0
        ? totals.grandTotal
        : quickPaidAmount;

    const updated: WaterBill = {
      ...viewingBill,
      paymentStatus: computedStatus,
      amountPaid: finalPaid,
      paidDate: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString(),
    };

    setViewingBill(updated);
    if (onUpdateBill) {
      onUpdateBill(updated);
    }
    showLocalNotice(`Invoice ${updated.billNumber} saved to Cloud!`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/85 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#0B1527] border border-[#1C355E] w-full max-w-4xl max-h-[94vh] rounded-2xl shadow-2xl flex flex-col text-slate-100 overflow-hidden">
        {/* Status Toast inside modal */}
        {statusNotice && (
          <div className="bg-emerald-600 text-white text-xs font-bold px-4 py-2 flex items-center justify-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            <span>{statusNotice}</span>
          </div>
        )}

        {viewingBill ? (
          /* ===========================================================
             FULL-ACCESS INVOICE VIEWER MODE (After Searching & Clicking View Bill)
             =========================================================== */
          <>
            {/* Top Navigation Bar */}
            <div className="p-3 sm:p-4 border-b border-[#182E54] bg-[#081222] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewingBill(null)}
                  className="px-3 py-1.5 rounded-xl bg-[#132647] hover:bg-[#1B3664] text-sky-300 border border-[#22447E] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Search</span>
                </button>

                <span className="px-2.5 py-1 rounded-lg bg-sky-950/90 text-sky-300 border border-sky-700/60 font-mono font-bold text-xs">
                  {viewingBill.billNumber}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectBill(viewingBill);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                  title="Load this invoice into full editor form to modify deliveries or customer details"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit in Form</span>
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

            {/* Quick Payment Update & Save Strip + Full Interactive Bill Preview */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 bg-[#060E1C]">
              {/* Quick Payment Update & Save Bar */}
              <div className="max-w-lg mx-auto bg-[#0B172E] border border-[#1E3B68] rounded-xl p-3 sm:p-3.5 shadow-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                    Quick Payment Update & Save Access
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    Grand Total: Rs {calculateBillTotals(viewingBill).grandTotal.toLocaleString()}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center bg-[#071120] p-1 rounded-lg border border-[#1A335B]">
                    <button
                      type="button"
                      onClick={() => setQuickStatus('unpaid')}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                        quickStatus === 'unpaid'
                          ? 'bg-rose-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Unpaid
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickStatus('paid');
                        const total = calculateBillTotals(viewingBill).grandTotal;
                        setQuickPaidAmount(total);
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                        quickStatus === 'paid'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Paid
                    </button>
                  </div>

                  <div className="flex-1 min-w-[110px]">
                    <input
                      type="number"
                      min="0"
                      value={quickPaidAmount}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setQuickPaidAmount(val);
                        const gt = calculateBillTotals(viewingBill).grandTotal;
                        setQuickStatus(val >= gt && gt > 0 ? 'paid' : val > 0 ? 'partial' : 'unpaid');
                      }}
                      placeholder="Amount Paid"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#071120] border border-[#1A335B] focus:border-sky-400 text-white text-xs font-mono outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveViewedBillPayment}
                    className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Invoice</span>
                  </button>
                </div>
              </div>

              {/* Complete Full-Access Printable / Shareable / Downloadable Invoice */}
              <WaterBillPreview bill={viewingBill} />
            </div>
          </>
        ) : (
          /* ===========================================================
             SEARCH & INVOICE DIRECTORY MODE
             =========================================================== */
          <>
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-[#182E54] flex items-center justify-between gap-2">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2 flex-wrap">
                  <Search className="w-5 h-5 text-amber-400" />
                  <span>Search & View Invoices</span>
                  <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-sky-950 text-sky-400 border border-sky-800">
                    {bills.length} Saved
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Search by Invoice No (e.g. AEN-1001), Customer Name, Phone, or Date — View, Save Picture, Share, or Edit anytime
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleExportBackup}
                  title="Download backup file"
                  className="text-xs px-2.5 py-1.5 rounded-lg bg-[#14294E] hover:bg-[#1E3B70] text-sky-300 border border-[#23447B] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Backup</span>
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
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 p-3 sm:p-4 bg-[#07101E] border-b border-[#182E54]">
              <div className="p-2.5 sm:p-3 rounded-xl bg-[#0E1E38] border border-[#193258]">
                <span className="text-[11px] font-semibold text-slate-400 block">Total Bottles</span>
                <span className="text-base sm:text-xl font-bold font-mono text-sky-300">
                  {metrics.totalBottles} <span className="text-xs font-sans text-slate-400">QTY</span>
                </span>
              </div>

              <div className="p-2.5 sm:p-3 rounded-xl bg-[#0E1E38] border border-[#193258]">
                <span className="text-[11px] font-semibold text-slate-400 block">Total Invoiced</span>
                <span className="text-base sm:text-xl font-bold font-mono text-white">
                  Rs {metrics.totalBilled.toLocaleString()}
                </span>
              </div>

              <div className="p-2.5 sm:p-3 rounded-xl bg-[#0E1E38] border border-[#193258]">
                <span className="text-[11px] font-semibold text-emerald-400 block">Total Collected</span>
                <span className="text-base sm:text-xl font-bold font-mono text-emerald-400">
                  Rs {metrics.totalCollected.toLocaleString()}
                </span>
              </div>

              <div className="p-2.5 sm:p-3 rounded-xl bg-[#0E1E38] border border-[#193258]">
                <span className="text-[11px] font-semibold text-rose-400 block">Balance Due</span>
                <span className="text-base sm:text-xl font-bold font-mono text-rose-400">
                  Rs {metrics.totalBaqaya.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Search & Filter Toolbar */}
            <div className="p-3 sm:p-4 border-b border-[#182E54] flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:flex-1">
                <Search className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type Invoice No (e.g. AEN-1001), Customer Name, Phone, or Date..."
                  className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-[#071120] border border-[#23457A] text-xs sm:text-sm text-white placeholder-slate-400 outline-none focus:border-amber-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-[#071120] rounded-xl border border-[#1C3662] self-stretch sm:self-auto justify-center shrink-0">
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
                  <span>Due</span>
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

            {/* Bills List */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
              {filteredBills.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <p className="text-sm font-semibold">No invoices found matching your search.</p>
                  <span className="text-xs text-slate-500 mt-1 block">
                    Save an invoice first or clear the search box to see all saved bills.
                  </span>
                </div>
              ) : (
                filteredBills.map((b) => {
                  const totals = calculateBillTotals(b);
                  const isDue = totals.balanceDue > 0;
                  const isConfirmingDelete = confirmDeleteId === b.id;

                  return (
                    <div
                      key={b.id}
                      className="p-3.5 rounded-xl bg-[#081325] hover:bg-[#0E1E36] border border-[#162C50] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded-md bg-sky-950/90 text-sky-300 border border-sky-700/60 font-mono font-bold text-xs">
                            {b.billNumber || 'AEN-1001'}
                          </span>
                          <span className="font-bold text-white text-sm sm:text-base">
                            {b.customerName || 'Unnamed Customer'}
                          </span>
                          {b.contactNo && (
                            <span className="text-[11px] font-mono text-sky-400">
                              {b.contactNo}
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                              isDue
                                ? 'bg-rose-950/80 text-rose-300 border border-rose-800'
                                : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                            }`}
                          >
                            {isDue ? `Due: Rs ${totals.balanceDue.toLocaleString()}` : 'PAID'}
                          </span>
                        </div>

                        <div className="text-xs text-slate-400 flex items-center gap-2 flex-wrap">
                          {b.customerAddress && (
                            <>
                              <span>{b.customerAddress}</span>
                              <span>•</span>
                            </>
                          )}
                          <span>
                            {totals.totalBottles} QTY (@ Rs {b.ratePerBottle})
                          </span>
                          <span>•</span>
                          <span>Date: {formatDateDisplay(b.paidDate || b.date || '')}</span>
                        </div>
                      </div>

                      {/* Financial & Full-Access Action Buttons */}
                      <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1A3156]">
                        <div className="text-left sm:text-right font-mono tabular-nums mr-1">
                          <div className="text-xs text-slate-300 font-bold">
                            Rs {totals.grandTotal.toLocaleString()}
                          </div>
                          <div className="text-[11px] text-emerald-400">
                            Paid: Rs {totals.amountPaid.toLocaleString()}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setViewingBill(b)}
                            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                            title="View full bill with Save Picture, Print, Share, and Payment Update access"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Bill</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onSelectBill(b);
                              onClose();
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#13284A] hover:bg-[#1B3866] text-indigo-300 border border-indigo-500/30 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            title="Open in main editor to modify deliveries or customer info"
                          >
                            <span>Edit</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => openWhatsAppWithBill(b)}
                            title="Send invoice via WhatsApp"
                            className="p-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-800/80 transition-colors cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>

                          {isConfirmingDelete ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteBill(b.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] font-semibold cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(b.id)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
                              title="Delete invoice"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
