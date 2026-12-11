import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  getDocFromServer
} from 'firebase/firestore';
import { db } from '../firebase';
import { WaterBill, SavedCustomer, VendorPurchase, VendorSettings, CashTransaction } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
  };
  console.warn('Firestore Operation Notice:', JSON.stringify(errInfo));
}

// Test live connection to Firestore
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline, using offline cache.');
    }
    return false;
  }
}

// Collections references
const BILLS_COLLECTION = 'bills';
const CUSTOMERS_COLLECTION = 'customers';
const VENDOR_PURCHASES_COLLECTION = 'vendorPurchases';
const VENDOR_SETTINGS_COLLECTION = 'vendorSettings';
const TRANSACTIONS_COLLECTION = 'transactions';

// ----------------------------------------------------
// Real-time Subscriptions (Syncs phone & laptop in 0ms)
// ----------------------------------------------------
export function subscribeToBills(onUpdate: (bills: WaterBill[]) => void) {
  return onSnapshot(
    collection(db, BILLS_COLLECTION),
    (snapshot) => {
      const bills = snapshot.docs.map((d) => d.data() as WaterBill);
      // Sort newest first
      bills.sort((a, b) => new Date(b.date || b.createdAt || 0).getTime() - new Date(a.date || a.createdAt || 0).getTime());
      onUpdate(bills);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, BILLS_COLLECTION);
    }
  );
}

export function subscribeToCustomers(onUpdate: (customers: SavedCustomer[]) => void) {
  return onSnapshot(
    collection(db, CUSTOMERS_COLLECTION),
    (snapshot) => {
      const customers = snapshot.docs.map((d) => d.data() as SavedCustomer);
      customers.sort((a, b) => a.name.localeCompare(b.name));
      onUpdate(customers);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, CUSTOMERS_COLLECTION);
    }
  );
}

export function subscribeToVendorPurchases(onUpdate: (purchases: VendorPurchase[]) => void) {
  return onSnapshot(
    collection(db, VENDOR_PURCHASES_COLLECTION),
    (snapshot) => {
      const purchases = snapshot.docs.map((d) => d.data() as VendorPurchase);
      purchases.sort((a, b) => new Date(b.date || b.createdAt || 0).getTime() - new Date(a.date || a.createdAt || 0).getTime());
      onUpdate(purchases);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, VENDOR_PURCHASES_COLLECTION);
    }
  );
}

export function subscribeToVendorSettings(onUpdate: (settings: VendorSettings) => void) {
  return onSnapshot(
    doc(db, VENDOR_SETTINGS_COLLECTION, 'default'),
    (snapshot) => {
      if (snapshot.exists()) {
        onUpdate(snapshot.data() as VendorSettings);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, `${VENDOR_SETTINGS_COLLECTION}/default`);
    }
  );
}

export function subscribeToTransactions(onUpdate: (transactions: CashTransaction[]) => void) {
  return onSnapshot(
    collection(db, TRANSACTIONS_COLLECTION),
    (snapshot) => {
      const txs = snapshot.docs.map((d) => d.data() as CashTransaction);
      txs.sort((a, b) => new Date(b.date || b.createdAt || 0).getTime() - new Date(a.date || a.createdAt || 0).getTime());
      onUpdate(txs);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, TRANSACTIONS_COLLECTION);
    }
  );
}

// ----------------------------------------------------
// Write & Delete Cloud Actions
// ----------------------------------------------------
export async function saveBillToCloud(bill: WaterBill) {
  try {
    await setDoc(doc(db, BILLS_COLLECTION, bill.id), bill);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${BILLS_COLLECTION}/${bill.id}`);
  }
}

export async function deleteBillFromCloud(billId: string) {
  try {
    await deleteDoc(doc(db, BILLS_COLLECTION, billId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${BILLS_COLLECTION}/${billId}`);
  }
}

export async function saveCustomerToCloud(customer: SavedCustomer) {
  try {
    await setDoc(doc(db, CUSTOMERS_COLLECTION, customer.id), customer);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${CUSTOMERS_COLLECTION}/${customer.id}`);
  }
}

export async function deleteCustomerFromCloud(customerId: string) {
  try {
    await deleteDoc(doc(db, CUSTOMERS_COLLECTION, customerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${CUSTOMERS_COLLECTION}/${customerId}`);
  }
}

export async function saveVendorPurchaseToCloud(purchase: VendorPurchase) {
  try {
    await setDoc(doc(db, VENDOR_PURCHASES_COLLECTION, purchase.id), purchase);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${VENDOR_PURCHASES_COLLECTION}/${purchase.id}`);
  }
}

export async function deleteVendorPurchaseFromCloud(purchaseId: string) {
  try {
    await deleteDoc(doc(db, VENDOR_PURCHASES_COLLECTION, purchaseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${VENDOR_PURCHASES_COLLECTION}/${purchaseId}`);
  }
}

export async function saveVendorSettingsToCloud(settings: VendorSettings) {
  try {
    await setDoc(doc(db, VENDOR_SETTINGS_COLLECTION, 'default'), settings);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${VENDOR_SETTINGS_COLLECTION}/default`);
  }
}

export async function saveTransactionToCloud(transaction: CashTransaction) {
  try {
    await setDoc(doc(db, TRANSACTIONS_COLLECTION, transaction.id), transaction);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${TRANSACTIONS_COLLECTION}/${transaction.id}`);
  }
}

export async function deleteTransactionFromCloud(transactionId: string) {
  try {
    await deleteDoc(doc(db, TRANSACTIONS_COLLECTION, transactionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${TRANSACTIONS_COLLECTION}/${transactionId}`);
  }
}

// ----------------------------------------------------
// Initial Cloud Seed Check
// If Firestore is brand new/empty, seed current local records so no existing data is lost!
// ----------------------------------------------------
export async function seedCloudIfEmpty(
  initialCustomers: SavedCustomer[],
  initialBills: WaterBill[],
  initialPurchases: VendorPurchase[],
  initialSettings: VendorSettings,
  initialTransactions: CashTransaction[]
) {
  try {
    const custSnap = await getDocs(collection(db, CUSTOMERS_COLLECTION));
    if (custSnap.empty && initialCustomers.length > 0) {
      for (const c of initialCustomers) {
        await setDoc(doc(db, CUSTOMERS_COLLECTION, c.id), c);
      }
    }

    const billsSnap = await getDocs(collection(db, BILLS_COLLECTION));
    if (billsSnap.empty && initialBills.length > 0) {
      for (const b of initialBills) {
        await setDoc(doc(db, BILLS_COLLECTION, b.id), b);
      }
    }

    const purchasesSnap = await getDocs(collection(db, VENDOR_PURCHASES_COLLECTION));
    if (purchasesSnap.empty && initialPurchases.length > 0) {
      for (const vp of initialPurchases) {
        await setDoc(doc(db, VENDOR_PURCHASES_COLLECTION, vp.id), vp);
      }
    }

    const txSnap = await getDocs(collection(db, TRANSACTIONS_COLLECTION));
    if (txSnap.empty && initialTransactions.length > 0) {
      for (const tx of initialTransactions) {
        await setDoc(doc(db, TRANSACTIONS_COLLECTION, tx.id), tx);
      }
    }

    await setDoc(doc(db, VENDOR_SETTINGS_COLLECTION, 'default'), initialSettings, { merge: true });
  } catch (err) {
    console.warn('Initial cloud seed completed or skipped:', err);
  }
}
