import React, { useState } from 'react';
import { WaterBill } from '../types';
import { X, Check, Droplet } from 'lucide-react';

interface PlantSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBill: WaterBill;
  onSaveSettings: (settings: Partial<WaterBill>) => void;
}

export const PlantSettingsModal: React.FC<PlantSettingsModalProps> = ({
  isOpen,
  onClose,
  currentBill,
  onSaveSettings,
}) => {
  const [companyName, setCompanyName] = useState(currentBill.companyName || 'Aab-e-Noor');
  const [companyTagline, setCompanyTagline] = useState(currentBill.companyTagline || 'Pure Water, Better Life.');
  const [freeDeliveryPhone, setFreeDeliveryPhone] = useState(currentBill.freeDeliveryPhone || '0333-8811797');
  const [whatsappPhone, setWhatsappPhone] = useState(currentBill.whatsappPhone || '0334-0139611');
  const [defaultRate, setDefaultRate] = useState(currentBill.ratePerBottle || 120);
  const [notes, setNotes] = useState(currentBill.notes || 'Please return empty bottles to the delivery executive. Thank you!');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      companyName,
      companyTagline,
      freeDeliveryPhone,
      whatsappPhone,
      ratePerBottle: Number(defaultRate) || 120,
      notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#0B1527] border border-[#1C355E] w-full max-w-xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col text-slate-100 overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#182E54] flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Droplet className="w-5 h-5 text-sky-400" />
              <span>Plant & Business Settings</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Customize your plant brand name, hotline numbers, and default bottle rates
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

        {/* Settings Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Water Plant / Brand Name
            </label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Aab-e-Noor"
              className="w-full px-3 py-2.5 rounded-lg bg-[#071120] border border-[#1C3662] text-white outline-none focus:border-sky-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Tagline / Slogan
            </label>
            <input
              type="text"
              value={companyTagline}
              onChange={(e) => setCompanyTagline(e.target.value)}
              placeholder="e.g. Pure Water, Better Life."
              className="w-full px-3 py-2 rounded-lg bg-[#071120] border border-[#1C3662] text-white outline-none focus:border-sky-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                Free Delivery Contact Number
              </label>
              <input
                type="text"
                value={freeDeliveryPhone}
                onChange={(e) => setFreeDeliveryPhone(e.target.value)}
                placeholder="0333-8811797"
                className="w-full px-3 py-2 rounded-lg bg-[#071120] border border-[#1C3662] text-white font-mono outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                WhatsApp Order Number
              </label>
              <input
                type="text"
                value={whatsappPhone}
                onChange={(e) => setWhatsappPhone(e.target.value)}
                placeholder="0334-0139611"
                className="w-full px-3 py-2 rounded-lg bg-[#071120] border border-[#1C3662] text-white font-mono outline-none focus:border-sky-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Default Rate Per 19L Bottle (Rs)
            </label>
            <input
              type="number"
              min="10"
              value={defaultRate}
              onChange={(e) => setDefaultRate(Number(e.target.value) || 0)}
              placeholder="120"
              className="w-full px-3 py-2 rounded-lg bg-[#071120] border border-[#1C3662] text-white font-mono outline-none focus:border-sky-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Invoice Footer Note / Instructions
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Please return empty bottles to the delivery executive. Thank you!"
              className="w-full px-3 py-2 rounded-lg bg-[#071120] border border-[#1C3662] text-white outline-none focus:border-sky-400"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#182E54]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-md shadow-sky-950/40"
            >
              <Check className="w-4 h-4" />
              <span>Save Settings</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
