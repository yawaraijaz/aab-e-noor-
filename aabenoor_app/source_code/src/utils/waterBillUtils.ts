import { WaterBill, SavedCustomer } from '../types';

export const INITIAL_WATER_BILL: WaterBill = {
  id: 'bill-1001',
  billNumber: 'INV-1001',
  customerName: 'Example Customer',
  customerAddress: 'Gulshan-e-Iqbal, Karachi',
  contactNo: '0300 1234567',
  ratePerBottle: 120,
  companyBottles: 4,
  clientOwnBottles: 2,
  paymentStatus: 'paid',
  paidDate: '2026-10-31',
  amountPaid: 500,
  previousBalance: 0,
  deliveries: [
    { id: 'del-1', date: '2026-10-25', bottles: 2, emptyReturned: 2 },
    { id: 'del-2', date: '2026-10-28', bottles: 3, emptyReturned: 3 },
    { id: 'del-3', date: '2026-10-31', bottles: 2, emptyReturned: 2 },
  ],
  companyName: 'Aab-e-Noor',
  companyTagline: 'Pure Water, Better Life.',
  companyUrduTitle: 'Premium 19L Drinking Water',
  freeDeliveryPhone: '0333-8811797',
  whatsappPhone: '0334-0139611',
  notes: 'Please return empty bottles to the delivery executive. Thank you for choosing us!',
  createdAt: '2026-10-31T10:00:00Z',
  updatedAt: '2026-10-31T10:30:00Z',
};

export const INITIAL_CUSTOMERS: SavedCustomer[] = [
  {
    id: 'cust-1',
    name: 'Example Customer',
    address: 'Gulshan-e-Iqbal, Karachi',
    phone: '0300 1234567',
    companyBottles: 4,
    clientOwnBottles: 2,
    rate: 120,
    lastBillDate: '2026-10-31',
    totalBaqaya: 340,
  },
  {
    id: 'cust-2',
    name: 'Tariq Mehmood',
    address: 'Block 6, PECHS, Karachi',
    phone: '0321 8765432',
    companyBottles: 6,
    clientOwnBottles: 0,
    rate: 130,
    lastBillDate: '2026-10-29',
    totalBaqaya: 0,
  },
  {
    id: 'cust-3',
    name: 'Dr. Shahzad Clinic',
    address: 'Clifton Block 4, Karachi',
    phone: '0333 9988776',
    companyBottles: 10,
    clientOwnBottles: 5,
    rate: 120,
    lastBillDate: '2026-10-30',
    totalBaqaya: 1200,
  },
];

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
*Free Delivery Hotline:* ${bill.freeDeliveryPhone}
*WhatsApp Orders:* ${bill.whatsappPhone}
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
