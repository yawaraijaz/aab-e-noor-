import React, { useState, useMemo } from 'react';
import { WaterBill, SavedCustomer, VendorPurchase, VendorSettings, CashTransaction } from '../types';
import { calculateBillTotals, formatDateDisplay } from '../utils/waterBillUtils';
import {
  BookOpen,
  Users,
  Building2,
  DollarSign,
  TrendingUp,
  Clock,
  PlusCircle,
  Edit3,
  Search,
  Share2,
  Trash2,
  Phone,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';

interface MasterLedgerPageProps {
  bills: WaterBill[];
  customers: SavedCustomer[];
  vendorPurchases: VendorPurchase[];
  vendorSettings: VendorSettings;
  onUpdateVendorSettings: (settings: VendorSettings) => void;
  onAddVendorPurchase: (purchase: Omit<VendorPurchase, 'id' | 'createdAt'>) => void;
  onDeleteVendorPurchase: (id: string) => void;
  onRecordCustomerPayment: (customerId: string, customerName: string, amount: number, paymentMode: CashTransaction['paymentMode'], notes?: string) => void;
  onUpdateCustomerPayment: (customerId: string, customerName: string, totalBilled: number, amountPaid: number, paymentMode: CashTransaction['paymentMode'], notes?: string) => void;
  onSelectBill: (bill: WaterBill) => void;
  onBackToBilling: () => void;
  onResetAllData?: () => void;
}

interface EditCustomerPaymentState {
  customer: SavedCustomer;
  totalBilled: number;
  amountPaid: number;
  paymentMode: CashTransaction['paymentMode'];
  notes: string;
}

export const MasterLedgerPage: React.FC<MasterLedgerPageProps> = ({
  bills,
  customers,
  vendorPurchases,
  vendorSettings,
  onUpdateVendorSettings,
  onAddVendorPurchase,
  onDeleteVendorPurchase,
  onRecordCustomerPayment,
  onUpdateCustomerPayment,
  onSelectBill,
  onBackToBilling,
}) => {
  const [activeTab, setActiveTab] = useState<'customers' | 'vendor' | 'profit'>('customers');
  const [searchQuery, setSearchQuery] = useState('');

  // Vendor Edit Rate Modal / Inline
  const [isEditingVendorRate, setIsEditingVendorRate] = useState(false);
  const [vendorRateInput, setVendorRateInput] = useState(vendorSettings.defaultCostRate);
  const [vendorNameInput, setVendorNameInput] = useState(vendorSettings.name);

  // New Vendor Refill Entry Form State
  const [showVendorForm, setShowVendorForm] = useState(false);
  const [refillDate, setRefillDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [refillBottles, setRefillBottles] = useState<number | ''>(100);
  const [refillRate, setRefillRate] = useState<number>(vendorSettings.defaultCostRate);
  const [refillPaid, setRefillPaid] = useState<number | ''>('');
  const [refillMode, setRefillMode] = useState<VendorPurchase['paymentMode']>('Cash');
  const [refillNotes, setRefillNotes] = useState('');

  // Quick Customer Payment Modal State
  const [paymentCustomer, setPaymentCustomer] = useState<SavedCustomer | null>(null);
  const [custPayAmount, setCustPayAmount] = useState<number | ''>('');
  const [custPayMode, setCustPayMode] = useState<CashTransaction['paymentMode']>('Cash');
  const [custPayNotes, setCustPayNotes] = useState('');

  // Edit Customer Payment & Status Modal State
  const [editPaymentState, setEditPaymentState] = useState<EditCustomerPaymentState | null>(null);

  const openEditPaymentModal = (cust: SavedCustomer, totalBilled: number, totalPaid: number) => {
    const fallbackBilled = (Number(cust.totalBaqaya) || 0) + totalPaid;
    const billed = totalBilled > 0 ? totalBilled : (fallbackBilled > 0 ? fallbackBilled : (Number(cust.rate) || 120) * 4);
    setEditPaymentState({
      customer: cust,
      totalBilled: billed,
      amountPaid: totalPaid,
      paymentMode: 'Cash',
      notes: '',
    });
  };

  const handleSaveEditedPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPaymentState) return;
    onUpdateCustomerPayment(
      editPaymentState.customer.id,
      editPaymentState.customer.name,
      Number(editPaymentState.totalBilled) || 0,
      Number(editPaymentState.amountPaid) || 0,
      editPaymentState.paymentMode,
      editPaymentState.notes
    );
    setEditPaymentState(null);
  };

  // Calculate Vendor Totals
  const vendorTotals = useMemo(() => {
    let totalBottles = 0;
    let totalCost = 0;
    let totalPaid = 0;
    let totalRemainingDue = 0;

    vendorPurchases.forEach((vp) => {
      totalBottles += Number(vp.bottlesCount) || 0;
      totalCost += Number(vp.totalCost) || 0;
      totalPaid += Number(vp.amountPaid) || 0;
      totalRemainingDue += Number(vp.balanceDue) || 0;
    });

    return { totalBottles, totalCost, totalPaid, totalRemainingDue };
  }, [vendorPurchases]);

  // Calculate Customer Totals
  const customerTotals = useMemo(() => {
    let totalCustomerBilled = 0;
    let totalCustomerPaid = 0;
    let totalCustomerDue = 0;
    let totalCustomerBottles = 0;

    bills.forEach((b) => {
      const t = calculateBillTotals(b);
      totalCustomerBilled += t.grandTotal;
      totalCustomerPaid += t.amountPaid;
      totalCustomerDue += t.balanceDue;
      totalCustomerBottles += t.totalBottles;
    });

    return { totalCustomerBilled, totalCustomerPaid, totalCustomerDue, totalCustomerBottles };
  }, [bills]);

  // Overall Business Metrics
  const grossProfit = customerTotals.totalCustomerBilled - vendorTotals.totalCost;
  const netCashFlow = customerTotals.totalCustomerPaid - vendorTotals.totalPaid;

  // Handle Save Vendor Settings (Rate edit)
  const handleSaveVendorRate = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateVendorSettings({
      ...vendorSettings,
      name: vendorNameInput.trim() || 'Al-Rehman RO Plant (Supplier)',
      defaultCostRate: Number(vendorRateInput) || 40,
    });
    setRefillRate(Number(vendorRateInput) || 40);
    setIsEditingVendorRate(false);
  };

  // Handle Submit Vendor Refill Purchase
  const handleSubmitVendorPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    const bottles = Number(refillBottles) || 0;
    const rate = Number(refillRate) || vendorSettings.defaultCostRate;
    const totalCost = bottles * rate;
    const paid = Number(refillPaid) || 0;
    const balanceDue = Math.max(0, totalCost - paid);

    onAddVendorPurchase({
      date: refillDate,
      vendorName: vendorSettings.name,
      bottlesCount: bottles,
      ratePerBottle: rate,
      totalCost,
      amountPaid: paid,
      balanceDue,
      paymentMode: refillMode,
      notes: refillNotes.trim() || undefined,
    });

    setRefillNotes('');
    setRefillPaid('');
    setShowVendorForm(false);
  };

  // Handle Submit Customer Payment
  const handleSubmitCustomerPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentCustomer) return;
    const amt = Number(custPayAmount) || 0;
    if (amt <= 0) {
      alert('Please enter a valid payment amount.');
      return;
    }

    onRecordCustomerPayment(
      paymentCustomer.id,
      paymentCustomer.name,
      amt,
      custPayMode,
      custPayNotes
    );

    setPaymentCustomer(null);
    setCustPayAmount('');
    setCustPayNotes('');
  };

  // Filtered Customer Ledger List
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q))
      );
    });
  }, [customers, searchQuery]);

  // Share Supplier Summary on WhatsApp
  const handleShareVendorKhata = () => {
    const today = formatDateDisplay(new Date().toISOString().split('T')[0]);
    let report = `*🏭 AAB-E-NOOR - WATER SUPPLIER / REFILL REPORT*\n`;
    report += `*Date:* ${today}\n`;
    report += `*Supplier:* ${vendorSettings.name}\n`;
    report += `*Current Refill Rate:* Rs ${vendorSettings.defaultCostRate} / 19L Bottle\n`;
    report += `----------------------------------------\n`;
    report += `*Total Bottles Refilled:* ${vendorTotals.totalBottles} Bottles\n`;
    report += `*Total Refill Purchases:* Rs ${vendorTotals.totalCost.toLocaleString()}\n`;
    report += `*Total Paid to Supplier:* Rs ${vendorTotals.totalPaid.toLocaleString()}\n`;
    report += `*⚠️ Remaining Payable Due:* Rs ${vendorTotals.totalRemainingDue.toLocaleString()}\n`;
    report += `----------------------------------------\n`;
    report += `*Recent Refill Purchases:*\n`;

    vendorPurchases.slice(0, 5).forEach((v, idx) => {
      report += `${idx + 1}. ${formatDateDisplay(v.date)}: ${v.bottlesCount} bottles @ Rs ${v.ratePerBottle} = Rs ${v.totalCost} | Paid: Rs ${v.amountPaid} | Due: Rs ${v.balanceDue}\n`;
    });

    const encoded = encodeURIComponent(report);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-5 animate-fadeIn pb-12">
      {/* Top Banner Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-[#0B172E] via-[#0E203E] to-[#0A162B] border border-[#19325A] shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-sky-600 to-blue-700 flex items-center justify-center shadow-lg shadow-indigo-950/50">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black text-white tracking-wide">
                Master Ledger & Accounts
              </h1>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/60">
                Auto Sync
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated Customer Invoicing, Payment Collection, and Water Supplier / Refill Accounts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToBilling}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-sky-950/40 cursor-pointer transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Create Invoice (Bill Generator)</span>
          </button>
        </div>
      </div>

      {/* 4 Master Financial KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Card 1: Total Customer Invoiced & Paid */}
        <div className="p-3.5 rounded-2xl bg-[#091528] border border-[#172D52] relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-sky-400" />
              <span>Total Invoiced (Sales)</span>
            </span>
          </div>
          <div className="mt-1.5 text-lg sm:text-2xl font-black font-mono text-white tabular-nums">
            Rs {customerTotals.totalCustomerBilled.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
            <span className="text-emerald-400 font-medium">Collected: Rs {customerTotals.totalCustomerPaid.toLocaleString()}</span>
          </div>
        </div>

        {/* Card 2: Market Pending Receivables (Customer Due) */}
        <div className="p-3.5 rounded-2xl bg-[#091528] border border-[#172D52]">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Customer Balance Due</span>
            </span>
            <span className="text-[10px] font-mono font-bold text-rose-400">
              Receivable
            </span>
          </div>
          <div className="mt-1.5 text-lg sm:text-2xl font-black font-mono text-amber-400 tabular-nums">
            Rs {customerTotals.totalCustomerDue.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Pending customer collections
          </div>
        </div>

        {/* Card 3: Supplier / Water Plant Remaining Due */}
        <div className="p-3.5 rounded-2xl bg-[#091528] border border-[#172D52]">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-indigo-400" />
              <span>Water Supplier Payable</span>
            </span>
            <span className="text-[10px] font-mono text-rose-400">
              Payable
            </span>
          </div>
          <div className="mt-1.5 text-lg sm:text-2xl font-black font-mono text-rose-300 tabular-nums">
            Rs {vendorTotals.totalRemainingDue.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Total Cost: Rs {vendorTotals.totalCost.toLocaleString()} (Paid: Rs {vendorTotals.totalPaid.toLocaleString()})
          </div>
        </div>

        {/* Card 4: Gross Profit Margin */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#0A2218] to-[#071610] border border-emerald-800/60">
          <div className="flex items-center justify-between text-slate-300 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Gross Profit Margin</span>
            </span>
          </div>
          <div className="mt-1.5 text-lg sm:text-2xl font-black font-mono text-emerald-300 tabular-nums">
            Rs {grossProfit.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-400/90 mt-1">
            (Total Sales - Water Refill Cost)
          </div>
        </div>
      </div>

      {/* Main Tab Controls */}
      <div className="flex items-center gap-2 border-b border-[#182E54] pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('customers')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'customers'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Customer Accounts & Balances</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-black/30">
            {customers.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('vendor')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'vendor'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Water Supplier / Plant Ledger</span>
          {vendorTotals.totalRemainingDue > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-rose-500/20 text-rose-300 border border-rose-500/30">
              Rs {vendorTotals.totalRemainingDue} Due
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profit')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'profit'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Profit & Cash Flow</span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1: CUSTOMER ACCOUNTS (Automatic Billing + Partial/Full Payment Tracking)
         ========================================================================= */}
      {activeTab === 'customers' && (
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customer name, phone, address..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#091528] border border-[#1A345C] text-xs sm:text-sm text-white placeholder-slate-500 focus:border-sky-400 outline-none"
              />
            </div>

            <div className="text-xs text-slate-400">
              Customer ledger balances automatically sync when you save bills or record payments.
            </div>
          </div>

          {/* Customers Ledger Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredCustomers.length === 0 ? (
              <div className="col-span-full py-12 text-center text-slate-400 text-xs">
                No customers found.
              </div>
            ) : (
              filteredCustomers.map((cust) => {
                const custBills = bills.filter(
                  (b) => b.customerName.toLowerCase().trim() === cust.name.toLowerCase().trim()
                );

                let custTotalBilled = 0;
                let custTotalPaid = 0;
                custBills.forEach((b) => {
                  const t = calculateBillTotals(b);
                  custTotalBilled += t.grandTotal;
                  custTotalPaid += t.amountPaid;
                });

                // Compute realistic billed total so cards never show Rs 0 invoiced when payments or balance exist
                const fallbackBilled = (Number(cust.totalBaqaya) || 0) + custTotalPaid;
                const computedTotalBilled = custTotalBilled > 0
                  ? custTotalBilled
                  : (fallbackBilled > 0 ? fallbackBilled : (Number(cust.rate) || 120) * 4);

                const currentBaqaya = cust.totalBaqaya !== undefined
                  ? cust.totalBaqaya
                  : Math.max(0, computedTotalBilled - custTotalPaid);
                const hasBaqaya = currentBaqaya > 0;

                return (
                  <div
                    key={cust.id}
                    className="p-4 rounded-2xl bg-[#091528] border border-[#172D52] hover:border-[#1E3F75] transition-all flex flex-col justify-between space-y-3"
                  >
                    <div>
                      {/* Customer Name & Status Badge */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-sm sm:text-base text-white">
                            {cust.name}
                          </h3>
                          <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5 font-mono">
                            <Phone className="w-3 h-3 text-sky-400" />
                            <span>{cust.phone || 'No phone'}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => openEditPaymentModal(cust, computedTotalBilled, custTotalPaid)}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono cursor-pointer flex items-center gap-1 transition-all hover:scale-105 ${
                            hasBaqaya
                              ? 'bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800'
                              : 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800'
                          }`}
                          title="Click to edit payment status"
                        >
                          <span>{hasBaqaya ? `Balance Due: Rs ${currentBaqaya}` : 'PAID IN FULL'}</span>
                          <Edit3 className="w-2.5 h-2.5 opacity-80" />
                        </button>
                      </div>

                      {/* Address & Bottle info */}
                      <div className="text-[11px] text-slate-400 mt-2 space-y-1">
                        <p className="line-clamp-1">{cust.address || 'Address not added'}</p>
                        <div className="flex items-center gap-3 text-slate-300 font-mono text-[10px]">
                          <span>Rate: <strong>Rs {cust.rate || 120}</strong></span>
                          <span>•</span>
                          <span>Deposit: <strong>{cust.companyBottles || 4} bottles</strong></span>
                          <span>•</span>
                          <span>Invoices: <strong>{custBills.length}</strong></span>
                        </div>
                      </div>

                      {/* Summary Box */}
                      <div className="mt-3 p-2.5 rounded-xl bg-[#060D1A] border border-slate-800 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Total Invoiced:</span>
                          <span className="font-mono font-bold text-slate-100 text-sm">
                            Rs {computedTotalBilled.toLocaleString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Total Collected:</span>
                          <span className="font-mono font-bold text-emerald-400 text-sm">
                            Rs {custTotalPaid.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 pt-2 border-t border-[#142646]">
                      <button
                        type="button"
                        onClick={() => openEditPaymentModal(cust, computedTotalBilled, custTotalPaid)}
                        className="flex-1 py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-950/40 cursor-pointer transition-all active:scale-95"
                        title="Edit amount paid or mark Paid/Unpaid"
                      >
                        <Edit3 className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                        <span>Edit Payment</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPaymentCustomer(cust);
                          setCustPayAmount(hasBaqaya ? currentBaqaya : '');
                        }}
                        className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer active:scale-95"
                        title="Quick record new payment"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>+ Record Pay</span>
                      </button>

                      {custBills.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onSelectBill(custBills[0])}
                          className="py-1.5 px-2.5 rounded-xl bg-[#112340] hover:bg-[#183460] text-sky-300 border border-[#1E3B6A] text-xs font-semibold cursor-pointer"
                          title="View latest invoice in editor"
                        >
                          Invoice
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: WATER SUPPLIER / PLANT LEDGER
         ========================================================================= */}
      {activeTab === 'vendor' && (
        <div className="space-y-4">
          {/* Supplier Rate Card with Edit Button */}
          <div className="p-4 rounded-2xl bg-[#091528] border border-[#182E54] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base text-white">
                  {vendorSettings.name}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-950 text-indigo-300 border border-indigo-700/60 font-bold">
                  Water Supplier / RO Plant
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Supplier refill purchase costs, payments made, and outstanding payable balance.
              </p>
            </div>

            {/* Supplier Rate Pill & Edit Button */}
            <div className="flex items-center gap-3">
              <div className="px-3.5 py-2 rounded-xl bg-[#060D1A] border border-[#1D3B6B] text-center">
                <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                  Purchase Cost Rate:
                </span>
                <span className="font-mono font-black text-white text-base">
                  Rs {vendorSettings.defaultCostRate} <span className="text-xs font-sans text-slate-400">/ 19L Bottle</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsEditingVendorRate(true)}
                className="px-3 py-2 rounded-xl bg-[#142A4F] hover:bg-[#1E3E74] text-sky-300 border border-[#21437E] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Rate</span>
              </button>

              <button
                type="button"
                onClick={() => setShowVendorForm(!showVendorForm)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+ New Refill Entry</span>
              </button>

              <button
                type="button"
                onClick={handleShareVendorKhata}
                className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                title="Share Supplier Summary on WhatsApp"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Edit Supplier Rate Form */}
          {isEditingVendorRate && (
            <form onSubmit={handleSaveVendorRate} className="p-4 rounded-2xl bg-[#0C1B33] border border-sky-500/50 space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between pb-2 border-b border-slate-700">
                <span className="text-xs font-bold text-sky-300 uppercase">
                  Edit Supplier Details & Purchase Cost Rate
                </span>
                <button
                  type="button"
                  onClick={() => setIsEditingVendorRate(false)}
                  className="text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Supplier / RO Plant Name:</label>
                  <input
                    type="text"
                    value={vendorNameInput}
                    onChange={(e) => setVendorNameInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white focus:border-sky-400 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">
                    19L Bottle Refill Rate (Cost per bottle in Rs):
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono">Rs</span>
                    <input
                      type="number"
                      min="1"
                      value={vendorRateInput}
                      onChange={(e) => setVendorRateInput(Number(e.target.value))}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white font-mono font-bold focus:border-sky-400 outline-none"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingVendorRate(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs"
                >
                  Save New Rate
                </button>
              </div>
            </form>
          )}

          {/* New Refill Purchase Entry Form */}
          {showVendorForm && (
            <form onSubmit={handleSubmitVendorPurchase} className="p-4 rounded-2xl bg-[#0C1B33] border border-indigo-500/50 space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between pb-2 border-b border-slate-700">
                <span className="text-xs font-bold text-indigo-300 uppercase flex items-center gap-1.5">
                  <PlusCircle className="w-4 h-4" />
                  <span>Record Water Refill & Supplier Payment</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowVendorForm(false)}
                  className="text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {/* Date */}
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Date:</label>
                  <input
                    type="date"
                    value={refillDate}
                    onChange={(e) => setRefillDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white font-mono focus:border-indigo-400 outline-none"
                    required
                  />
                </div>

                {/* Bottles Count */}
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Bottles Refilled Count:</label>
                  <input
                    type="number"
                    min="1"
                    value={refillBottles}
                    onChange={(e) => setRefillBottles(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="100"
                    className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white font-mono font-bold focus:border-indigo-400 outline-none"
                    required
                  />
                </div>

                {/* Rate per bottle */}
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Purchase Rate (Rs / Bottle):</label>
                  <input
                    type="number"
                    min="1"
                    value={refillRate}
                    onChange={(e) => setRefillRate(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white font-mono font-bold focus:border-indigo-400 outline-none"
                    required
                  />
                </div>

                {/* Total Cost Display (Auto) */}
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Total Cost (Auto):</label>
                  <div className="px-3 py-2 rounded-xl bg-[#060D1A] border border-slate-700 text-white font-mono font-black text-sm">
                    Rs {((Number(refillBottles) || 0) * (Number(refillRate) || 0)).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Payment Given and Due */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Amount Paid to Supplier (Rs):</label>
                  <input
                    type="number"
                    min="0"
                    value={refillPaid}
                    onChange={(e) => setRefillPaid(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="e.g. 2500"
                    className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-emerald-400 font-mono font-bold focus:border-indigo-400 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Remaining Balance Due (Rs):</label>
                  <div className="px-3 py-2 rounded-xl bg-[#060D1A] border border-slate-700 font-mono font-black text-sm text-rose-400">
                    Rs {Math.max(
                      0,
                      (Number(refillBottles) || 0) * (Number(refillRate) || 0) - (Number(refillPaid) || 0)
                    ).toLocaleString()}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Payment Method:</label>
                  <select
                    value={refillMode}
                    onChange={(e) => setRefillMode(e.target.value as VendorPurchase['paymentMode'])}
                    className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white focus:border-indigo-400 outline-none"
                  >
                    <option value="Cash">Cash</option>
                    <option value="NayaPay">NayaPay (03338811797)</option>
                    <option value="Bank Transfer">Bank Transfer / Online</option>
                    <option value="EasyPaisa">EasyPaisa</option>
                    <option value="JazzCash">JazzCash</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold text-xs">Notes / Reference (Optional):</label>
                <input
                  type="text"
                  value={refillNotes}
                  onChange={(e) => setRefillNotes(e.target.value)}
                  placeholder="e.g. 100 bottles refill payment given, remaining balance pending"
                  className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white text-xs focus:border-indigo-400 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowVendorForm(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
                >
                  Save Refill Entry
                </button>
              </div>
            </form>
          )}

          {/* Supplier Purchases Log Table */}
          <div className="rounded-2xl bg-[#091528] border border-[#172D52] overflow-hidden">
            <div className="p-3.5 border-b border-[#142646] flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Water Refill & Supplier Entries ({vendorPurchases.length})
              </span>
              <span className="text-xs font-mono text-slate-400">
                Total Outstanding Payable: <strong className="text-rose-400">Rs {vendorTotals.totalRemainingDue.toLocaleString()}</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-200">
                <thead className="bg-[#060D1A] text-slate-400 font-semibold border-b border-slate-800 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Bottles</th>
                    <th className="py-2.5 px-3">Cost Rate</th>
                    <th className="py-2.5 px-3">Total Cost</th>
                    <th className="py-2.5 px-3">Amount Paid</th>
                    <th className="py-2.5 px-3">Balance Due</th>
                    <th className="py-2.5 px-3">Method</th>
                    <th className="py-2.5 px-3">Notes</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {vendorPurchases.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-slate-500 text-xs font-sans">
                        No supplier refill entries recorded yet. Click "+ New Refill Entry" above.
                      </td>
                    </tr>
                  ) : (
                    vendorPurchases.map((vp) => (
                      <tr key={vp.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-2.5 px-3 font-sans text-slate-300">
                          {formatDateDisplay(vp.date)}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-white">
                          {vp.bottlesCount}
                        </td>
                        <td className="py-2.5 px-3 text-slate-300">
                          Rs {vp.ratePerBottle}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-white">
                          Rs {vp.totalCost.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-emerald-400">
                          Rs {vp.amountPaid.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-bold">
                          <span className={vp.balanceDue > 0 ? 'text-rose-400' : 'text-slate-400'}>
                            Rs {vp.balanceDue.toLocaleString()}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-sans">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {vp.paymentMode}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-sans text-slate-400 text-[11px] max-w-[200px] truncate">
                          {vp.notes || '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-sans">
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Delete this entry (${vp.bottlesCount} bottles - Rs ${vp.totalCost})?`)) {
                                onDeleteVendorPurchase(vp.id);
                              }
                            }}
                            className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: PROFIT & LOSS / CASH FLOW STATEMENT
         ========================================================================= */}
      {activeTab === 'profit' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Revenue vs Cost Statement */}
            <div className="p-4 rounded-2xl bg-[#091528] border border-[#172D52] space-y-3">
              <h3 className="font-bold text-sm text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-4 h-4" />
                <span>Overall Business Profit Calculation</span>
              </h3>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400 font-sans">Total Customer Sales (Invoiced):</span>
                  <span className="font-bold text-white text-sm">
                    Rs {customerTotals.totalCustomerBilled.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-800 text-rose-300">
                  <span className="text-slate-400 font-sans">Total Water Purchase Cost (Supplier):</span>
                  <span className="font-bold text-sm">
                    - Rs {vendorTotals.totalCost.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between py-2.5 bg-[#060D1A] px-3 rounded-xl border border-slate-800 text-emerald-400">
                  <span className="font-sans font-bold text-xs uppercase tracking-wide">
                    Gross Profit Margin:
                  </span>
                  <span className="font-black text-base">
                    Rs {grossProfit.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Cash in Hand Statement */}
            <div className="p-4 rounded-2xl bg-[#091528] border border-[#172D52] space-y-3">
              <h3 className="font-bold text-sm text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-4 h-4" />
                <span>Cash Flow & Liquid Balance</span>
              </h3>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400 font-sans">Total Cash Collected (Customers):</span>
                  <span className="font-bold text-emerald-400 text-sm">
                    + Rs {customerTotals.totalCustomerPaid.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-800 text-rose-300">
                  <span className="text-slate-400 font-sans">Total Cash Paid to Supplier:</span>
                  <span className="font-bold text-sm">
                    - Rs {vendorTotals.totalPaid.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between py-2.5 bg-[#060D1A] px-3 rounded-xl border border-slate-800 text-sky-400">
                  <span className="font-sans font-bold text-xs uppercase tracking-wide">
                    Net Cash In Hand:
                  </span>
                  <span className="font-black text-base">
                    Rs {netCashFlow.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Customer Payment Modal */}
      {paymentCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#0B172E] border border-[#1C3662] w-full max-w-md rounded-2xl shadow-2xl p-4 sm:p-5 text-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700">
              <div>
                <h3 className="font-bold text-base text-white">
                  Record Customer Payment
                </h3>
                <span className="text-xs text-slate-400 font-sans">
                  Customer: <strong>{paymentCustomer.name}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPaymentCustomer(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitCustomerPayment} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Payment Amount Received (Rs):</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono">Rs</span>
                  <input
                    type="number"
                    min="1"
                    value={custPayAmount}
                    onChange={(e) => setCustPayAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="500"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-emerald-400 font-mono font-bold text-base focus:border-emerald-400 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Payment Method:</label>
                <select
                  value={custPayMode}
                  onChange={(e) => setCustPayMode(e.target.value as CashTransaction['paymentMode'])}
                  className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white focus:border-sky-400 outline-none"
                >
                  <option value="Cash">Cash</option>
                  <option value="NayaPay">NayaPay (03338811797)</option>
                  <option value="Bank Transfer">Bank Transfer / Online</option>
                  <option value="EasyPaisa">EasyPaisa</option>
                  <option value="JazzCash">JazzCash</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Notes / Reference (Optional):</label>
                <input
                  type="text"
                  value={custPayNotes}
                  onChange={(e) => setCustPayNotes(e.target.value)}
                  placeholder="e.g. Received partial payment, balance cleared"
                  className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white text-xs focus:border-sky-400 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setPaymentCustomer(null)}
                  className="px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                >
                  Save Payment Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dedicated Edit Customer Payment & Status Modal */}
      {editPaymentState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#0B172E] border border-amber-500/50 w-full max-w-lg rounded-2xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40 shadow-sm">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">
                    Edit Payment & Ledger Status
                  </h3>
                  <span className="text-xs text-slate-400 font-sans">
                    Customer: <strong className="text-sky-300">{editPaymentState.customer.name}</strong>
                    {editPaymentState.customer.phone ? ` • ${editPaymentState.customer.phone}` : ''}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditPaymentState(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditedPayment} className="space-y-4 text-xs">
              {/* Quick 1-Click Status Toggles */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5 uppercase text-[10.5px] tracking-wider">
                  Quick 1-Click Payment Status:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditPaymentState((prev) =>
                        prev ? { ...prev, amountPaid: prev.totalBilled } : null
                      );
                    }}
                    className={`py-2 px-2.5 rounded-xl border font-bold text-xs flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      editPaymentState.amountPaid >= editPaymentState.totalBilled && editPaymentState.totalBilled > 0
                        ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-950/50'
                        : 'bg-[#060D1A] text-emerald-400 border-emerald-900/60 hover:bg-emerald-950/30'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Paid in Full</span>
                    </span>
                    <span className="text-[10px] opacity-80 font-mono font-normal">
                      Rs {editPaymentState.totalBilled} (Due: 0)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditPaymentState((prev) =>
                        prev ? { ...prev, amountPaid: 0 } : null
                      );
                    }}
                    className={`py-2 px-2.5 rounded-xl border font-bold text-xs flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      editPaymentState.amountPaid === 0
                        ? 'bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-950/50'
                        : 'bg-[#060D1A] text-rose-400 border-rose-900/60 hover:bg-rose-950/30'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Not Paid</span>
                    </span>
                    <span className="text-[10px] opacity-80 font-mono font-normal">
                      Unpaid (Rs 0 Paid)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const half = Math.round(editPaymentState.totalBilled / 2);
                      setEditPaymentState((prev) =>
                        prev ? { ...prev, amountPaid: half } : null
                      );
                    }}
                    className={`py-2 px-2.5 rounded-xl border font-bold text-xs flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      editPaymentState.amountPaid > 0 && editPaymentState.amountPaid < editPaymentState.totalBilled
                        ? 'bg-amber-600 text-white border-amber-400 shadow-md shadow-amber-950/50'
                        : 'bg-[#060D1A] text-amber-400 border-amber-900/60 hover:bg-amber-950/30'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Partial Paid</span>
                    </span>
                    <span className="text-[10px] opacity-80 font-mono font-normal">
                      50% (Rs {Math.round(editPaymentState.totalBilled / 2)})
                    </span>
                  </button>
                </div>
              </div>

              {/* Editable Total Invoiced & Amount Paid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">
                    Total Invoiced (Bill Amount):
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono">Rs</span>
                    <input
                      type="number"
                      min="0"
                      value={editPaymentState.totalBilled}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setEditPaymentState((prev) => prev ? { ...prev, totalBilled: val } : null);
                      }}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white font-mono font-bold text-sm focus:border-amber-400 outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">
                    Amount Paid by Customer (Rs):
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono">Rs</span>
                    <input
                      type="number"
                      min="0"
                      value={editPaymentState.amountPaid}
                      onChange={(e) => {
                        const val = e.target.value === '' ? 0 : Number(e.target.value);
                        setEditPaymentState((prev) => prev ? { ...prev, amountPaid: val } : null);
                      }}
                      placeholder="e.g. 500"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#060D1A] border border-[#1A345C] text-emerald-400 font-mono font-bold text-base focus:border-emerald-400 outline-none"
                      required
                    />
                  </div>
                  <span className="text-[10.5px] text-slate-400 mt-1 block">
                    Type whatever amount customer paid (e.g. 500).
                  </span>
                </div>
              </div>

              {/* Live Accounting Summary Card */}
              <div className="p-3.5 rounded-xl bg-[#060D1A] border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 font-sans">Total Billed:</span>
                  <span className="text-white font-bold">Rs {editPaymentState.totalBilled.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono text-emerald-400">
                  <span className="text-slate-400 font-sans">Paid Amount:</span>
                  <span className="font-bold">- Rs {editPaymentState.amountPaid.toLocaleString()}</span>
                </div>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300 font-bold text-xs uppercase tracking-wider">
                    Balance Due (Remaining Baqaya):
                  </span>
                  <span className={`font-mono text-base font-black ${
                    Math.max(0, editPaymentState.totalBilled - editPaymentState.amountPaid) === 0
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}>
                    Rs {Math.max(0, editPaymentState.totalBilled - editPaymentState.amountPaid).toLocaleString()}
                  </span>
                </div>
                <div className="pt-1 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Resulting Status:</span>
                  <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] uppercase font-mono tracking-wider ${
                    editPaymentState.amountPaid >= editPaymentState.totalBilled && editPaymentState.totalBilled > 0
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                      : editPaymentState.amountPaid === 0
                      ? 'bg-rose-950 text-rose-300 border border-rose-700'
                      : 'bg-amber-950 text-amber-300 border border-amber-700'
                  }`}>
                    {editPaymentState.amountPaid >= editPaymentState.totalBilled && editPaymentState.totalBilled > 0
                      ? 'PAID IN FULL'
                      : editPaymentState.amountPaid === 0
                      ? 'UNPAID (NOT PAID)'
                      : 'PARTIAL PAYMENT'}
                  </span>
                </div>
              </div>

              {/* Payment Method & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Payment Mode:</label>
                  <select
                    value={editPaymentState.paymentMode}
                    onChange={(e) => {
                      const mode = e.target.value as CashTransaction['paymentMode'];
                      setEditPaymentState((prev) => prev ? { ...prev, paymentMode: mode } : null);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white focus:border-amber-400 outline-none"
                  >
                    <option value="Cash">Cash</option>
                    <option value="NayaPay">NayaPay (03338811797)</option>
                    <option value="Bank Transfer">Bank Transfer / Online</option>
                    <option value="EasyPaisa">EasyPaisa</option>
                    <option value="JazzCash">JazzCash</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Notes / Remarks (Optional):</label>
                  <input
                    type="text"
                    value={editPaymentState.notes}
                    onChange={(e) => {
                      const n = e.target.value;
                      setEditPaymentState((prev) => prev ? { ...prev, notes: n } : null);
                    }}
                    placeholder="e.g. Saqib paid 500 cash, balance due"
                    className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1A345C] text-white text-xs focus:border-amber-400 outline-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditPaymentState(null)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer shadow-lg shadow-amber-950/40 flex items-center gap-1.5 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4 text-slate-950" />
                  <span>Save Payment Update</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
