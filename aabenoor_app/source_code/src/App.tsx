import React, { useState, useEffect } from 'react';
import { WaterBill, SavedCustomer } from './types';
import {
  INITIAL_WATER_BILL,
  INITIAL_CUSTOMERS,
  calculateBillTotals,
  openWhatsAppWithBill,
} from './utils/waterBillUtils';
import { Header } from './components/Header';
import { WaterBillForm } from './components/WaterBillForm';
import { WaterBillPreview } from './components/WaterBillPreview';
import { SavedBillsModal } from './components/SavedBillsModal';
import { CustomerDirectoryModal } from './components/CustomerDirectoryModal';
import { PlantSettingsModal } from './components/PlantSettingsModal';
import { SmartVoiceOrTextInput } from './components/SmartVoiceOrTextInput';
import { LoginPage } from './components/LoginPage';
import { Save, Share2, Printer, Check, Eye, X } from 'lucide-react';

export default function App() {
  // Authentication State (User: yawar / Password: yawar123)
  // Uses sessionStorage so opening the link/browser always asks for ID and Password
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('aabenoor_auth_logged_in') === 'true';
  });

  // Current Bill State
  const [bill, setBill] = useState<WaterBill>(() => {
    try {
      const saved = localStorage.getItem('current_water_bill_v2');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_WATER_BILL;
  });

  // Saved Bills History State
  const [savedBills, setSavedBills] = useState<WaterBill[]>(() => {
    try {
      const saved = localStorage.getItem('saved_water_bills_v2');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [INITIAL_WATER_BILL];
  });

  // Customers Directory State
  const [customers, setCustomers] = useState<SavedCustomer[]>(() => {
    try {
      const saved = localStorage.getItem('saved_water_customers_v2');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_CUSTOMERS;
  });

  // Modals
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showCustomersModal, setShowCustomersModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showMobilePreviewModal, setShowMobilePreviewModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('current_water_bill_v2', JSON.stringify(bill));
    } catch (e) {
      console.error(e);
    }
  }, [bill]);

  useEffect(() => {
    try {
      localStorage.setItem('saved_water_bills_v2', JSON.stringify(savedBills));
    } catch (e) {
      console.error(e);
    }
  }, [savedBills]);

  useEffect(() => {
    try {
      localStorage.setItem('saved_water_customers_v2', JSON.stringify(customers));
    } catch (e) {
      console.error(e);
    }
  }, [customers]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Actions
  const handleNewBill = () => {
    const today = new Date().toISOString().split('T')[0];
    const newBill: WaterBill = {
      ...INITIAL_WATER_BILL,
      id: 'bill-' + Date.now(),
      billNumber: 'INV-' + Math.floor(1000 + Math.random() * 9000),
      customerName: '',
      customerAddress: '',
      contactNo: '',
      paidDate: today,
      amountPaid: 0,
      paymentStatus: 'unpaid',
      previousBalance: 0,
      companyBottles: 4,
      clientOwnBottles: 0,
      deliveries: [
        {
          id: 'del-' + Date.now(),
          date: today,
          bottles: 2,
          emptyReturned: 2,
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setBill(newBill);
    showToast('New blank invoice ready!');
  };

  const handleSaveBill = () => {
    if (!bill.customerName.trim()) {
      alert('Please enter a customer name before saving.');
      return;
    }

    const existingIndex = savedBills.findIndex((b) => b.id === bill.id);
    let updatedList: WaterBill[];
    if (existingIndex >= 0) {
      updatedList = [...savedBills];
      updatedList[existingIndex] = { ...bill, updatedAt: new Date().toISOString() };
    } else {
      updatedList = [bill, ...savedBills];
    }
    setSavedBills(updatedList);

    // Sync to customer directory
    const existingCust = customers.find(
      (c) =>
        c.name.toLowerCase() === bill.customerName.toLowerCase() ||
        (bill.contactNo && c.phone === bill.contactNo)
    );
    if (!existingCust && bill.customerName) {
      const newCust: SavedCustomer = {
        id: 'cust-' + Date.now(),
        name: bill.customerName,
        phone: bill.contactNo,
        address: bill.customerAddress,
        rate: bill.ratePerBottle,
        companyBottles: bill.companyBottles,
        clientOwnBottles: bill.clientOwnBottles,
        totalBaqaya: calculateBillTotals(bill).balanceDue,
      };
      setCustomers((prev) => [newCust, ...prev]);
    }

    showToast('Invoice successfully saved to Ledger records!');
  };

  const handleDeleteBill = (id: string) => {
    setSavedBills((prev) => prev.filter((b) => b.id !== id));
    showToast('Invoice deleted.');
  };

  const handleSelectCustomer = (c: SavedCustomer) => {
    const today = new Date().toISOString().split('T')[0];
    setBill((prev) => ({
      ...prev,
      customerName: c.name,
      customerAddress: c.address,
      contactNo: c.phone,
      ratePerBottle: c.rate || prev.ratePerBottle,
      companyBottles: c.companyBottles || prev.companyBottles,
      clientOwnBottles: c.clientOwnBottles || prev.clientOwnBottles,
      previousBalance: c.totalBaqaya || 0,
      paidDate: today,
    }));
    showToast(`${c.name}'s details loaded.`);
  };

  const handleApplyParsedBill = (parsed: Partial<WaterBill>) => {
    setBill((prev) => ({
      ...prev,
      ...parsed,
      updatedAt: new Date().toISOString(),
    }));
    showToast('Auto-filled invoice details!');
  };

  const handleSavePlantSettings = (settings: Partial<WaterBill>) => {
    setBill((prev) => ({
      ...prev,
      ...settings,
    }));
    showToast('Plant settings updated!');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    openWhatsAppWithBill(bill, true);
  };

  // Total outstanding balance across all saved bills
  const totalBaqayaAll = savedBills.reduce((sum, b) => sum + calculateBillTotals(b).balanceDue, 0);

  const handleLogout = () => {
    sessionStorage.removeItem('aabenoor_auth_logged_in');
    localStorage.removeItem('aabenoor_auth_logged_in');
    setIsAuthenticated(false);
    showToast('Logged out successfully.');
  };

  // If not logged in, show secure login page
  if (!isAuthenticated) {
    return (
      <LoginPage
        onLoginSuccess={() => {
          setIsAuthenticated(true);
          showToast('Welcome Yawar! Logged in successfully.');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#070F1E] text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-white pb-20 lg:pb-0">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-4 z-50 bg-emerald-600 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-bounce no-print">
          <Check className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Header */}
      <Header
        onNewBill={handleNewBill}
        onOpenHistory={() => setShowHistoryModal(true)}
        onOpenCustomers={() => setShowCustomersModal(true)}
        onOpenSettings={() => setShowSettingsModal(true)}
        onPrint={handlePrint}
        onShareWhatsApp={handleShareWhatsApp}
        onLogout={handleLogout}
        totalBaqaya={totalBaqayaAll}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-2 sm:p-6 lg:p-8 overflow-x-hidden">
        {/* Quick Natural Text Bill Generator */}
        <div className="no-print">
          <SmartVoiceOrTextInput
            onApplyParsedBill={handleApplyParsedBill}
            currentRate={bill.ratePerBottle}
          />
        </div>

        {/* 2-Column Desktop Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Form Editor (7 cols on lg) */}
          <div className="lg:col-span-7 space-y-4 no-print">
            <WaterBillForm
              bill={bill}
              onChange={setBill}
              savedCustomers={customers}
              onSelectCustomer={handleSelectCustomer}
              onResetBill={handleNewBill}
            />

            {/* Quick Action Toolbar for Form */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#091528] border border-[#172D52] shadow-lg">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleSaveBill}
                  className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all shadow-md shadow-sky-950/40 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Invoice</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-950/40 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Send WhatsApp</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {/* View Bill Preview on Mobile */}
                <button
                  type="button"
                  onClick={() => setShowMobilePreviewModal(true)}
                  className="lg:hidden px-3.5 py-2.5 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Bill</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3.5 py-2.5 rounded-xl bg-[#122442] hover:bg-[#1A335E] text-slate-200 border border-[#234277] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-sky-400" />
                  <span>Print / PDF</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Live Bill Preview on Desktop (5 cols on lg) */}
          <div className="hidden lg:block lg:col-span-5 sticky top-20 print-container">
            <div className="flex items-center justify-between pb-2 mb-2 no-print">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                <span>Live Invoice Preview</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  (Customer Print View)
                </span>
              </span>
            </div>

            {/* The Live Bill Preview Component */}
            <WaterBillPreview bill={bill} />
          </div>
        </div>
      </main>

      {/* Floating Bottom Action Bar for Mobile Phones */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 p-2.5 bg-[#071120]/95 backdrop-blur-md border-t border-[#162B4E] flex items-center justify-between gap-2 no-print shadow-2xl w-full max-w-full">
        <button
          type="button"
          onClick={() => setShowMobilePreviewModal(true)}
          className="flex-1 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-sky-950/50 cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          <span>View & Share Bill</span>
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/50 cursor-pointer"
          title="Send to WhatsApp"
        >
          <Share2 className="w-4 h-4" />
          <span>WhatsApp</span>
        </button>

        <button
          type="button"
          onClick={handleSaveBill}
          className="p-2.5 rounded-xl bg-[#132646] hover:bg-[#1A3562] text-slate-200 border border-[#22457E] cursor-pointer"
          title="Save Bill"
        >
          <Save className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile Dedicated Fullscreen Bill Preview Modal */}
      {showMobilePreviewModal && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-md animate-fadeIn no-print overflow-y-auto p-3 sm:p-6">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-700 max-w-lg mx-auto w-full text-white">
            <span className="font-bold text-sm text-sky-300 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-sky-400" />
              <span>Full Invoice View & Sharing</span>
            </span>
            <button
              type="button"
              onClick={() => setShowMobilePreviewModal(false)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 max-w-lg mx-auto w-full pb-8">
            <WaterBillPreview bill={bill} />
          </div>
        </div>
      )}

      {/* Modals */}
      <SavedBillsModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        bills={savedBills}
        onSelectBill={(selected) => {
          setBill(selected);
          showToast(`Invoice ${selected.billNumber} loaded.`);
        }}
        onDeleteBill={handleDeleteBill}
        onImportBills={(imported) => {
          setSavedBills(imported);
          showToast(`${imported.length} invoices imported.`);
        }}
      />

      <CustomerDirectoryModal
        isOpen={showCustomersModal}
        onClose={() => setShowCustomersModal(false)}
        customers={customers}
        onAddOrUpdateCustomer={(cust) => {
          setCustomers((prev) => {
            const idx = prev.findIndex((c) => c.id === cust.id);
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = cust;
              return copy;
            }
            return [cust, ...prev];
          });
          showToast('Customer directory updated.');
        }}
        onDeleteCustomer={(id) => {
          setCustomers((prev) => prev.filter((c) => c.id !== id));
          showToast('Customer deleted.');
        }}
        onStartBillForCustomer={(cust) => {
          handleSelectCustomer(cust);
          setShowCustomersModal(false);
        }}
      />

      <PlantSettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        currentBill={bill}
        onSaveSettings={handleSavePlantSettings}
      />
    </div>
  );
}
