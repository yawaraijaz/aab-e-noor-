import React from 'react';
import { Droplet, BookOpen, Users, Settings, Share2, Printer, Plus, LogOut } from 'lucide-react';

interface HeaderProps {
  onNewBill: () => void;
  onOpenHistory: () => void;
  onOpenCustomers: () => void;
  onOpenSettings: () => void;
  onPrint: () => void;
  onShareWhatsApp: () => void;
  onLogout?: () => void;
  totalBaqaya: number;
}

export const Header: React.FC<HeaderProps> = ({
  onNewBill,
  onOpenHistory,
  onOpenCustomers,
  onOpenSettings,
  onPrint,
  onShareWhatsApp,
  onLogout,
  totalBaqaya,
}) => {
  return (
    <header className="bg-[#071120] border-b border-[#13233E] text-white sticky top-0 z-40 no-print w-full max-w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-4 w-full">
        {/* Zone 1: Brand element */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-md shadow-sky-900/30">
            <Droplet className="w-4 h-4 sm:w-5 sm:h-5 text-white fill-white" />
          </div>
          <div>
            <span className="text-sm sm:text-base font-bold tracking-tight text-white block leading-none font-sans">
              Aab-e-Noor Water
            </span>
            <span className="text-[9px] sm:text-[10px] text-sky-400 font-medium block mt-0.5">
              19L Delivery & Invoicing
            </span>
          </div>
        </div>

        {/* Zone 2: Navigation Links (Shown on large desktop screens to prevent overflow on laptops/tablets) */}
        <nav className="hidden xl:flex items-center gap-4 text-xs font-semibold text-slate-300">
          <button
            type="button"
            onClick={onNewBill}
            className="flex items-center gap-1.5 hover:text-sky-300 transition-colors whitespace-nowrap cursor-pointer py-1"
          >
            <Plus className="w-3.5 h-3.5 text-sky-400" />
            <span>New Invoice</span>
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 hover:text-sky-300 transition-colors whitespace-nowrap cursor-pointer py-1"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Invoices & Ledger</span>
            {totalBaqaya > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-mono border border-rose-500/30">
                Rs {totalBaqaya} Due
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCustomers}
            className="flex items-center gap-1.5 hover:text-sky-300 transition-colors whitespace-nowrap cursor-pointer py-1"
          >
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>Customers</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 hover:text-sky-300 transition-colors whitespace-nowrap cursor-pointer py-1"
          >
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            <span>Plant Settings</span>
          </button>
        </nav>

        {/* Zone 3: Primary Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onShareWhatsApp}
            className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-all flex items-center gap-1.5 shadow-md shadow-emerald-950/40 cursor-pointer shrink-0"
            title="Send invoice breakdown directly to customer WhatsApp"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-bold text-slate-200 bg-[#122442] hover:bg-[#1A335E] border border-[#234277] rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            title="Print invoice or save as PDF"
          >
            <Printer className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Print</span>
          </button>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-lg bg-slate-800/80 hover:bg-rose-950/60 text-slate-300 hover:text-rose-400 border border-slate-700/60 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold shrink-0"
              title="Logout from Billing System"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden md:inline">Logout</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigation Submenu for Screens < xl (Laptops, Tablets, and Mobile) */}
      <div className="xl:hidden flex items-center justify-around border-t border-[#13233E] px-2 py-1.5 text-[11px] sm:text-xs bg-[#060D1A] text-slate-300 w-full overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={onNewBill}
          className="p-1 text-sky-400 font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3 h-3" />
          <span>New Bill</span>
        </button>
        <button
          type="button"
          onClick={onOpenHistory}
          className="p-1 hover:text-white font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <BookOpen className="w-3 h-3 text-amber-400" />
          <span>Ledger</span>
          {totalBaqaya > 0 && (
            <span className="ml-0.5 px-1 rounded-full bg-rose-500/20 text-rose-300 text-[9px] font-mono">
              Due
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onOpenCustomers}
          className="p-1 hover:text-white font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Users className="w-3 h-3 text-emerald-400" />
          <span>Customers</span>
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="p-1 hover:text-white font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Settings className="w-3 h-3 text-slate-400" />
          <span>Settings</span>
        </button>
      </div>
    </header>
  );
};
