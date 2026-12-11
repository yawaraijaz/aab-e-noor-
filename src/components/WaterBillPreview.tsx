import React, { useState, useRef } from 'react';
import { WaterBill } from '../types';
import { calculateBillTotals, formatDateDisplay, openWhatsAppWithBill, createWhatsAppBillMessage } from '../utils/waterBillUtils';
import { WaterLogo } from './WaterLogo';
import { Printer, Share2, Copy, Check, Moon, Sun, Download, Image as ImageIcon, Loader2, Send, X, PhoneForwarded } from 'lucide-react';
import { renderBillToCanvas } from '../utils/canvasBillGenerator';

interface WaterBillPreviewProps {
  bill: WaterBill;
  theme?: 'dark' | 'paper';
  onThemeChange?: (theme: 'dark' | 'paper') => void;
}

export const WaterBillPreview: React.FC<WaterBillPreviewProps> = ({
  bill,
  theme: controlledTheme,
  onThemeChange,
}) => {
  const [internalTheme, setInternalTheme] = useState<'dark' | 'paper'>('dark');
  const theme = controlledTheme || internalTheme;
  const setTheme = onThemeChange || setInternalTheme;

  const [copied, setCopied] = useState(false);
  const [accountCopied, setAccountCopied] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const billCardRef = useRef<HTMLDivElement>(null);

  const totals = calculateBillTotals(bill);

  const handleCopyText = () => {
    const text = createWhatsAppBillMessage(bill);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // WhatsApp to Specific Customer (if number exists) or Pick Any Contact
  const handleWhatsAppCustomer = () => {
    openWhatsAppWithBill(bill, false);
  };

  // WhatsApp to ANY Contact (Opens contact picker in WhatsApp)
  const handleWhatsAppPickAny = () => {
    openWhatsAppWithBill(bill, true);
  };

  // Mobile Native Share (Android Sheet) with Picture!
  const handleAndroidShare = async () => {
    setIsGeneratingImage(true);
    const text = createWhatsAppBillMessage(bill);

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      const canvas = renderBillToCanvas(bill, theme === 'dark');
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));

      if (blob) {
        const file = new File([blob], `Bill_${bill.billNumber || '1001'}.png`, { type: 'image/png' });
        
        // Android / iOS native file share directly to WhatsApp
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `${bill.companyName || 'Aab-e-Noor'} Delivery Invoice`,
            text: text,
          });
          setIsGeneratingImage(false);
          return;
        }
      }

      // If file share not supported, open the image modal so user can tap & share picture
      if (blob) {
        const blobUrl = URL.createObjectURL(blob);
        setGeneratedImageUrl(blobUrl);
        setShowImageModal(true);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        console.error('Share error', err);
      }
    } finally {
      setIsGeneratingImage(false);
    }
  };

  // Download Image directly to phone memory
  const handleSavePicture = async () => {
    setIsGeneratingImage(true);
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      // Direct pure Canvas rendering (100% reliable, zero CSS bugs!)
      const canvas = renderBillToCanvas(bill, theme === 'dark');
      
      canvas.toBlob((blob) => {
        if (!blob) {
          setIsGeneratingImage(false);
          return;
        }

        const blobUrl = URL.createObjectURL(blob);
        setGeneratedImageUrl(blobUrl);
        setShowImageModal(true);

        // Direct browser file download
        const downloadLink = document.createElement('a');
        downloadLink.href = blobUrl;
        downloadLink.download = `Invoice_${bill.billNumber || '1001'}_${bill.customerName.replace(/\s+/g, '_') || 'Customer'}.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();
        setIsGeneratingImage(false);
      }, 'image/png');
    } catch (err) {
      console.error('Save picture failed', err);
      setIsGeneratingImage(false);
      alert('Could not generate image. Please try Print / PDF.');
    }
  };

  const isPaid = bill.paymentStatus === 'paid' || totals.balanceDue === 0;
  const isPartial = !isPaid && totals.amountPaid > 0 && totals.balanceDue > 0;

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Top Controls Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 mb-3 px-1 text-xs">
        {/* Theme Switcher Toggle */}
        <div className="flex items-center gap-1 bg-[#091528] p-1 rounded-xl border border-[#182E54]">
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              theme === 'dark'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Moon className="w-3 h-3" />
            <span>Royal Dark</span>
          </button>
          <button
            type="button"
            onClick={() => setTheme('paper')}
            className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              theme === 'paper'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sun className="w-3 h-3" />
            <span>Paper White</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={handleCopyText}
            className="px-2.5 py-1.5 rounded-xl bg-[#0F223F] hover:bg-[#183664] text-sky-300 border border-[#1E3B68] transition-colors flex items-center gap-1 cursor-pointer"
            title="Copy text breakdown"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="p-1.5 rounded-xl bg-[#122442] hover:bg-[#1A335E] text-slate-200 border border-[#234277] transition-colors cursor-pointer"
            title="Print or save as PDF"
          >
            <Printer className="w-3.5 h-3.5 text-sky-400" />
          </button>
        </div>
      </div>

      {/* Prominent Mobile Action Buttons (Right above Bill) */}
      <div className="no-print grid grid-cols-2 gap-2 mb-3">
        <button
          type="button"
          onClick={handleAndroidShare}
          disabled={isGeneratingImage}
          className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/50 cursor-pointer transition-all active:scale-[0.98]"
        >
          <Share2 className="w-4 h-4" />
          <span>Share (Android Menu)</span>
        </button>

        <button
          type="button"
          disabled={isGeneratingImage}
          onClick={handleSavePicture}
          className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-sky-950/50 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50"
        >
          {isGeneratingImage ? (
            <Loader2 className="w-4 h-4 animate-spin text-white" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>{isGeneratingImage ? 'Processing...' : 'Save Picture'}</span>
        </button>
      </div>

      {/* Second Row of Quick Sharing: WhatsApp options */}
      <div className="no-print grid grid-cols-2 gap-2 mb-3">
        <button
          type="button"
          onClick={handleWhatsAppPickAny}
          className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/40 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>WhatsApp (Any Chat)</span>
        </button>

        <button
          type="button"
          onClick={handleWhatsAppCustomer}
          className="py-2 px-3 rounded-xl bg-[#0E233F] hover:bg-[#163660] text-emerald-400 border border-emerald-500/30 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <PhoneForwarded className="w-3.5 h-3.5" />
          <span>Customer WhatsApp</span>
        </button>
      </div>

      {/* Main Delivery Bill Container */}
      <div
        id="printable-delivery-bill"
        ref={billCardRef}
        className={`w-full rounded-2xl overflow-hidden shadow-2xl transition-all relative print-container border ${
          theme === 'dark'
            ? 'bg-[#0B172E] text-slate-100 border-[#1B3560]'
            : 'bg-white text-slate-900 border-slate-300 shadow-xl'
        }`}
      >
        {/* Top Official Brand Logo & Header Strip */}
        <WaterLogo
          companyName={bill.companyName || 'AAB-E-NOOR'}
          tagline={bill.companyTagline || 'Pure Water, Better Life.'}
          freeDeliveryPhone={bill.freeDeliveryPhone || '0333-8811797'}
          whatsappPhone={bill.whatsappPhone || '0334-0139611'}
          theme={theme}
        />

        {/* Bill Content Body */}
        <div className="p-4 sm:p-6 relative overflow-hidden font-sans">
          {/* Bill Title & Serial Header */}
          <div className={`pb-3.5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            theme === 'dark' ? 'border-[#172D52]' : 'border-slate-200'
          }`}>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className={`text-base sm:text-lg font-extrabold tracking-wider uppercase font-sans ${
                  theme === 'dark' ? 'text-sky-300' : 'text-[#1E3A8A]'
                }`}>
                  DELIVERY INVOICE
                </h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                  isPaid
                    ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800'
                    : isPartial
                    ? 'bg-amber-950/80 text-amber-300 border border-amber-800'
                    : 'bg-rose-950/80 text-rose-300 border border-rose-800'
                }`}>
                  {isPaid ? 'PAID' : isPartial ? 'PARTIAL' : 'UNPAID'}
                </span>
              </div>
              <span className={`text-[11px] block mt-0.5 font-medium ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
              }`}>
                19-Liter Drinking Water Delivery Service
              </span>
            </div>

            {/* Bill Number & Date Block */}
            <div className={`text-left sm:text-right text-xs tabular-nums ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
            }`}>
              <div className="flex items-center sm:justify-end gap-1.5">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Invoice No:</span>
                <span className={`font-bold font-mono ${theme === 'dark' ? 'text-sky-300' : 'text-[#1E3A8A]'}`}>
                  {bill.billNumber || 'INV-1001'}
                </span>
              </div>
              <div className="flex items-center sm:justify-end gap-1.5 mt-0.5 text-[11px]">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Date:</span>
                <span className="font-semibold">
                  {formatDateDisplay(bill.paidDate || bill.date || new Date().toISOString().split('T')[0])}
                </span>
              </div>
            </div>
          </div>

          {/* Customer & Bottle Khata Grid */}
          <div className={`py-3.5 border-b text-xs sm:text-sm space-y-2.5 ${
            theme === 'dark' ? 'border-[#172D52]' : 'border-slate-200'
          }`}>
            {/* Customer Name */}
            <div className="grid grid-cols-12 gap-2 items-baseline">
              <span className={`col-span-5 sm:col-span-4 font-semibold text-[11px] uppercase tracking-wider ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
              }`}>
                Customer Name
              </span>
              <span className={`col-span-7 sm:col-span-8 font-bold text-sm ${
                theme === 'dark' ? 'text-white' : 'text-slate-900'
              }`}>
                {bill.customerName || 'Example Customer'}
              </span>
            </div>

            {/* Contact No */}
            <div className="grid grid-cols-12 gap-2 items-baseline">
              <span className={`col-span-5 sm:col-span-4 font-semibold text-[11px] uppercase tracking-wider ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
              }`}>
                Contact Number
              </span>
              <span className={`col-span-7 sm:col-span-8 font-bold text-xs sm:text-sm tracking-wide tabular-nums ${
                theme === 'dark' ? 'text-sky-300' : 'text-[#0284C7]'
              }`}>
                {bill.contactNo || '0300 1234567'}
              </span>
            </div>

            {/* Customer Address */}
            <div className="grid grid-cols-12 gap-2 items-baseline">
              <span className={`col-span-5 sm:col-span-4 font-semibold text-[11px] uppercase tracking-wider ${
                theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
              }`}>
                Delivery Address
              </span>
              <span className={`col-span-7 sm:col-span-8 text-xs leading-relaxed font-medium ${
                theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
              }`}>
                {bill.customerAddress || 'Example: Gulshan-e-Iqbal, Karachi'}
              </span>
            </div>

            {/* Empty Bottles Status Strip */}
            <div className={`mt-2 p-2.5 rounded-xl grid grid-cols-2 gap-3 border ${
              theme === 'dark'
                ? 'bg-[#091528] border-[#182E54]'
                : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                  Company Bottles
                </span>
                <span className={`font-bold text-xs sm:text-sm px-2.5 py-0.5 rounded-md border tabular-nums ${
                  theme === 'dark'
                    ? 'bg-slate-800/80 text-amber-300 border-amber-500/30'
                    : 'bg-amber-50 text-amber-900 border-amber-200'
                }`}>
                  {bill.companyBottles ?? 4}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 border-l pl-3 border-slate-700/40">
                <span className={`text-[11px] font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                  Client Own Bottles
                </span>
                <span className={`font-bold text-xs sm:text-sm px-2.5 py-0.5 rounded-md border tabular-nums ${
                  theme === 'dark'
                    ? 'bg-slate-800/80 text-sky-300 border-slate-700'
                    : 'bg-sky-50 text-sky-900 border-sky-200'
                }`}>
                  {bill.clientOwnBottles ?? 2}
                </span>
              </div>
            </div>
          </div>

          {/* Deliveries Detailed Table */}
          <div className="py-3">
            <div className="w-full">
              {/* Table Header */}
              <div className={`grid grid-cols-12 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider pb-2 px-1 border-b ${
                theme === 'dark'
                  ? 'text-slate-400 border-slate-700/60'
                  : 'text-slate-600 border-slate-300'
              }`}>
                <span className="col-span-1 text-center text-slate-500">#</span>
                <span className="col-span-4">Date</span>
                <span className="col-span-2 text-center">Bottles</span>
                <span className="col-span-2 text-right">Rate</span>
                <span className="col-span-3 text-right">Amount</span>
              </div>

              {/* Table Rows */}
              <div className={`divide-y text-xs tabular-nums ${
                theme === 'dark' ? 'divide-slate-800/60' : 'divide-slate-100'
              }`}>
                {bill.deliveries.length === 0 ? (
                  <div className="py-6 text-center text-slate-400 text-xs italic">
                    No delivery entries added yet.
                  </div>
                ) : (
                  bill.deliveries.map((delivery, index) => {
                    const itemAmount = (Number(delivery.bottles) || 0) * (Number(bill.ratePerBottle) || 0);
                    return (
                      <div
                        key={delivery.id}
                        className={`grid grid-cols-12 py-2.5 px-1 items-center transition-colors ${
                          theme === 'dark'
                            ? 'text-slate-200 hover:bg-white/[0.03]'
                            : 'text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <span className="col-span-1 text-center text-[11px] font-medium text-slate-500">
                          {index + 1}
                        </span>
                        <span className={`col-span-4 font-semibold text-xs ${
                          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                        }`}>
                          {formatDateDisplay(delivery.date)}
                        </span>
                        <span className={`col-span-2 text-center font-bold text-xs sm:text-sm ${
                          theme === 'dark' ? 'text-white' : 'text-slate-900'
                        }`}>
                          {delivery.bottles}
                        </span>
                        <span className={`col-span-2 text-right font-semibold text-xs sm:text-sm ${
                          theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                        }`}>
                          Rs {bill.ratePerBottle}
                        </span>
                        <span className={`col-span-3 text-right font-bold text-xs sm:text-sm tracking-tight ${
                          theme === 'dark' ? 'text-white' : 'text-slate-900'
                        }`}>
                          Rs {itemAmount.toLocaleString()}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Table Footer Subtotal Row (Aligned directly beneath Bottles, Rate & Amount columns) */}
              <div className={`grid grid-cols-12 py-2.5 px-1.5 items-center rounded-b-lg border-t-2 tabular-nums ${
                theme === 'dark'
                  ? 'bg-[#102240]/90 border-[#254B85] text-white'
                  : 'bg-sky-50/90 border-sky-300 text-slate-900'
              }`}>
                <span className={`col-span-5 text-[10.5px] sm:text-xs font-extrabold uppercase tracking-wider pl-1 ${
                  theme === 'dark' ? 'text-sky-300' : 'text-[#1E3A8A]'
                }`}>
                  Subtotal
                </span>
                <span className="col-span-2 text-center font-extrabold text-xs sm:text-sm whitespace-nowrap">
                  {totals.totalBottles} <span className="text-[10px] font-semibold opacity-80">QTY</span>
                </span>
                <span className={`col-span-2 text-right font-bold text-xs whitespace-nowrap ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  Rs {bill.ratePerBottle}
                </span>
                <span className={`col-span-3 text-right font-extrabold text-xs sm:text-sm tracking-tight whitespace-nowrap ${
                  theme === 'dark' ? 'text-sky-300' : 'text-[#1E3A8A]'
                }`}>
                  Rs {totals.currentDeliveriesAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Financial Totals Breakdown */}
          <div className={`pt-2.5 space-y-2.5 text-xs sm:text-sm tabular-nums`}>
            {Number(bill.previousBalance) > 0 && (
              <div className="flex justify-between items-center gap-2 px-1 text-amber-400">
                <span className="font-medium">Previous Balance</span>
                <span className="font-bold whitespace-nowrap">Rs {Number(bill.previousBalance).toLocaleString()}</span>
              </div>
            )}

            {/* Grand Total */}
            <div className={`flex justify-between items-center font-bold px-3.5 py-2.5 rounded-xl border ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-[#0C1A30] via-[#0E203B] to-[#0A162B] border-[#1E3865] text-white shadow-sm'
                : 'bg-slate-100 border-slate-300 text-slate-900'
            }`}>
              <span className={`text-xs sm:text-sm font-bold uppercase tracking-wider ${
                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
              }`}>
                Grand Total
              </span>
              <span className={`text-base sm:text-xl font-extrabold tracking-tight whitespace-nowrap ${
                theme === 'dark' ? 'text-white' : 'text-slate-900'
              }`}>
                Rs {totals.grandTotal.toLocaleString()}
              </span>
            </div>

            {/* Paid Amount */}
            <div className="flex justify-between items-center gap-2 px-1 font-semibold text-xs sm:text-sm">
              <span className={`flex items-center gap-1.5 flex-wrap ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-700'}`}>
                <span>Amount Paid (Cash / Online)</span>
                <span className="text-[11px] font-normal opacity-80">
                  ({formatDateDisplay(bill.paidDate || bill.date || '')})
                </span>
              </span>
              <span className={`font-bold text-xs sm:text-sm whitespace-nowrap ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-700'}`}>
                Rs {totals.amountPaid.toLocaleString()}
              </span>
            </div>

            {/* Balance Due Card */}
            <div className={`flex justify-between items-center px-3.5 py-2.5 rounded-xl font-bold shadow-sm ${
              totals.balanceDue > 0
                ? theme === 'dark'
                  ? 'bg-gradient-to-r from-[#290B14] to-[#1C070E] border border-rose-800/60 text-rose-200'
                  : 'bg-rose-50 border border-rose-300 text-rose-900'
                : theme === 'dark'
                ? 'bg-gradient-to-r from-[#062419] to-[#051A12] border border-emerald-800/60 text-emerald-200'
                : 'bg-emerald-50 border border-emerald-300 text-emerald-900'
            }`}>
              <span className="text-xs font-extrabold tracking-wider uppercase">
                {totals.balanceDue > 0 ? 'Balance Due' : 'All Cleared (Paid)'}
              </span>
              <span className="text-base sm:text-xl font-black tracking-tight whitespace-nowrap">
                Rs {totals.balanceDue.toLocaleString()}
              </span>
            </div>

            {/* Bank / NayaPay Payment Details Card */}
            <div className={`mt-3 p-3.5 rounded-xl border relative overflow-hidden ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-[#0B1A32] via-[#091427] to-[#060D1A] border-[#1E3A66]'
                : 'bg-gradient-to-br from-slate-50 to-sky-50/60 border-slate-200 text-slate-800'
            }`}>
              <div className={`flex items-center justify-between pb-2.5 border-b mb-2.5 ${
                theme === 'dark' ? 'border-slate-800/80' : 'border-slate-200'
              }`}>
                <span className={`text-[10.5px] font-bold uppercase tracking-wider ${
                  theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Online / Bank Transfer Payment
                </span>
                <span className="text-[10.5px] font-extrabold px-2.5 py-0.5 rounded bg-[#FF6B00]/15 text-[#FF8533] border border-[#FF6B00]/30 tracking-wide whitespace-nowrap">
                  {bill.bankName || 'NayaPay'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className={`text-[10px] block uppercase font-semibold tracking-wider ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    Account / Mobile No.
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`font-extrabold text-sm sm:text-base tracking-wide tabular-nums select-all ${
                      theme === 'dark' ? 'text-white' : 'text-slate-900'
                    }`}>
                      {bill.accountNumber || '03338811797'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(bill.accountNumber || '03338811797');
                        setAccountCopied(true);
                        setTimeout(() => setAccountCopied(false), 2000);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title="Copy account number"
                    >
                      {accountCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="sm:text-right">
                  <span className={`text-[10px] block uppercase font-semibold tracking-wider ${
                    theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    Account Title
                  </span>
                  <span className={`font-bold text-sm block mt-0.5 ${
                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}>
                    {bill.accountTitle || 'Yawar Aijaz Bhutto'}
                  </span>
                </div>
              </div>
              <div className={`mt-2.5 pt-2.5 border-t flex items-center justify-center text-[11px] ${
                theme === 'dark' ? 'border-slate-800/80 text-slate-300' : 'border-slate-200 text-slate-700'
              }`}>
                <div className="flex items-center justify-center gap-1.5 flex-wrap text-center">
                  <span className="font-normal opacity-90">Please share screenshot of payment on WhatsApp:</span>
                  <strong className={`font-extrabold tracking-wide text-xs px-2 py-0.5 rounded border tabular-nums ${
                    theme === 'dark'
                      ? 'text-sky-300 bg-sky-950/60 border-sky-700/40'
                      : 'text-sky-900 bg-sky-100 border-sky-200'
                  }`}>
                    {bill.accountNumber || '03338811797'}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Watermark Rubber Ink Stamp (PAID or UNPAID) */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden z-0 select-none">
            {isPaid ? (
              <div className="border-[4px] sm:border-[5px] border-emerald-500/15 text-emerald-500/15 dark:border-emerald-400/15 dark:text-emerald-400/15 px-6 py-2 rounded-2xl text-4xl sm:text-5xl font-black uppercase tracking-[0.22em] rotate-[-16deg] select-none flex flex-col items-center">
                <span>PAID</span>
                <span className="text-[10px] tracking-normal opacity-80 -mt-0.5 font-bold tabular-nums">
                  Rs {totals.amountPaid.toLocaleString()} · {formatDateDisplay(bill.paidDate || bill.date || '')}
                </span>
              </div>
            ) : isPartial ? (
              <div className="border-[4px] sm:border-[5px] border-amber-500/15 text-amber-500/15 dark:border-amber-400/15 dark:text-amber-400/15 px-5 py-2 rounded-2xl text-3xl sm:text-5xl font-black uppercase tracking-[0.22em] rotate-[-16deg] select-none flex flex-col items-center">
                <span>PARTIAL</span>
                <span className="text-[9px] tracking-normal opacity-80 -mt-0.5 font-bold tabular-nums">
                  Paid: Rs {totals.amountPaid.toLocaleString()} | Due: Rs {totals.balanceDue.toLocaleString()}
                </span>
              </div>
            ) : (
              <div className="border-[4px] sm:border-[5px] border-rose-500/15 text-rose-500/15 dark:border-rose-400/15 dark:text-rose-400/15 px-5 py-2 rounded-2xl text-3xl sm:text-5xl font-black uppercase tracking-[0.22em] rotate-[-16deg] select-none flex flex-col items-center">
                <span>UNPAID</span>
                <span className="text-[9px] tracking-normal opacity-80 -mt-0.5 font-bold tabular-nums">
                  Due: Rs {totals.balanceDue.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {/* Signatures & Authentication Strip */}
          <div className={`mt-6 pt-4 border-t grid grid-cols-2 gap-4 text-center text-[10.5px] ${
            theme === 'dark' ? 'border-[#172D52] text-slate-400' : 'border-slate-200 text-slate-500'
          }`}>
            <div className="flex flex-col items-center">
              <div className={`w-28 sm:w-36 border-b border-dashed mb-1.5 h-7 flex items-end justify-center ${
                theme === 'dark' ? 'border-slate-600' : 'border-slate-400'
              }`}></div>
              <span className="font-semibold uppercase tracking-wider">Authorized Signature</span>
            </div>

            <div className="flex flex-col items-center">
              <div className={`w-28 sm:w-36 border-b border-dashed mb-1.5 h-7 flex items-end justify-center ${
                theme === 'dark' ? 'border-slate-600' : 'border-slate-400'
              }`}></div>
              <span className="font-semibold uppercase tracking-wider">Customer Signature</span>
            </div>
          </div>

          {/* Official Notes & Footer */}
          <div className={`mt-4 pt-3 border-t text-center space-y-1 ${
            theme === 'dark' ? 'border-slate-800/80' : 'border-slate-100'
          }`}>
            <p className={`text-[11px] italic leading-relaxed ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
            }`}>
              "{bill.notes || 'Please return empty bottles to the delivery executive. Thank you!'}"
            </p>
            <div className="text-[10px] text-slate-500 font-medium pt-0.5">
              Computer Generated Invoice · PSQCA Standard Approved RO Mineral Water
            </div>
          </div>
        </div>
      </div>

      {/* Picture Ready / Gallery Modal for Phone */}
      {showImageModal && generatedImageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fadeIn no-print">
          <div className="bg-[#0B1527] border border-[#1E3B6A] w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100">
            <div className="p-3.5 border-b border-[#182E54] flex items-center justify-between">
              <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Invoice Picture Created!</span>
              </span>
              <button
                type="button"
                onClick={() => setShowImageModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 text-center">
              <p className="text-[11px] text-slate-400 mb-2">
                Saved to device storage. You can also <strong>tap and hold (long press)</strong> the image below to save directly to your gallery:
              </p>

              {/* Preview Image in Modal */}
              <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-1 mb-3">
                <img
                  src={generatedImageUrl}
                  alt="Generated Invoice"
                  className="w-full h-auto rounded-lg shadow-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={generatedImageUrl}
                  download={`Invoice_${bill.billNumber || 'BILL'}.png`}
                  className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download File</span>
                </a>

                <button
                  type="button"
                  onClick={handleAndroidShare}
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share (Any App)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
