import React, { useState, useEffect } from 'react';
import { WaterBill, SavedCustomer, CashTransaction, VendorPurchase, VendorSettings, PaymentStatus } from './types';
import {
  INITIAL_WATER_BILL,
  INITIAL_CUSTOMERS,
  INITIAL_TRANSACTIONS,
  INITIAL_VENDOR_SETTINGS,
  INITIAL_VENDOR_PURCHASES,
  calculateBillTotals,
  openWhatsAppWithBill,
  generateNextInvoiceNumber,
} from './utils/waterBillUtils';
import { Header } from './components/Header';
import { WaterBillForm } from './components/WaterBillForm';
import { WaterBillPreview } from './components/WaterBillPreview';
import { MasterLedgerPage } from './components/MasterLedgerPage';
import { SavedBillsModal } from './components/SavedBillsModal';
import { CustomerDirectoryModal } from './components/CustomerDirectoryModal';
import { CashbookModal } from './components/CashbookModal';
import { PlantSettingsModal } from './components/PlantSettingsModal';
import { SmartVoiceOrTextInput } from './components/SmartVoiceOrTextInput';
import { LoginPage } from './components/LoginPage';
import { Save, Share2, Printer, Check, Eye, X, RotateCcw, AlertTriangle, Trash2 } from 'lucide-react';
import {
  subscribeToBills,
  subscribeToCustomers,
  subscribeToVendorPurchases,
  subscribeToVendorSettings,
  subscribeToTransactions,
  saveBillToCloud,
  deleteBillFromCloud,
  saveCustomerToCloud,
  deleteCustomerFromCloud,
  saveVendorPurchaseToCloud,
  deleteVendorPurchaseFromCloud,
  saveVendorSettingsToCloud,
  saveTransactionToCloud,
  deleteTransactionFromCloud,
  testConnection,
} from './services/cloudSync';

export default function App() {
  // Authentication State (User: yawar / Password: yawar123)
  // Uses sessionStorage so opening the link/browser always asks for ID and Password
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('aabenoor_auth_logged_in') === 'true';
  });

  // Live Cloud Connection State
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(true);

  // Automatic Zero Slate Migration - Clean out any old mock customers from previous builds
  const APP_DATA_VERSION = 'v12_20261106_zero_slate';
  const hasInitializedZeroSlate = (() => {
    try {
      if (typeof window !== 'undefined') {
        const storedVer = localStorage.getItem('aabenoor_data_version');
        if (storedVer !== APP_DATA_VERSION) {
          localStorage.removeItem('saved_water_customers_v2');
          localStorage.removeItem('saved_water_bills_v2');
          localStorage.removeItem('water_cashbook_transactions_v1');
          localStorage.removeItem('water_vendor_purchases_v1');
          localStorage.removeItem('current_water_bill_v2');
          localStorage.setItem('aabenoor_data_version', APP_DATA_VERSION);
          return true;
        }
      }
    } catch (e) {
      console.warn('LocalStorage reset check:', e);
    }
    return false;
  })();

  // Current Bill State
  const [bill, setBill] = useState<WaterBill>(() => {
    try {
      if (!hasInitializedZeroSlate) {
        const saved = localStorage.getItem('current_water_bill_v2');
        if (saved) return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_WATER_BILL;
  });

  // Saved Bills History State - Clean Zero (0) Starting Slate
  const [savedBills, setSavedBills] = useState<WaterBill[]>(() => {
    try {
      if (!hasInitializedZeroSlate) {
        const saved = localStorage.getItem('saved_water_bills_v2');
        if (saved) return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Customers Directory State - Clean Zero (0) Starting Slate
  const [customers, setCustomers] = useState<SavedCustomer[]>(() => {
    try {
      if (!hasInitializedZeroSlate) {
        const saved = localStorage.getItem('saved_water_customers_v2');
        if (saved) return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Cashbook / Roznamcha Transactions State - Clean Zero (0) Starting Slate
  const [transactions, setTransactions] = useState<CashTransaction[]>(() => {
    try {
      if (!hasInitializedZeroSlate) {
        const saved = localStorage.getItem('water_cashbook_transactions_v1');
        if (saved) return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Reset Confirmation Modal State
  const [showResetConfirmModal, setShowResetConfirmModal] = useState<boolean>(false);

  // Page Navigation State ('billing' = Invoice Generator | 'ledger' = Master Ledger & Khata)
  const [currentPage, setCurrentPage] = useState<'billing' | 'ledger'>('billing');

  // Vendor / RO Plant Supplier Settings State
  const [vendorSettings, setVendorSettings] = useState<VendorSettings>(() => {
    try {
      const saved = localStorage.getItem('water_vendor_settings_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_VENDOR_SETTINGS;
  });

  // Vendor Refill Purchases History State - Clean Zero (0) Starting Slate
  const [vendorPurchases, setVendorPurchases] = useState<VendorPurchase[]>(() => {
    try {
      const saved = localStorage.getItem('water_vendor_purchases_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Modals
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showCustomersModal, setShowCustomersModal] = useState(false);
  const [showCashbookModal, setShowCashbookModal] = useState(false);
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

  useEffect(() => {
    try {
      localStorage.setItem('water_cashbook_transactions_v1', JSON.stringify(transactions));
    } catch (e) {
      console.error(e);
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem('water_vendor_settings_v1', JSON.stringify(vendorSettings));
    } catch (e) {
      console.error(e);
    }
  }, [vendorSettings]);

  useEffect(() => {
    try {
      localStorage.setItem('water_vendor_purchases_v1', JSON.stringify(vendorPurchases));
    } catch (e) {
      console.error(e);
    }
  }, [vendorPurchases]);

  // Connect to live Cloud Firestore (Phone + Laptop Real-time Sync)
  useEffect(() => {
    testConnection().then((connected) => setIsCloudConnected(connected));

    const unsubBills = subscribeToBills((cloudBills) => {
      setSavedBills(cloudBills);
      setBill((current) => {
        const isExistingSaved = cloudBills.some((b) => b.id === current.id);
        const isBlankDraft = !current.customerName.trim() && !isExistingSaved;
        const collidesWithSaved = !isExistingSaved && cloudBills.some(
          (b) => (b.billNumber || '').trim().toUpperCase() === (current.billNumber || '').trim().toUpperCase()
        );
        if (isBlankDraft || collidesWithSaved) {
          const nextSerial = generateNextInvoiceNumber(cloudBills);
          if (current.billNumber !== nextSerial) {
            return { ...current, billNumber: nextSerial };
          }
        }
        return current;
      });
    });

    const unsubCustomers = subscribeToCustomers((cloudCust) => {
      setCustomers(cloudCust);
    });

    const unsubPurchases = subscribeToVendorPurchases((cloudPurchases) => {
      setVendorPurchases(cloudPurchases);
    });

    const unsubSettings = subscribeToVendorSettings((cloudSettings) => {
      if (cloudSettings) setVendorSettings(cloudSettings);
    });

    const unsubTransactions = subscribeToTransactions((cloudTx) => {
      setTransactions(cloudTx);
    });

    return () => {
      unsubBills();
      unsubCustomers();
      unsubPurchases();
      unsubSettings();
      unsubTransactions();
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleAddTransaction = (newTxData: Omit<CashTransaction, 'id' | 'createdAt'>) => {
    const newTx: CashTransaction = {
      ...newTxData,
      id: 'tx-' + Date.now(),
      createdAt: new Date().toISOString(),
    };

    setTransactions((prev) => [newTx, ...prev]);
    saveTransactionToCloud(newTx);

    // If customer payment, deduct customer's totalBaqaya in directory!
    if (newTx.type === 'customer_payment') {
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.name.toLowerCase() === newTx.partyName.toLowerCase()) {
            const currentBaqaya = Number(c.totalBaqaya) || 0;
            const updatedBaqaya = Math.max(0, currentBaqaya - Number(newTx.amount));
            const updatedCust = {
              ...c,
              totalBaqaya: updatedBaqaya,
              lastBillDate: newTx.date || c.lastBillDate,
            };
            saveCustomerToCloud(updatedCust);
            return updatedCust;
          }
          return c;
        })
      );
      showToast(`Customer payment of Rs ${newTx.amount.toLocaleString()} recorded in Daybook & Cloud!`);
    } else {
      showToast(`Plant expense of Rs ${newTx.amount.toLocaleString()} recorded in Daybook & Cloud!`);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    deleteTransactionFromCloud(id);
    showToast('Transaction removed from Daybook.');
  };

  // Vendor Management Handlers
  const handleUpdateVendorSettings = (newSettings: VendorSettings) => {
    setVendorSettings(newSettings);
    saveVendorSettingsToCloud(newSettings);
    showToast(`Supplier (${newSettings.name}) purchase rate set to Rs ${newSettings.defaultCostRate}!`);
  };

  const handleAddVendorPurchase = (newPurchaseData: Omit<VendorPurchase, 'id' | 'createdAt'>) => {
    const newPurchase: VendorPurchase = {
      ...newPurchaseData,
      id: 'vp-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    setVendorPurchases((prev) => [newPurchase, ...prev]);
    saveVendorPurchaseToCloud(newPurchase);

    // Also auto-record into Daybook transactions
    const newTx: CashTransaction = {
      id: 'tx-' + Date.now(),
      date: newPurchase.date,
      type: 'plant_expense',
      amount: newPurchase.amountPaid,
      partyName: newPurchase.vendorName,
      category: 'Water Refill (Supplier Purchase)',
      paymentMode: newPurchase.paymentMode,
      notes: `${newPurchase.bottlesCount} bottles @ Rs ${newPurchase.ratePerBottle}. Remaining Due: Rs ${newPurchase.balanceDue}. ${newPurchase.notes || ''}`,
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);
    saveTransactionToCloud(newTx);
    showToast(`Water refill (${newPurchase.bottlesCount} bottles) recorded in Supplier Ledger & Cloud!`);
  };

  const handleDeleteVendorPurchase = (id: string) => {
    setVendorPurchases((prev) => prev.filter((p) => p.id !== id));
    deleteVendorPurchaseFromCloud(id);
    showToast('Supplier refill entry deleted.');
  };

  // Customer Ledger Payment Recording Handler
  const handleRecordCustomerPayment = (
    customerId: string,
    customerName: string,
    amount: number,
    paymentMode: CashTransaction['paymentMode'] = 'Cash',
    notes?: string
  ) => {
    const today = new Date().toISOString().split('T')[0];

    // Deduct customer's balance due in customers list
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === customerId || c.name.toLowerCase() === customerName.toLowerCase()) {
          const currentBaqaya = Number(c.totalBaqaya) || 0;
          const updatedBaqaya = Math.max(0, currentBaqaya - amount);
          const updatedCust = {
            ...c,
            totalBaqaya: updatedBaqaya,
            lastBillDate: today,
          };
          saveCustomerToCloud(updatedCust);
          return updatedCust;
        }
        return c;
      })
    );

    // Auto-record into Daybook transactions
    const newTx: CashTransaction = {
      id: 'tx-' + Date.now(),
      date: today,
      type: 'customer_payment',
      amount: amount,
      partyName: customerName,
      category: 'Customer Water Bill Payment',
      paymentMode: paymentMode,
      notes: notes || 'Invoice Payment Collection',
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);
    saveTransactionToCloud(newTx);

    // Also update any saved bill for this customer if unpaid
    setSavedBills((prev) =>
      prev.map((b) => {
        if (b.customerName.toLowerCase() === customerName.toLowerCase() && b.paymentStatus !== 'paid') {
          const newPaid = (b.amountPaid || 0) + amount;
          const totals = calculateBillTotals({ ...b, amountPaid: newPaid });
          const updatedBill: WaterBill = {
            ...b,
            amountPaid: newPaid,
            paidDate: today,
            paymentStatus: (totals.balanceDue === 0 ? 'paid' : 'partial') as PaymentStatus,
            updatedAt: new Date().toISOString(),
          };
          saveBillToCloud(updatedBill);
          return updatedBill;
        }
        return b;
      })
    );

    showToast(`Payment of Rs ${amount.toLocaleString()} from ${customerName} recorded live!`);
  };

  const handleUpdateCustomerPayment = (
    customerId: string,
    customerName: string,
    totalBilled: number,
    amountPaid: number,
    paymentMode: CashTransaction['paymentMode'],
    notes?: string
  ) => {
    const today = new Date().toISOString().split('T')[0];
    const newBaqaya = Math.max(0, totalBilled - amountPaid);
    const status: PaymentStatus =
      newBaqaya === 0 ? 'paid' : amountPaid === 0 ? 'unpaid' : 'partial';

    // 1. Update customer in customers directory & Cloud
    setCustomers((prev) => {
      const targetCust = prev.find((c) => c.id === customerId || c.name.toLowerCase() === customerName.toLowerCase());
      if (targetCust) {
        const updated = {
          ...targetCust,
          totalBaqaya: newBaqaya,
          lastBillDate: today,
        };
        saveCustomerToCloud(updated);
        return prev.map((c) => (c.id === targetCust.id ? updated : c));
      } else {
        const newCust: SavedCustomer = {
          id: customerId || 'cust-' + Date.now(),
          name: customerName,
          phone: '',
          address: '',
          rate: 120,
          companyBottles: 0,
          clientOwnBottles: 0,
          totalBaqaya: newBaqaya,
          lastBillDate: today,
        };
        saveCustomerToCloud(newCust);
        return [newCust, ...prev];
      }
    });

    // 2. Update bills or create baseline bill if none exists
    setSavedBills((prev) => {
      const matchingBills = prev.filter(
        (b) => b.customerName.toLowerCase() === customerName.toLowerCase()
      );
      if (matchingBills.length === 0) {
        const newBill: WaterBill = {
          ...INITIAL_WATER_BILL,
          id: 'bill-' + Date.now(),
          billNumber: generateNextInvoiceNumber(prev),
          customerName: customerName,
          date: today,
          paidDate: today,
          amountPaid: amountPaid,
          paymentStatus: status,
          previousBalance: newBaqaya,
          deliveries: [
            {
              id: 'del-' + Date.now(),
              date: today,
              bottles: Math.max(1, Math.round(totalBilled / 120)),
              emptyReturned: Math.max(1, Math.round(totalBilled / 120)),
            },
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        saveBillToCloud(newBill);
        return [newBill, ...prev];
      }

      return prev.map((b) => {
        if (b.customerName.toLowerCase() === customerName.toLowerCase()) {
          const updatedBill = {
            ...b,
            amountPaid: amountPaid,
            paidDate: today,
            paymentStatus: status,
            updatedAt: new Date().toISOString(),
          };
          saveBillToCloud(updatedBill);
          return updatedBill;
        }
        return b;
      });
    });

    // 3. Update currently active bill if it matches customer
    if (bill.customerName.toLowerCase() === customerName.toLowerCase()) {
      setBill((prev) => ({
        ...prev,
        amountPaid: amountPaid,
        paidDate: today,
        paymentStatus: status,
        updatedAt: new Date().toISOString(),
      }));
    }

    // 4. Record entry in Daybook & Cloud
    const newTx: CashTransaction = {
      id: 'tx-' + Date.now(),
      date: today,
      type: 'customer_payment',
      amount: amountPaid,
      partyName: customerName,
      category: 'Customer Water Bill Payment',
      paymentMode: paymentMode,
      notes: notes || `Payment updated to Rs ${amountPaid} (Balance Due: Rs ${newBaqaya})`,
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);
    saveTransactionToCloud(newTx);

    showToast(`Updated ${customerName}: Rs ${amountPaid.toLocaleString()} paid, Rs ${newBaqaya.toLocaleString()} due!`);
  };

  // Actions
  const handleNewBill = () => {
    const today = new Date().toISOString().split('T')[0];
    const nextSerial = generateNextInvoiceNumber(savedBills);
    const newBill: WaterBill = {
      ...INITIAL_WATER_BILL,
      id: 'bill-' + Date.now(),
      billNumber: nextSerial,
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
    showToast(`New blank invoice (${nextSerial}) ready!`);
  };

  const handleSaveBill = () => {
    if (!bill.customerName.trim()) {
      showToast('Please enter a customer name before saving.');
      return;
    }

    const existingIndex = savedBills.findIndex((b) => b.id === bill.id);
    const hasCollision =
      existingIndex < 0 &&
      savedBills.some(
        (b) => (b.billNumber || '').trim().toUpperCase() === (bill.billNumber || '').trim().toUpperCase()
      );
    const assignedBillNumber =
      !bill.billNumber.trim() || hasCollision
        ? generateNextInvoiceNumber(savedBills)
        : bill.billNumber.trim();

    const billToSave: WaterBill = {
      ...bill,
      billNumber: assignedBillNumber,
      updatedAt: new Date().toISOString(),
    };

    if (billToSave.billNumber !== bill.billNumber) {
      setBill(billToSave);
    }

    let updatedList: WaterBill[];
    if (existingIndex >= 0) {
      updatedList = [...savedBills];
      updatedList[existingIndex] = billToSave;
    } else {
      updatedList = [billToSave, ...savedBills];
    }
    setSavedBills(updatedList);

    const totals = calculateBillTotals(billToSave);

    saveBillToCloud(billToSave);

    // Sync to customer directory automatically
    const existingCust = customers.find(
      (c) =>
        c.name.toLowerCase() === bill.customerName.toLowerCase() ||
        (bill.contactNo && c.phone === bill.contactNo)
    );

    if (existingCust) {
      const updatedCust: SavedCustomer = {
        ...existingCust,
        address: bill.customerAddress || existingCust.address,
        phone: bill.contactNo || existingCust.phone,
        rate: bill.ratePerBottle || existingCust.rate,
        companyBottles: bill.companyBottles ?? existingCust.companyBottles,
        clientOwnBottles: bill.clientOwnBottles ?? existingCust.clientOwnBottles,
        totalBaqaya: totals.balanceDue,
        lastBillDate: bill.paidDate || bill.date || new Date().toISOString().split('T')[0],
      };
      setCustomers((prev) =>
        prev.map((c) => (c.id === existingCust.id ? updatedCust : c))
      );
      saveCustomerToCloud(updatedCust);
    } else if (bill.customerName.trim()) {
      const newCust: SavedCustomer = {
        id: 'cust-' + Date.now(),
        name: bill.customerName.trim(),
        phone: bill.contactNo || '',
        address: bill.customerAddress || '',
        rate: bill.ratePerBottle,
        companyBottles: bill.companyBottles,
        clientOwnBottles: bill.clientOwnBottles,
        totalBaqaya: totals.balanceDue,
        lastBillDate: bill.paidDate || bill.date || new Date().toISOString().split('T')[0],
      };
      setCustomers((prev) => [newCust, ...prev]);
      saveCustomerToCloud(newCust);
    }

    // Auto-record invoice payment into Daybook if any money was paid
    if (billToSave.amountPaid && billToSave.amountPaid > 0) {
      const existingTxIndex = transactions.findIndex((t) => t.relatedBillNumber === billToSave.billNumber);
      if (existingTxIndex < 0) {
        const payTx: CashTransaction = {
          id: 'tx-' + Date.now(),
          date: billToSave.paidDate || billToSave.date || new Date().toISOString().split('T')[0],
          type: 'customer_payment',
          amount: billToSave.amountPaid,
          partyName: billToSave.customerName,
          completeness: totals.balanceDue === 0 ? 'full' : 'partial',
          paymentMode: 'Cash',
          relatedBillNumber: billToSave.billNumber,
          notes: `Invoice ${billToSave.billNumber} payment (${totals.balanceDue === 0 ? 'Paid in full' : 'Partial payment'})`,
          createdAt: new Date().toISOString(),
        };
        setTransactions((prev) => [payTx, ...prev]);
        saveTransactionToCloud(payTx);
      }
    }

    showToast(`Invoice ${billToSave.billNumber} saved & customer ledger updated!`);
  };

  const handleDeleteBill = (id: string) => {
    setSavedBills((prev) => prev.filter((b) => b.id !== id));
    deleteBillFromCloud(id);
    showToast('Invoice deleted.');
  };

  // Full-Access Save/Update from Search & View Invoice modal
  const handleUpdateViewedBill = (updatedBill: WaterBill) => {
    setSavedBills((prev) =>
      prev.map((b) => (b.id === updatedBill.id ? updatedBill : b))
    );
    saveBillToCloud(updatedBill);

    if (bill.id === updatedBill.id) {
      setBill(updatedBill);
    }

    const totals = calculateBillTotals(updatedBill);
    const matchingCust = customers.find(
      (c) =>
        c.name.toLowerCase() === updatedBill.customerName.toLowerCase() ||
        (updatedBill.contactNo && c.phone === updatedBill.contactNo)
    );
    if (matchingCust) {
      const updatedCust: SavedCustomer = {
        ...matchingCust,
        totalBaqaya: totals.balanceDue,
        lastBillDate: updatedBill.paidDate || updatedBill.date || matchingCust.lastBillDate,
      };
      setCustomers((prev) =>
        prev.map((c) => (c.id === matchingCust.id ? updatedCust : c))
      );
      saveCustomerToCloud(updatedCust);
    }

    showToast(`Invoice ${updatedBill.billNumber} updated & saved to Cloud!`);
  };

  // Trigger Reset Modal
  const handleResetToZero = () => {
    setShowResetConfirmModal(true);
  };

  // Execute wipe to clean zero (0) slate
  const handleConfirmReset = async () => {
    setShowResetConfirmModal(false);
    try {
      for (const b of savedBills) {
        await deleteBillFromCloud(b.id);
      }
      for (const c of customers) {
        await deleteCustomerFromCloud(c.id);
      }
      for (const vp of vendorPurchases) {
        await deleteVendorPurchaseFromCloud(vp.id);
      }
      for (const tx of transactions) {
        await deleteTransactionFromCloud(tx.id);
      }

      setSavedBills([]);
      setCustomers([]);
      setVendorPurchases([]);
      setTransactions([]);
      const todayReset = new Date().toISOString().split('T')[0];
      setBill({
        ...INITIAL_WATER_BILL,
        id: 'bill-' + Date.now(),
        billNumber: 'AEN-1001',
        paidDate: todayReset,
        date: todayReset,
        deliveries: [{ id: 'del-' + Date.now(), date: todayReset, bottles: 2, emptyReturned: 2 }],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      localStorage.removeItem('saved_water_bills_v2');
      localStorage.removeItem('saved_water_customers_v2');
      localStorage.removeItem('water_cashbook_transactions_v1');
      localStorage.removeItem('water_vendor_purchases_v1');
      localStorage.removeItem('current_water_bill_v2');
      localStorage.setItem('aabenoor_data_version', APP_DATA_VERSION);

      showToast('All records reset to clean zero (0)! Ready for your real business entries.');
    } catch (err) {
      console.error('Reset error:', err);
      showToast('Error resetting data. Please try again.');
    }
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
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onNewBill={handleNewBill}
        onOpenHistory={() => setShowHistoryModal(true)}
        onOpenCustomers={() => setShowCustomersModal(true)}
        onOpenCashbook={() => setShowCashbookModal(true)}
        onOpenSettings={() => setShowSettingsModal(true)}
        onPrint={handlePrint}
        onShareWhatsApp={handleShareWhatsApp}
        onLogout={handleLogout}
        totalBaqaya={totalBaqayaAll}
        savedBillsCount={savedBills.length}
        isCloudConnected={isCloudConnected}
        onResetAllData={handleResetToZero}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-2 sm:p-6 lg:p-8 overflow-x-hidden">
        {currentPage === 'ledger' ? (
          /* Master Ledger & Khata Dedicated Full Page */
          <MasterLedgerPage
            bills={savedBills}
            customers={customers}
            vendorPurchases={vendorPurchases}
            vendorSettings={vendorSettings}
            onUpdateVendorSettings={handleUpdateVendorSettings}
            onAddVendorPurchase={handleAddVendorPurchase}
            onDeleteVendorPurchase={handleDeleteVendorPurchase}
            onRecordCustomerPayment={handleRecordCustomerPayment}
            onUpdateCustomerPayment={handleUpdateCustomerPayment}
            onSelectBill={(selected) => {
              setBill(selected);
              setCurrentPage('billing');
              showToast(`Invoice ${selected.billNumber} loaded in billing editor!`);
            }}
            onBackToBilling={() => setCurrentPage('billing')}
            onResetAllData={handleResetToZero}
          />
        ) : (
          /* Billing & Invoice Generator View */
          <>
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
                  onOpenSearch={() => setShowHistoryModal(true)}
                  onGenerateNextSerial={() => generateNextInvoiceNumber(savedBills)}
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
          </>
        )}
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
          setCurrentPage('billing');
          showToast(`Invoice ${selected.billNumber} loaded in editor.`);
        }}
        onUpdateBill={handleUpdateViewedBill}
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
          saveCustomerToCloud(cust);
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
          deleteCustomerFromCloud(id);
          setCustomers((prev) => prev.filter((c) => c.id !== id));
          showToast('Customer deleted.');
        }}
        onStartBillForCustomer={(cust) => {
          handleSelectCustomer(cust);
          setShowCustomersModal(false);
        }}
      />

      <CashbookModal
        isOpen={showCashbookModal}
        onClose={() => setShowCashbookModal(false)}
        transactions={transactions}
        customers={customers}
        onAddTransaction={handleAddTransaction}
        onDeleteTransaction={handleDeleteTransaction}
        totalMarketBaqaya={customers.reduce((acc, c) => acc + (Number(c.totalBaqaya) || 0), 0)}
      />

      <PlantSettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        currentBill={bill}
        onSaveSettings={handleSavePlantSettings}
      />

      {/* Zero (0) Slate Reset Confirmation Modal */}
      {showResetConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#091528] border border-rose-800/80 rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-950/80 border border-rose-600/60 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-rose-400" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Reset All Records to Zero (0)?
                </h3>
                <p className="text-xs text-rose-300 font-semibold">
                  Hisab Kitab Bilkul Zero / Clean Slate
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-300 space-y-2 bg-[#060D1A] p-3.5 rounded-xl border border-slate-800">
              <p>
                Kya aap tamam test bills, purane customers aur ledger records ko wipe karke <strong>Zero (0)</strong> karna chahte hain?
              </p>
              <p className="text-slate-400">
                Iske baad aapki app bilkul fresh start hogi, aur aap apne real customers add karke unka bill aur khata bana sakenge.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirmModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-rose-950/50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Yes, Reset to 0</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
