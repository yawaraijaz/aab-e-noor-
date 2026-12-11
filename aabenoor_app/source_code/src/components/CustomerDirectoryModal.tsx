import React, { useState } from 'react';
import { SavedCustomer } from '../types';
import { X, Search, Plus, Phone, MapPin, User, Check, Edit2, Trash2, FileText } from 'lucide-react';

interface CustomerDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  customers: SavedCustomer[];
  onAddOrUpdateCustomer: (customer: SavedCustomer) => void;
  onDeleteCustomer: (id: string) => void;
  onStartBillForCustomer: (customer: SavedCustomer) => void;
}

export const CustomerDirectoryModal: React.FC<CustomerDirectoryModalProps> = ({
  isOpen,
  onClose,
  customers,
  onAddOrUpdateCustomer,
  onDeleteCustomer,
  onStartBillForCustomer,
}) => {
  const [search, setSearch] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [rate, setRate] = useState(120);
  const [companyBottles, setCompanyBottles] = useState(4);
  const [clientOwnBottles, setClientOwnBottles] = useState(2);

  const resetForm = () => {
    setName('');
    setPhone('');
    setAddress('');
    setRate(120);
    setCompanyBottles(4);
    setClientOwnBottles(2);
    setIsEditing(false);
    setEditingId(null);
  };

  const handleEditClick = (c: SavedCustomer) => {
    setName(c.name);
    setPhone(c.phone);
    setAddress(c.address);
    setRate(c.rate || 120);
    setCompanyBottles(c.companyBottles || 0);
    setClientOwnBottles(c.clientOwnBottles || 0);
    setEditingId(c.id);
    setIsEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Customer name is required.');
      return;
    }

    const updated: SavedCustomer = {
      id: editingId || 'cust-' + Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      rate: Number(rate) || 120,
      companyBottles: Number(companyBottles) || 0,
      clientOwnBottles: Number(clientOwnBottles) || 0,
      totalBaqaya: 0,
    };

    onAddOrUpdateCustomer(updated);
    resetForm();
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.toLowerCase().includes(search.toLowerCase()) ||
      c.address.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#0B1527] border border-[#1C355E] w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col text-slate-100 overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#182E54] flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Customer Directory</span>
              <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                {customers.length} Customers
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage recurring client contact information, special rates, and bottle deposits
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* New / Edit Customer Toggle Card */}
          {isEditing ? (
            <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-[#091528] border border-sky-500/40 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-[#1B3560]">
                <h4 className="text-xs font-bold text-sky-300 uppercase">
                  {editingId ? 'Edit Customer Information' : 'Add New Customer'}
                </h4>
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  ✕ Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Asif Traders / Tariq Mehmood"
                    className="w-full px-3 py-2 rounded-lg bg-[#071120] border border-[#1C3662] text-xs text-white outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Contact Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0300 1234567"
                    className="w-full px-3 py-2 rounded-lg bg-[#071120] border border-[#1C3662] text-xs text-white font-mono outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Delivery Address / Location
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Suite 204, Block 13-D, Gulshan-e-Iqbal, Karachi"
                  className="w-full px-3 py-2 rounded-lg bg-[#071120] border border-[#1C3662] text-xs text-white outline-none focus:border-sky-400"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase mb-1">
                    Rate (Rs/Bottle)
                  </label>
                  <input
                    type="number"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#071120] border border-[#1C3662] text-xs text-white font-mono outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase mb-1 truncate">
                    Plant Bottles (Deposit)
                  </label>
                  <input
                    type="number"
                    value={companyBottles}
                    onChange={(e) => setCompanyBottles(Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#071120] border border-[#1C3662] text-xs text-white font-mono outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase mb-1 truncate">
                    Client Own Bottles
                  </label>
                  <input
                    type="number"
                    value={clientOwnBottles}
                    onChange={(e) => setClientOwnBottles(Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#071120] border border-[#1C3662] text-xs text-white font-mono outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Customer</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customer by name, phone or address..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#071120] border border-[#1C3662] text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400"
                />
              </div>

              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Customer</span>
              </button>
            </div>
          )}

          {/* Customer Cards List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {filtered.length === 0 ? (
              <div className="col-span-full py-8 text-center text-slate-400 text-xs">
                No customers found. Click "+ Add Customer" above to add new customers.
              </div>
            ) : (
              filtered.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-xl bg-[#091528] border border-[#193258] hover:border-sky-500/40 transition-all flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-white text-sm flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        <span>{c.name}</span>
                      </div>
                      <span className="font-mono text-xs font-bold text-sky-300 bg-sky-950 px-2 py-0.5 rounded-md border border-sky-800 shrink-0">
                        Rs {c.rate}/Bot
                      </span>
                    </div>

                    {c.phone && (
                      <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                        <Phone className="w-3 h-3 text-emerald-400" />
                        <span className="font-mono">{c.phone}</span>
                      </div>
                    )}

                    {c.address && (
                      <div className="text-xs text-slate-400 flex items-start gap-1.5 mt-0.5">
                        <MapPin className="w-3 h-3 text-amber-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{c.address}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2 pt-2 border-t border-[#162C4E]">
                      <span>
                        Deposit Bottles: <strong className="text-amber-300 font-mono">{c.companyBottles}</strong>
                      </span>
                      <span>·</span>
                      <span>
                        Client Own: <strong className="text-sky-300 font-mono">{c.clientOwnBottles}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#162C4E]">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleEditClick(c)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Edit Customer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete "${c.name}"?`)) {
                            onDeleteCustomer(c.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                        title="Delete Customer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onStartBillForCustomer(c);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Create Invoice</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
