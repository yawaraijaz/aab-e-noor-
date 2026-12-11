import React from 'react';
import { Droplet, BookOpen, Users, Settings, Share2, Printer, Plus, LogOut, Wallet, FileText, RotateCcw, Search } from 'lucide-react';

interface HeaderProps {
  currentPage?: 'billing' | 'ledger';
  onNavigate?: (page: 'billing' | 'ledger') => void;
  onNewBill: () => void;
  onOpenHistory: () => void;
  onOpenCustomers: () => void;
  onOpenCashbook: () => void;
  onOpenSettings: () => void;
  onPrint: () => void;
  onShareWhatsApp: () => void;
  onLogout?: () => void;
  totalBaqaya: number;
  savedBillsCount?: number;
  isCloudConnected?: boolean;
  onResetAllData?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage = 'billing',
  onNavigate,
  onNewBill,
  onOpenHistory,
  onOpenCustomers,
  onOpenCashbook,
  onOpenSettings,
  onPrint,
  onShareWhatsApp,
  onLogout,
  totalBaqaya,
  savedBillsCount = 0,
  isCloudConnected = true,
  onResetAllData,
}) => {
  return (
    <header className="bg-[#071120] border-b border-[#13233E] text-white sticky top-0 z-40 no-print w-full max-w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-4 w-full">
        {/* Zone 1: Brand element & Live Cloud Sync Status */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-md shadow-sky-900/30">
            <Droplet className="w-4 h-4 sm:w-5 sm:h-5 text-white fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-bold tracking-tight text-white block leading-none font-sans">
                Aab-e-Noor Water
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/60 text-[9px] font-mono font-bold tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>LIVE SYNC</span>
              </span>
            </div>
            <span className="text-[9px] sm:text-[10px] text-sky-400 font-medium block mt-0.5">
              19L Delivery & Invoicing • Mobile & Web Cloud Connected
            </span>
          </div>
        </div>

        {/* Zone 1.5: Prominent View Switcher (Bill Generator vs Master Ledger & Khata) */}
        {onNavigate && (
          <div className="flex items-center bg-[#091528] p-1 rounded-xl border border-[#162D52] shadow-sm">
            <button
              type="button"
              onClick={() => onNavigate('billing')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                currentPage === 'billing'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Bill Generator</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ledger')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                currentPage === 'ledger'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Master Ledger & Accounts</span>
              {totalBaqaya > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-mono border border-rose-500/30">
                  Due
                </span>
              )}
            </button>
          </div>
        )}

        {/* Zone 2: Navigation Links */}
        <nav className="hidden xl:flex items-center gap-3.5 text-xs font-semibold text-slate-300">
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
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0E213D] hover:bg-[#16315B] text-amber-300 border border-amber-500/30 transition-colors whitespace-nowrap cursor-pointer"
            title="Search, view, save, or edit any saved invoice"
          >
            <Search className="w-3.5 h-3.5 text-amber-400" />
            <span>Search Invoice</span>
            {savedBillsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-200 text-[10px] font-mono">
                {savedBillsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCashbook}
            className="flex items-center gap-1.5 hover:text-sky-300 transition-colors whitespace-nowrap cursor-pointer py-1"
          >
            <Wallet className="w-3.5 h-3.5 text-indigo-400" />
            <span>Cashbook</span>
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
            onClick={onOpenHistory}
            className="xl:hidden px-2.5 py-1.5 sm:py-2 text-xs font-bold text-amber-200 bg-[#0E213D] hover:bg-[#16315B] border border-amber-500/40 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            title="Search & View Saved Invoices"
          >
            <Search className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Search Invoice</span>
          </button>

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

          {onResetAllData && (
            <button
              type="button"
              onClick={onResetAllData}
              className="px-2.5 py-1.5 sm:py-2 text-xs font-semibold text-rose-300 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/60 rounded-lg transition-all flex items-center gap-1 cursor-pointer shrink-0"
              title="Reset all ledger and bills to clean zero (0) slate"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden lg:inline">Reset to 0</span>
            </button>
          )}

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
        {onNavigate && (
          <>
            <button
              type="button"
              onClick={() => onNavigate('billing')}
              className={`p-1 font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                currentPage === 'billing' ? 'text-sky-400 font-bold border-b border-sky-400' : 'text-slate-400'
              }`}
            >
              <FileText className="w-3 h-3" />
              <span>Billing</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ledger')}
              className={`p-1 font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                currentPage === 'ledger' ? 'text-indigo-400 font-bold border-b border-indigo-400' : 'text-slate-400'
              }`}
            >
              <BookOpen className="w-3 h-3" />
              <span>Master Ledger</span>
              {totalBaqaya > 0 && (
                <span className="px-1 rounded-full bg-rose-500/20 text-rose-300 text-[9px] font-mono">
                  Due
                </span>
              )}
            </button>
          </>
        )}
        <button
          type="button"
          onClick={onNewBill}
          className="p-1 text-sky-400 font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3 h-3" />
          <span>New</span>
        </button>
        <button
          type="button"
          onClick={onOpenHistory}
          className="p-1 text-amber-300 font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Search className="w-3 h-3 text-amber-400" />
          <span>Search</span>
        </button>
        <button
          type="button"
          onClick={onOpenCashbook}
          className="p-1 text-indigo-400 font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Wallet className="w-3 h-3" />
          <span>Cashbook</span>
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
