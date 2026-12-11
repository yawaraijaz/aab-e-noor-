import React, { useState } from 'react';
import { Sparkles, CornerDownLeft, Loader2 } from 'lucide-react';
import { WaterBill } from '../types';

interface SmartVoiceOrTextInputProps {
  onApplyParsedBill: (parsed: Partial<WaterBill>) => void;
  currentRate: number;
}

export const SmartVoiceOrTextInput: React.FC<SmartVoiceOrTextInputProps> = ({
  onApplyParsedBill,
  currentRate,
}) => {
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleQuickParse = (text: string) => {
    if (!text.trim()) return;
    setIsProcessing(true);

    setTimeout(() => {
      try {
        const lower = text.toLowerCase();
        const today = new Date().toISOString().split('T')[0];

        // Extract numbers for bottles
        let bottles = 2;
        const bottleMatch = lower.match(/(\d+)\s*(?:bottle|bottles|botal|bot)/);
        if (bottleMatch) {
          bottles = parseInt(bottleMatch[1], 10);
        } else {
          const numMatch = lower.match(/\b([1-9]|1[0-9]|20)\b/);
          if (numMatch) {
            bottles = parseInt(numMatch[1], 10);
          }
        }

        // Extract Rate
        let rate = currentRate || 120;
        const rateMatch = lower.match(/(?:rate|price)\s*[:=]?\s*(\d+)/) || lower.match(/(\d+)\s*(?:rate|rs|rupees)/);
        if (rateMatch) {
          rate = parseInt(rateMatch[1], 10);
        }

        // Extract Amount Paid
        let paid = 0;
        let isPaid = false;
        const paidMatch = lower.match(/(?:paid|cash|received)\s*[:=]?\s*(\d+)/) || lower.match(/(\d+)\s*(?:paid)/);
        if (paidMatch) {
          paid = parseInt(paidMatch[1], 10);
          isPaid = paid > 0;
        } else if (lower.includes('paid') || lower.includes('full payment')) {
          paid = bottles * rate;
          isPaid = true;
        } else if (lower.includes('unpaid') || lower.includes('due') || lower.includes('pending')) {
          isPaid = false;
          paid = 0;
        }

        // Extract Area
        let address = '';
        const areas = ['gulshan', 'dha', 'clifton', 'pechs', 'nazimabad', 'johar', 'defence', 'malir', 'north nazimabad', 'bahria', 'satellite town'];
        for (const area of areas) {
          if (lower.includes(area)) {
            address = area.toUpperCase();
            break;
          }
        }

        // Customer Name approximation
        const cleaned = text
          .replace(/(\d+)\s*(?:bottle|bottles|botal|rate|rs|rupay|diya|paid|cash)/gi, '')
          .replace(/(?:rate|cash|due|unpaid|paid)\s*[:=]?\s*\d*/gi, '')
          .trim();

        const words = cleaned.split(/\s+/).filter(w => w.length > 2);
        let name = '';
        if (words.length > 0) {
          name = words.slice(0, 2).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        }

        onApplyParsedBill({
          customerName: name || 'Customer Name',
          customerAddress: address ? `${address}, Delivery Point` : 'Delivery Address',
          ratePerBottle: rate,
          amountPaid: paid,
          paymentStatus: isPaid ? 'paid' : 'unpaid',
          deliveries: [
            {
              id: 'del-' + Date.now(),
              date: today,
              bottles: bottles,
              emptyReturned: bottles,
            },
          ],
        });

        setInputText('');
      } finally {
        setIsProcessing(false);
      }
    }, 200);
  };

  return (
    <div className="bg-[#081324] border border-[#1A335B] rounded-xl p-3 mb-4 shadow-sm">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Quick Auto-Fill (Type One Line)</span>
        </div>
        <span className="text-[10px] text-slate-400 hidden sm:inline">
          e.g. "Tariq Gulshan 4 bottles 120 rate 500 paid"
        </span>
      </div>

      <div className="relative flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleQuickParse(inputText);
            }
          }}
          placeholder="Type here: Customer name, bottle quantity, rate, and payment amount..."
          className="flex-1 px-3 py-2 rounded-lg bg-[#0C1B33] border border-[#1E3B6A] text-white text-xs placeholder-slate-500 outline-none focus:border-sky-400 transition-colors"
        />

        <button
          type="button"
          disabled={isProcessing || !inputText.trim()}
          onClick={() => handleQuickParse(inputText)}
          className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0 shadow-sm"
        >
          {isProcessing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <>
              <span>Generate</span>
              <CornerDownLeft className="w-3 h-3" />
            </>
          )}
        </button>
      </div>

      {/* Quick Example Chips */}
      <div className="flex items-center gap-1.5 mt-2 overflow-x-auto text-[10px] text-slate-400 scrollbar-none">
        <span className="shrink-0 text-slate-500">Quick Samples:</span>
        <button
          type="button"
          onClick={() => handleQuickParse('Tariq Gulshan 3 bottles 120 rate 360 paid')}
          className="px-2 py-0.5 rounded bg-[#102340] hover:bg-[#183664] text-sky-300 border border-[#1B3560] whitespace-nowrap cursor-pointer"
        >
          Tariq 3 bottles 120 rate paid
        </button>
        <button
          type="button"
          onClick={() => handleQuickParse('Dr Asad Clifton 5 bottles 130 rate unpaid')}
          className="px-2 py-0.5 rounded bg-[#102340] hover:bg-[#183664] text-sky-300 border border-[#1B3560] whitespace-nowrap cursor-pointer"
        >
          Dr Asad 5 bottles unpaid
        </button>
      </div>
    </div>
  );
};
