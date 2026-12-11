import { WaterBill, SavedCustomer } from '../types';

export function generateNextInvoiceNumber(existingBills: WaterBill[] = []): string {
  const BASE_SERIAL = 1000;
  let maxSerial = BASE_SERIAL;

  for (const b of existingBills) {
    const raw = (b.billNumber || '').trim().toUpperCase();
    const aenMatch = raw.match(/^AEN-(\d+)$/);
    if (aenMatch) {
      const num = parseInt(aenMatch[1], 10);
      if (!isNaN(num) && num > maxSerial && num < 999999) {
        maxSerial = num;
      }
      continue;
    }
    const invMatch = raw.match(/^INV-(\d+)$/);
    if (invMatch) {
      const num = parseInt(invMatch[1], 10);
      // Only follow sequential INV-1001..1999 numbers if no AEN numbers exceed them
      if (!isNaN(num) && num >= 1001 && num <= 1999 && num > maxSerial) {
        maxSerial = num;
      }
    }
  }

  let nextNum = maxSerial + 1;
  const existingSet = new Set(
    existingBills.map((b) => (b.billNumber || '').trim().toUpperCase())
  );

  while (existingSet.has(`AEN-${nextNum}`)) {
    nextNum += 1;
  }

  return `AEN-${nextNum}`;
}

export const INITIAL_WATER_BILL: WaterBill = {
  id: 'bill-initial',
  billNumber: 'AEN-1001',
  customerName: '',
  customerAddress: '',
  contactNo: '',
  ratePerBottle: 120,
  companyBottles: 0,
  clientOwnBottles: 0,
  paymentStatus: 'unpaid',
  paidDate: new Date().toISOString().split('T')[0],
  date: new Date().toISOString().split('T')[0],
  amountPaid: 0,
  previousBalance: 0,
  deliveries: [
    { id: 'del-1', date: new Date().toISOString().split('T')[0], bottles: 2, emptyReturned: 2 },
  ],
  companyName: 'Aab-e-Noor',
  companyTagline: 'Pure Water, Better Life.',
  companyUrduTitle: 'Premium 19L Drinking Water',
  freeDeliveryPhone: '0333-8811797',
  whatsappPhone: '0334-0139611',
  bankName: 'NayaPay',
  accountTitle: 'Yawar Aijaz Bhutto',
  accountNumber: '03338811797',
  notes: 'Please return empty bottles to the delivery executive. Thank you for choosing us!',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const INITIAL_CUSTOMERS: SavedCustomer[] = [];

export const INITIAL_TRANSACTIONS: any[] = [];

export const INITIAL_VENDOR_SETTINGS = {
  name: 'Al-Rehman RO Plant (Supplier)',
  phone: '0333-1234567',
  defaultCostRate: 40,
};

export const INITIAL_VENDOR_PURCHASES: any[] = [];

export function calculateBillTotals(bill: WaterBill) {
  const totalBottles = bill.deliveries.reduce((sum, d) => sum + (Number(d.bottles) || 0), 0);
  const currentDeliveriesAmount = totalBottles * (Number(bill.ratePerBottle) || 0);
  const grandTotal = currentDeliveriesAmount + (Number(bill.previousBalance) || 0);
  const amountPaid = Number(bill.amountPaid) || 0;
  const balanceDue = grandTotal - amountPaid;

  return {
    totalBottles,
    currentDeliveriesAmount,
    grandTotal,
    amountPaid,
    balanceDue: balanceDue < 0 ? 0 : balanceDue,
    advancePaid: balanceDue < 0 ? Math.abs(balanceDue) : 0,
  };
}

export function formatDateDisplay(dateString: string): string {
  if (!dateString) return '';
  try {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const month = monthNames[parseInt(parts[1], 10) - 1] || parts[1];
      const day = parseInt(parts[2], 10);
      return `${day} ${month} ${year}`;
    }
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateString;
  }
}

export function createWhatsAppBillMessage(bill: WaterBill): string {
  const totals = calculateBillTotals(bill);
  
  let deliveryBreakdown = '';
  bill.deliveries.forEach((d) => {
    const amt = (Number(d.bottles) || 0) * (Number(bill.ratePerBottle) || 0);
    deliveryBreakdown += `• ${formatDateDisplay(d.date)}: ${d.bottles} Bottle(s) = Rs ${amt}\n`;
  });

  const isPaid = bill.paymentStatus === 'paid' || totals.balanceDue === 0;

  const msg = `*💧 ${bill.companyName.toUpperCase()} - 19L WATER DELIVERY INVOICE*
----------------------------------------
*Invoice No:* ${bill.billNumber || 'N/A'}
*Customer:* ${bill.customerName || 'Customer'}
*Delivery Address:* ${bill.customerAddress || 'N/A'}
*Contact:* ${bill.contactNo || 'N/A'}
*Rate:* Rs ${bill.ratePerBottle} per 19L bottle

*📦 Deliveries Breakdown:*
${deliveryBreakdown || 'No deliveries recorded'}
----------------------------------------
*Total Bottles Delivered:* ${totals.totalBottles} Bottles
*Deliveries Subtotal:* Rs ${totals.currentDeliveriesAmount}
${bill.previousBalance ? `*Previous Balance:* Rs ${bill.previousBalance}\n` : ''}*Grand Total:* Rs ${totals.grandTotal}
*Amount Paid:* Rs ${totals.amountPaid}
*Balance Due:* Rs ${totals.balanceDue}

*Empty Bottles Account:*
- Company Bottles with Client: ${bill.companyBottles}
- Client Own Bottles: ${bill.clientOwnBottles}

*Payment Status:* ${isPaid ? '✅ PAID' : '⚠️ BALANCE DUE'}
----------------------------------------
*💳 Online / Bank Payment:*
• Bank: ${bill.bankName || 'NayaPay'}
• Account: ${bill.accountNumber || bill.freeDeliveryPhone || '03338811797'}
• Title: ${bill.accountTitle || 'Yawar Aijaz Bhutto'}
_(Payment k baad receipt screenshot WhatsApp per send kar dein: ${bill.accountNumber || bill.freeDeliveryPhone || '03338811797'})_
----------------------------------------
*Free Delivery Hotline:* ${bill.freeDeliveryPhone}
*WhatsApp / Call:* ${bill.whatsappPhone}
_Thank you for your business! Clean & pure water for a healthy life._`;

  return msg;
}

export function openWhatsAppWithBill(bill: WaterBill, pickAnyContact: boolean = false) {
  const msg = createWhatsAppBillMessage(bill);
  const encodedMsg = encodeURIComponent(msg);
  
  // If user wants to pick any contact or no valid phone is provided
  if (pickAnyContact || !bill.contactNo || bill.contactNo.trim().length < 7) {
    window.open(`https://api.whatsapp.com/send?text=${encodedMsg}`, '_blank');
    return;
  }
  
  let cleanPhone = (bill.contactNo || '').replace(/[^0-9]/g, '');
  if (cleanPhone.startsWith('0')) {
    cleanPhone = '92' + cleanPhone.slice(1);
  } else if (!cleanPhone.startsWith('92') && cleanPhone.length === 10) {
    cleanPhone = '92' + cleanPhone;
  }
  
  if (cleanPhone.length >= 10) {
    window.open(`https://wa.me/${cleanPhone}?text=${encodedMsg}`, '_blank');
  } else {
    window.open(`https://api.whatsapp.com/send?text=${encodedMsg}`, '_blank');
  }
}
