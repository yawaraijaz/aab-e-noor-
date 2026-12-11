import React, { useState } from 'react';
import { WaterBill, DeliveryEntry, SavedCustomer } from '../types';
import { Plus, Trash2, UserCheck, RefreshCw, Search, Hash } from 'lucide-react';

interface WaterBillFormProps {
  bill: WaterBill;
  onChange: (updated: WaterBill) => void;
  savedCustomers: SavedCustomer[];
  onSelectCustomer: (customer: SavedCustomer) => void;
  onResetBill: () => void;
  onOpenSearch?: () => void;
  onGenerateNextSerial?: () => string;
}

export const WaterBillForm: React.FC<WaterBillFormProps> = ({
  bill,
  onChange,
  savedCustomers,
  onSelectCustomer,
  onResetBill,
  onOpenSearch,
  onGenerateNextSerial,
}) => {
  const [showCustomerPicker, setShowCustomerPicker] = useState(false);
  const [showExtraSettings, setShowExtraSettings] = useState(false);

  const handleFieldChange = <K extends keyof WaterBill>(field: K, value: WaterBill[K]) => {
    onChange({
      ...bill,
      [field]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDeliveryChange = (id: string, field: keyof DeliveryEntry, val: string | number) => {
    const updatedDeliveries = bill.deliveries.map((del) => {
      if (del.id === id) {
        return {
          ...del,
          [field]: field === 'bottles' ? (Number(val) || 0) : val,
        };
      }
      return del;
    });
    handleFieldChange('deliveries', updatedDeliveries);
  };

  const handleAddDelivery = (bottlesCount = 2) => {
    const today = new Date().toISOString().split('T')[0];
    const newEntry: DeliveryEntry = {
      id: 'del-' + Date.now(),
      date: today,
      bottles: bottlesCount,
      emptyReturned: bottlesCount,
    };
    handleFieldChange('deliveries', [...bill.deliveries, newEntry]);
  };

  const handleRemoveDelivery = (id: string) => {
    handleFieldChange(
      'deliveries',
      bill.deliveries.filter((d) => d.id !== id)
    );
  };

  return (
    <div className="w-full bg-[#0B1527] border border-[#172A4E] rounded-2xl p-4 sm:p-6 shadow-xl text-slate-100">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1A315A] mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Invoice Details
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure customer delivery details and bottle accounts
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-[#112445] hover:bg-[#193564] text-amber-300 border border-amber-500/35 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Search saved invoices & view bill"
            >
              <Search className="w-3.5 h-3.5 text-amber-400" />
              <span>Search Invoice</span>
            </button>
          )}

          {savedCustomers.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCustomerPicker(!showCustomerPicker)}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-[#142A50] hover:bg-[#1C3B72] text-sky-300 border border-[#224480] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Select Customer</span>
            </button>
          )}

          <button
            type="button"
            onClick={onResetBill}
            title="Create New Blank Invoice (Auto Next Serial)"
            className="p-1.5 rounded-lg bg-[#142A50] hover:bg-[#1C3B72] text-slate-400 hover:text-white border border-[#224480] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Customer Picker Dropdown */}
      {showCustomerPicker && (
        <div className="mb-5 p-3 rounded-xl bg-[#0F203C] border border-sky-500/30 animate-fadeIn">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-sky-300 uppercase tracking-wide">
              Saved Customers Directory
            </span>
            <button
              onClick={() => setShowCustomerPicker(false)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              ✕ Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
            {savedCustomers.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onSelectCustomer(c);
                  setShowCustomerPicker(false);
                }}
                className="text-left p-2 rounded-lg bg-[#142646] hover:bg-sky-950 border border-slate-700 hover:border-sky-500/50 transition-colors text-xs cursor-pointer group"
              >
                <div className="font-semibold text-white group-hover:text-sky-300">
                  {c.name}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{c.address || c.phone}</div>
                <div className="text-[10px] text-sky-400/90 mt-0.5">
                  Deposit Bottles: {c.companyBottles} · Rate: Rs {c.rate}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Form Fields */}
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        {/* AUTO SERIAL INVOICE NO. STRIP */}
        <div className="p-3 rounded-xl bg-[#081324] border border-[#1A335B] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
              <Hash className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  Invoice Serial No.
                </span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/50">
                  Auto Serial
                </span>
              </div>
              <span className="text-[10px] text-slate-400 block">
                Har naye bill par khud agla serial number generate hota hai
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={bill.billNumber}
              onChange={(e) => handleFieldChange('billNumber', e.target.value)}
              placeholder="AEN-1001"
              className="w-32 sm:w-36 px-3 py-1.5 rounded-lg bg-[#0C1B33] border border-[#214174] focus:border-sky-400 text-sky-300 font-mono font-bold text-sm outline-none text-center"
            />
            {onGenerateNextSerial && (
              <button
                type="button"
                onClick={() => handleFieldChange('billNumber', onGenerateNextSerial())}
                title="Generate next automatic serial number"
                className="px-2.5 py-1.5 rounded-lg bg-[#122647] hover:bg-[#1A3665] text-sky-300 border border-[#22467E] text-[11px] font-semibold cursor-pointer whitespace-nowrap"
              >
                Next #
              </button>
            )}
          </div>
        </div>

        {/* CUSTOMER NAME */}
        <div>
          <label className="block text-xs font-bold tracking-wider text-slate-300 uppercase mb-1.5">
            CUSTOMER NAME
          </label>
          <input
            type="text"
            value={bill.customerName}
            onChange={(e) => handleFieldChange('customerName', e.target.value)}
            placeholder="e.g. Tariq Mehmood / Ahmed Brothers"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#081324] border border-[#1A335B] focus:border-sky-400 focus:ring-1 focus:ring-sky-400 text-white placeholder-slate-500 text-sm font-medium outline-none transition-all"
          />
        </div>

        {/* CUSTOMER ADDRESS */}
        <div>
          <label className="block text-xs font-bold tracking-wider text-slate-300 uppercase mb-1.5">
            DELIVERY ADDRESS
          </label>
          <input
            type="text"
            value={bill.customerAddress}
            onChange={(e) => handleFieldChange('customerAddress', e.target.value)}
            placeholder="e.g. House 42, Block 13-D, Gulshan-e-Iqbal, Karachi"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#081324] border border-[#1A335B] focus:border-sky-400 focus:ring-1 focus:ring-sky-400 text-white placeholder-slate-500 text-sm font-medium outline-none transition-all"
          />
        </div>

        {/* 2-Column: CONTACT NO & RATE (RS PER BOTTLE) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold tracking-wider text-slate-300 uppercase mb-1.5">
              CONTACT NUMBER
            </label>
            <input
              type="text"
              value={bill.contactNo}
              onChange={(e) => handleFieldChange('contactNo', e.target.value)}
              placeholder="0300 1234567"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#081324] border border-[#1A335B] focus:border-sky-400 focus:ring-1 focus:ring-sky-400 text-white placeholder-slate-500 text-sm font-mono outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold tracking-wider text-slate-300 uppercase mb-1.5">
              RATE PER BOTTLE (RS)
            </label>
            <input
              type="number"
              min="0"
              value={bill.ratePerBottle}
              onChange={(e) => handleFieldChange('ratePerBottle', Number(e.target.value) || 0)}
              placeholder="120"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#081324] border border-[#1A335B] focus:border-sky-400 focus:ring-1 focus:ring-sky-400 text-white placeholder-slate-500 text-sm font-mono outline-none transition-all"
            />
          </div>
        </div>

        {/* 2-Column: COMPANY BOTTLES & CLIENT OWN BOTTLE */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold tracking-wider text-slate-300 uppercase mb-1.5 truncate">
              COMPANY BOTTLES (DEPOSIT)
            </label>
            <input
              type="number"
              min="0"
              value={bill.companyBottles}
              onChange={(e) => handleFieldChange('companyBottles', Number(e.target.value) || 0)}
              placeholder="4"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#081324] border border-[#1A335B] focus:border-sky-400 focus:ring-1 focus:ring-sky-400 text-white placeholder-slate-500 text-sm font-mono outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold tracking-wider text-slate-300 uppercase mb-1.5 truncate">
              CLIENT OWN BOTTLES
            </label>
            <input
              type="number"
              min="0"
              value={bill.clientOwnBottles}
              onChange={(e) => handleFieldChange('clientOwnBottles', Number(e.target.value) || 0)}
              placeholder="2"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#081324] border border-[#1A335B] focus:border-sky-400 focus:ring-1 focus:ring-sky-400 text-white placeholder-slate-500 text-sm font-mono outline-none transition-all"
            />
          </div>
        </div>

        {/* PAYMENT STATUS TOGGLE */}
        <div className="pt-2">
          <label className="block text-xs font-bold tracking-wider text-slate-300 uppercase mb-2">
            PAYMENT STATUS
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleFieldChange('paymentStatus', 'unpaid')}
              className={`py-3 px-4 rounded-xl font-bold text-sm transition-all cursor-pointer border ${
                bill.paymentStatus === 'unpaid'
                  ? 'bg-rose-700 text-white border-rose-500 shadow-lg shadow-rose-950/50'
                  : 'bg-[#081324] text-slate-400 border-[#1A335B] hover:text-white hover:bg-[#10223E]'
              }`}
            >
              Unpaid / Due
            </button>

            <button
              type="button"
              onClick={() => handleFieldChange('paymentStatus', 'paid')}
              className={`py-3 px-4 rounded-xl font-bold text-sm transition-all cursor-pointer border ${
                bill.paymentStatus === 'paid'
                  ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-950/50'
                  : 'bg-[#081324] text-slate-400 border-[#1A335B] hover:text-white hover:bg-[#10223E]'
              }`}
            >
              Paid
            </button>
          </div>
        </div>

        {/* 2-Column: PAYMENT DATE & AMOUNT PAID (RS) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold tracking-wider text-slate-300 uppercase mb-1.5">
              PAYMENT DATE
            </label>
            <div className="relative">
              <input
                type="date"
                value={bill.paidDate}
                onChange={(e) => handleFieldChange('paidDate', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#081324] border border-[#1A335B] focus:border-sky-400 focus:ring-1 focus:ring-sky-400 text-white text-sm font-mono outline-none transition-all cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold tracking-wider text-slate-300 uppercase mb-1.5">
              AMOUNT PAID (RS)
            </label>
            <input
              type="number"
              min="0"
              value={bill.amountPaid}
              onChange={(e) => handleFieldChange('amountPaid', Number(e.target.value) || 0)}
              placeholder="500"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#081324] border border-[#1A335B] focus:border-sky-400 focus:ring-1 focus:ring-sky-400 text-white placeholder-slate-500 text-sm font-mono outline-none transition-all"
            />
          </div>
        </div>

        {/* DELIVERY ENTRIES TABLE */}
        <div className="pt-3 border-t border-[#172A4E]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <label className="block text-xs font-bold tracking-wider text-sky-300 uppercase">
                DELIVERY ENTRIES
              </label>
              <span className="text-[11px] text-slate-400">
                Log dates and number of bottles delivered
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleAddDelivery(2)}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Date</span>
              </button>
            </div>
          </div>

          {/* Quick preset buttons */}
          <div className="flex items-center gap-1.5 mb-3 flex-wrap">
            <span className="text-[10px] text-slate-400">Quick Add Today:</span>
            {[1, 2, 3, 4, 5].map((qty) => (
              <button
                key={qty}
                type="button"
                onClick={() => handleAddDelivery(qty)}
                className="px-2 py-0.5 text-[11px] font-mono font-medium rounded bg-[#102340] hover:bg-[#18345E] text-sky-200 border border-[#1F3D6C] transition-colors cursor-pointer"
              >
                +{qty} {qty === 1 ? 'Bottle' : 'Bottles'}
              </button>
            ))}
          </div>

          {/* Delivery Rows */}
          <div className="space-y-2">
            {bill.deliveries.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#081324] border border-dashed border-[#1C3660] text-center text-xs text-slate-400">
                No delivery entries recorded. Click "+ Add Date" above to add deliveries.
              </div>
            ) : (
              bill.deliveries.map((del, idx) => (
                <div
                  key={del.id}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-[#081324] border border-[#172D52] hover:border-[#21437A] transition-colors"
                >
                  <span className="text-xs font-mono font-bold text-slate-500 w-5 text-center">
                    {idx + 1}.
                  </span>

                  <div className="flex-1 min-w-[130px]">
                    <div className="relative">
                      <input
                        type="date"
                        value={del.date}
                        onChange={(e) => handleDeliveryChange(del.id, 'date', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0C1B33] border border-[#1E3A68] text-white text-xs font-mono outline-none focus:border-sky-400 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="w-20 sm:w-24">
                    <input
                      type="number"
                      min="1"
                      value={del.bottles}
                      onChange={(e) => handleDeliveryChange(del.id, 'bottles', e.target.value)}
                      placeholder="Qty"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#0C1B33] border border-[#1E3A68] text-white text-xs font-mono font-bold outline-none focus:border-sky-400 text-center"
                    />
                  </div>

                  <div className="w-20 text-right font-mono text-xs font-semibold text-sky-300">
                    Rs {(Number(del.bottles) || 0) * (Number(bill.ratePerBottle) || 0)}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveDelivery(del.id)}
                    title="Remove entry"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Collapsible: Previous Balance & Notes */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowExtraSettings(!showExtraSettings)}
            className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 font-semibold cursor-pointer"
          >
            <span>{showExtraSettings ? '▼ Hide Additional Fields' : '▶ Previous Balance & Invoice Settings'}</span>
          </button>

          {showExtraSettings && (
            <div className="mt-3 p-3.5 rounded-xl bg-[#091528] border border-[#1B3560] space-y-3 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Previous Balance (Rs)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bill.previousBalance}
                    onChange={(e) => handleFieldChange('previousBalance', Number(e.target.value) || 0)}
                    placeholder="0"
                    className="w-full px-3 py-1.5 rounded-lg bg-[#081324] border border-[#1A335B] text-white text-xs font-mono outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Invoice Number
                  </label>
                  <input
                    type="text"
                    value={bill.billNumber}
                    onChange={(e) => handleFieldChange('billNumber', e.target.value)}
                    placeholder="INV-1001"
                    className="w-full px-3 py-1.5 rounded-lg bg-[#081324] border border-[#1A335B] text-white text-xs font-mono outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Invoice Note / Terms
                </label>
                <input
                  type="text"
                  value={bill.notes}
                  onChange={(e) => handleFieldChange('notes', e.target.value)}
                  placeholder="Please return empty bottles to the delivery executive. Thank you!"
                  className="w-full px-3 py-1.5 rounded-lg bg-[#081324] border border-[#1A335B] text-white text-xs outline-none focus:border-sky-400"
                />
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};
