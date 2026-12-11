export type PaymentStatus = 'paid' | 'unpaid' | 'partial';

export interface DeliveryEntry {
  id: string;
  date: string;
  bottles: number;
  emptyReturned?: number;
  notes?: string;
}

export interface WaterBill {
  id: string;
  billNumber: string;
  customerName: string;
  customerAddress: string;
  contactNo: string;
  ratePerBottle: number;
  companyBottles: number; // Aab-e-Noor Bottle count with client
  clientOwnBottles: number;
  paymentStatus: 'paid' | 'unpaid';
  paidDate: string;
  date?: string;
  amountPaid: number;
  previousBalance: number; // Pichla Baqaya
  deliveries: DeliveryEntry[];
  companyName: string;
  companyTagline: string;
  companyUrduTitle: string;
  freeDeliveryPhone: string;
  whatsappPhone: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedCustomer {
  id: string;
  name: string;
  address: string;
  phone: string;
  companyBottles: number;
  clientOwnBottles: number;
  rate: number;
  lastBillDate?: string;
  totalBaqaya?: number;
}

export interface BusinessProfile {
  name: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  taxNumber: string;
  bankName?: string;
  accountTitle?: string;
  accountNumber?: string;
  jazzcashOrEasypaisa?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
}

export interface LineItem {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  unit: string;
  rate: number;
  discount: number;
  total: number;
}

export interface Bill {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  business: BusinessProfile;
  customer: Customer;
  items: LineItem[];
  subtotal: number;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  discountAmount: number;
  taxType: 'percent' | 'fixed';
  taxRate: number;
  taxAmount: number;
  shippingFee: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  notes: string;
  terms: string;
  currency: string;
  template: string;
  language: string;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  rate: number;
}
