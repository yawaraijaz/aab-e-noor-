import { WaterBill } from '../types';
import { calculateBillTotals, formatDateDisplay } from './waterBillUtils';

// Helper to draw realistic 3D Water Droplet with radiant cyan glow (Matches on-screen WaterLogo)
function drawDroplet(ctx: CanvasRenderingContext2D, centerX: number, centerY: number, scale = 0.95) {
  ctx.save();
  ctx.translate(centerX - 32 * scale, centerY - 32 * scale);
  ctx.scale(scale, scale);

  const glow = ctx.createRadialGradient(32, 40, 4, 32, 40, 44);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.65)');
  glow.addColorStop(0.45, 'rgba(56, 189, 248, 0.28)');
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(32, 40, 44, 0, Math.PI * 2);
  ctx.fill();

  const dropletBody = new Path2D(
    'M32 5C32 5 11 30 11 44C11 55.598 20.402 60 32 60C43.598 60 53 55.598 53 44C53 30 32 5 32 5Z'
  );
  ctx.fillStyle = '#0284C7';
  ctx.fill(dropletBody);

  const highlight = new Path2D(
    'M32 9C32 9 15 31 15 43C15 51.5 22 55.5 31 55.5C25 55.5 19 49.5 19 42C19 32 32 15 32 9Z'
  );
  ctx.fillStyle = '#38BDF8';
  ctx.fill(highlight);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(28, 46, 6, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(36, 36, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, 50);
  ctx.quadraticCurveTo(32, 56, 46, 50);
  ctx.stroke();

  ctx.restore();
}

function drawShieldCheck(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 1.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(x + 4.5, y);
  ctx.lineTo(x + 9, y + 2);
  ctx.lineTo(x + 9, y + 5);
  ctx.quadraticCurveTo(x + 9, y + 9, x + 4.5, y + 11);
  ctx.quadraticCurveTo(x, y + 9, x, y + 5);
  ctx.lineTo(x, y + 2);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + 2.5, y + 5.5);
  ctx.lineTo(x + 4, y + 7);
  ctx.lineTo(x + 7, y + 4);
  ctx.stroke();

  ctx.restore();
}

function drawPhoneIcon(ctx: CanvasRenderingContext2D, x: number, y: number, color = '#BAE6FD') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x + 6, y + 6, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x + 6, y + 6, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawChatIcon(ctx: CanvasRenderingContext2D, x: number, y: number, color = '#86EFAC') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x + 6, y + 6, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x + 6, y + 6, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 2): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, -3)}...` : last;
  }
  return lines.length > 0 ? lines : ['N/A'];
}

export function renderBillToCanvas(bill: WaterBill, isDark = true): HTMLCanvasElement {
  const totals = calculateBillTotals(bill);
  const isPaid = bill.paymentStatus === 'paid' || totals.balanceDue === 0;
  const isPartial = !isPaid && totals.amountPaid > 0 && totals.balanceDue > 0;

  // 520px logical width @ 2x scale = 1040px crisp HD portrait invoice
  const logicalWidth = 520;
  const scale = 2;
  const padX = 22;
  const contentW = logicalWidth - padX * 2;

  const fontSans = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  const fontCode = '"JetBrains Mono", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, monospace';

  // Measure wrapped address lines before allocating canvas height
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  let addressLines: string[] = [bill.customerAddress || 'N/A'];
  if (mCtx) {
    mCtx.font = `500 12px ${fontSans}`;
    addressLines = wrapLines(mCtx, bill.customerAddress || 'N/A', contentW - 135, 2);
  }
  const extraAddressHeight = addressLines.length > 1 ? 16 : 0;

  const deliveryRowsCount = Math.max(bill.deliveries.length, 1);
  const rowHeight = 34;
  const tableRowsHeight = deliveryRowsCount * rowHeight;
  const prevBalExtra = Number(bill.previousBalance) > 0 ? 26 : 0;

  const headerCardHeight = 168;
  const ribbonH = 36;
  // Exact pixel-matched vertical budget for all sections below ribbon
  const bodyFixedHeight =
    26 + 28 + // invoice title + divider
    20 + 22 + 22 + extraAddressHeight + // customer info
    16 + 42 + 18 + // bottles strip + margin
    30 + // table header
    tableRowsHeight +
    34 + 14 + // table subtotal footer row + gap
    prevBalExtra +
    42 + 22 + // grand total box + spacing to amount paid
    18 + // amount paid to balance due
    40 + 18 + // balance due box (offset -4) + spacing
    104 + 20 + // NayaPay card + margin
    50 + // signatures
    37; // footer note + bottom padding

  const totalLogicalHeight = headerCardHeight + ribbonH + bodyFixedHeight;

  const canvas = document.createElement('canvas');
  canvas.width = logicalWidth * scale;
  canvas.height = totalLogicalHeight * scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.scale(scale, scale);

  // Subtle vertical gradient background
  const bodyBgGrad = ctx.createLinearGradient(0, 0, 0, totalLogicalHeight);
  if (isDark) {
    bodyBgGrad.addColorStop(0, '#0B172E');
    bodyBgGrad.addColorStop(0.5, '#09152B');
    bodyBgGrad.addColorStop(1, '#071120');
  } else {
    bodyBgGrad.addColorStop(0, '#FFFFFF');
    bodyBgGrad.addColorStop(1, '#F8FAFC');
  }

  const bodyText = isDark ? '#FFFFFF' : '#0F172A';
  const bodySecondary = isDark ? '#E2E8F0' : '#334155';
  const bodyMuted = isDark ? '#94A3B8' : '#64748B';
  const bodyBorder = isDark ? '#172D52' : '#E2E8F0';
  const bodySubCardBg = isDark ? '#081224' : '#F0F9FF';
  const bodySubCardBorder = isDark ? '#182E54' : '#BAE6FD';

  ctx.fillStyle = bodyBgGrad;
  ctx.beginPath();
  ctx.roundRect(0, 0, logicalWidth, totalLogicalHeight, 18);
  ctx.fill();

  ctx.strokeStyle = bodyBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(0, 0, logicalWidth, totalLogicalHeight, 18);
  ctx.stroke();

  // ==========================================
  // SECTION 1: WHITE BRAND CARD
  // ==========================================
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, logicalWidth, headerCardHeight, [18, 18, 0, 0]);
  ctx.fill();

  const headerGrad = ctx.createLinearGradient(0, 0, 0, headerCardHeight);
  headerGrad.addColorStop(0, '#FFFFFF');
  headerGrad.addColorStop(0.55, '#F0F9FF');
  headerGrad.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = headerGrad;
  ctx.beginPath();
  ctx.roundRect(0, 0, logicalWidth, headerCardHeight, [18, 18, 0, 0]);
  ctx.fill();

  drawDroplet(ctx, logicalWidth / 2, 38, 0.96);

  // Left Tagline Column
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = `600 11px ${fontSans}`;
  ctx.fillText('Quality Drinking Water', padX, 28);

  ctx.fillStyle = '#0369A1';
  ctx.font = `800 13px ${fontSans}`;
  ctx.fillText(bill.companyTagline || 'Pure Water, Better Life.', padX, 46);

  drawShieldCheck(ctx, padX, 54);
  ctx.fillStyle = '#047857';
  ctx.font = `700 10.5px ${fontSans}`;
  ctx.fillText('RO & UV Purified', padX + 14, 63);

  // Right Certification Column
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E293B';
  ctx.font = `700 11px ${fontSans}`;
  ctx.fillText('19-Liter Bottle Service', logicalWidth - padX, 28);

  ctx.fillStyle = '#0369A1';
  ctx.font = `800 13px ${fontSans}`;
  ctx.fillText('Doorstep Delivery', logicalWidth - padX, 46);

  ctx.fillStyle = '#64748B';
  ctx.font = `500 10.5px ${fontSans}`;
  ctx.fillText('PSQCA Certified Quality', logicalWidth - padX, 63);

  // Center Brand Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1A365D';
  ctx.font = `800 26px ${fontSans}`;
  ctx.fillText((bill.companyName || 'AAB-E-NOOR').toUpperCase(), logicalWidth / 2, 99);

  ctx.fillStyle = '#1E3A8A';
  ctx.font = `700 11.5px ${fontSans}`;
  ctx.letterSpacing = '1.8px';
  ctx.fillText('PREMIUM MINERAL WATER', logicalWidth / 2, 118);
  ctx.letterSpacing = '0px';

  // Pure Water Tagline Badge
  const pillW = 186;
  const pillH = 22;
  const pillX = (logicalWidth - pillW) / 2;
  const pillY = 128;
  ctx.fillStyle = '#0095D9';
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 11);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 10px ${fontSans}`;
  ctx.letterSpacing = '1px';
  ctx.fillText('PURE WATER  ·  PURE LIFE', logicalWidth / 2, pillY + 15);
  ctx.letterSpacing = '0px';

  // ==========================================
  // SECTION 2: INDIGO RIBBON BAR
  // ==========================================
  const ribbonY = headerCardHeight;
  ctx.fillStyle = '#3730A3';
  ctx.fillRect(0, ribbonY, logicalWidth, ribbonH);

  // Free Delivery Phone (Left)
  drawPhoneIcon(ctx, padX, ribbonY + 11, '#BAE6FD');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `600 11.5px ${fontSans}`;
  const freeLabel = 'Free Delivery: ';
  ctx.fillText(freeLabel, padX + 17, ribbonY + 22);
  const freeLabelW = ctx.measureText(freeLabel).width;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 12px ${fontSans}`;
  ctx.fillText(bill.freeDeliveryPhone || '0333-8811797', padX + 17 + freeLabelW, ribbonY + 22);

  // WhatsApp Phone (Right aligned cleanly)
  const waNum = bill.whatsappPhone || '0334-0139611';
  ctx.font = `700 12px ${fontSans}`;
  const waNumW = ctx.measureText(waNum).width;
  ctx.font = `600 11.5px ${fontSans}`;
  const waLabel = 'WhatsApp: ';
  const waLabelW = ctx.measureText(waLabel).width;
  const waStartX = logicalWidth - padX - waNumW - waLabelW - 17;

  drawChatIcon(ctx, waStartX, ribbonY + 11, '#86EFAC');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#86EFAC';
  ctx.font = `600 11.5px ${fontSans}`;
  ctx.fillText(waLabel, waStartX + 17, ribbonY + 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 12px ${fontSans}`;
  ctx.fillText(waNum, waStartX + 17 + waLabelW, ribbonY + 22);

  // ==========================================
  // SECTION 3: INVOICE TITLE & META ROW
  // ==========================================
  let curY = ribbonY + ribbonH + 26;

  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? '#38BDF8' : '#1E3A8A';
  ctx.font = `800 16.5px ${fontSans}`;
  ctx.letterSpacing = '1.2px';
  const invTitle = 'DELIVERY INVOICE';
  ctx.fillText(invTitle, padX, curY);
  const titleW = ctx.measureText(invTitle).width;
  ctx.letterSpacing = '0px';

  // Payment Status Badge measured next to title
  const badgeText = isPaid ? 'PAID' : isPartial ? 'PARTIAL' : 'UNPAID';
  const badgeBg = isPaid ? (isDark ? '#064E3B' : '#DCFCE7') : isPartial ? (isDark ? '#78350F' : '#FEF3C7') : (isDark ? '#881337' : '#FFE4E6');
  const badgeBorder = isPaid ? '#059669' : isPartial ? '#D97706' : '#E11D48';
  const badgeTextColor = isPaid ? (isDark ? '#6EE7B7' : '#15803D') : isPartial ? (isDark ? '#FCD34D' : '#B45309') : (isDark ? '#FDA4AF' : '#BE123C');

  const badgeX = padX + titleW + 12;
  const badgeY = curY - 15;
  const badgeW = 64;
  const badgeH = 20;

  ctx.fillStyle = badgeBg;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 5);
  ctx.fill();
  ctx.strokeStyle = badgeBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = badgeTextColor;
  ctx.font = `700 10px ${fontSans}`;
  ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + 13.5);

  // Right side: Invoice No & Date (clean right-aligned stack)
  const invNoVal = bill.billNumber || 'INV-1001';
  ctx.textAlign = 'right';
  ctx.font = `700 12.5px ${fontCode}`;
  const invNoValW = ctx.measureText(invNoVal).width;
  ctx.fillStyle = isDark ? '#38BDF8' : '#1E3A8A';
  ctx.fillText(invNoVal, logicalWidth - padX, curY - 2);

  ctx.fillStyle = bodyMuted;
  ctx.font = `600 10.5px ${fontSans}`;
  ctx.fillText('INVOICE NO: ', logicalWidth - padX - invNoValW - 4, curY - 2);

  const dateVal = formatDateDisplay(bill.paidDate || bill.date || '');
  ctx.font = `600 11.5px ${fontSans}`;
  const dateValW = ctx.measureText(dateVal).width;
  ctx.fillStyle = bodyText;
  ctx.fillText(dateVal, logicalWidth - padX, curY + 15);

  ctx.fillStyle = bodyMuted;
  ctx.font = `600 10.5px ${fontSans}`;
  ctx.fillText('DATE: ', logicalWidth - padX - dateValW - 4, curY + 15);

  // Subtitle
  ctx.textAlign = 'left';
  ctx.fillStyle = bodyMuted;
  ctx.font = `500 11px ${fontSans}`;
  ctx.fillText('19-Liter Drinking Water Delivery Service', padX, curY + 16);

  // Horizontal divider
  curY += 28;
  ctx.strokeStyle = bodyBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, curY);
  ctx.lineTo(logicalWidth - padX, curY);
  ctx.stroke();

  // ==========================================
  // SECTION 4: CUSTOMER DETAILS & BOTTLE STATUS
  // ==========================================
  curY += 20;
  const valColX = padX + 135;

  // Customer Name
  ctx.textAlign = 'left';
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 10.5px ${fontSans}`;
  ctx.fillText('CUSTOMER NAME', padX, curY);
  ctx.fillStyle = bodyText;
  ctx.font = `700 13.5px ${fontSans}`;
  ctx.fillText((bill.customerName || 'Example Customer').toUpperCase(), valColX, curY);

  // Contact Number
  curY += 22;
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 10.5px ${fontSans}`;
  ctx.fillText('CONTACT NUMBER', padX, curY);
  ctx.fillStyle = isDark ? '#38BDF8' : '#0284C7';
  ctx.font = `700 13px ${fontSans}`;
  ctx.fillText(bill.contactNo || 'N/A', valColX, curY);

  // Delivery Address (Cleanly wrapped)
  curY += 22;
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 10.5px ${fontSans}`;
  ctx.fillText('DELIVERY ADDRESS', padX, curY);
  ctx.fillStyle = bodySecondary;
  ctx.font = `500 12px ${fontSans}`;
  addressLines.forEach((line, idx) => {
    ctx.fillText(line, valColX, curY + idx * 16);
  });
  curY += (addressLines.length - 1) * 16;

  // Empty Bottles Status Box
  curY += 16;
  const bottleBoxH = 42;
  ctx.fillStyle = bodySubCardBg;
  ctx.beginPath();
  ctx.roundRect(padX, curY, contentW, bottleBoxH, 8);
  ctx.fill();
  ctx.strokeStyle = bodySubCardBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  const midX = logicalWidth / 2;

  // Company Bottles (Left half)
  ctx.textAlign = 'left';
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 11.5px ${fontSans}`;
  ctx.fillText('Company Bottles', padX + 14, curY + 25.5);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#F59E0B';
  ctx.font = `800 15px ${fontSans}`;
  ctx.fillText(String(bill.companyBottles ?? 0), midX - 16, curY + 26.5);

  // Vertical Divider
  ctx.strokeStyle = bodyBorder;
  ctx.beginPath();
  ctx.moveTo(midX, curY + 8);
  ctx.lineTo(midX, curY + bottleBoxH - 8);
  ctx.stroke();

  // Client Own Bottles (Right half)
  ctx.textAlign = 'left';
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 11.5px ${fontSans}`;
  ctx.fillText('Client Own Bottles', midX + 16, curY + 25.5);

  ctx.textAlign = 'right';
  ctx.fillStyle = isDark ? '#38BDF8' : '#0284C7';
  ctx.font = `800 15px ${fontSans}`;
  ctx.fillText(String(bill.clientOwnBottles ?? 0), logicalWidth - padX - 14, curY + 26.5);

  curY += bottleBoxH + 18;

  // ==========================================
  // SECTION 5: DELIVERIES TABLE
  // ==========================================
  ctx.fillStyle = isDark ? '#162C52' : '#E0F2FE';
  ctx.beginPath();
  ctx.roundRect(padX, curY, contentW, 28, 6);
  ctx.fill();

  const colIdxX = padX + 16;
  const colDateX = padX + 42;
  const colBotX = padX + contentW * 0.52;
  const colRateX = padX + contentW * 0.74;
  const colAmtX = logicalWidth - padX - 12;

  ctx.fillStyle = isDark ? '#7DD3FC' : '#1E3A8A';
  ctx.font = `700 10.5px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText('#', colIdxX, curY + 18);
  ctx.textAlign = 'left';
  ctx.fillText('DATE', colDateX, curY + 18);
  ctx.textAlign = 'center';
  ctx.fillText('BOTTLES', colBotX, curY + 18);
  ctx.textAlign = 'right';
  ctx.fillText('RATE', colRateX, curY + 18);
  ctx.fillText('AMOUNT', colAmtX, curY + 18);

  curY += 30;

  if (bill.deliveries.length === 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = bodyMuted;
    ctx.font = `italic 12px ${fontSans}`;
    ctx.fillText('No delivery entries recorded.', logicalWidth / 2, curY + 21);
    curY += rowHeight;
  } else {
    bill.deliveries.forEach((d, idx) => {
      if (idx % 2 === 1) {
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.025)' : '#F8FAFC';
        ctx.fillRect(padX, curY, contentW, rowHeight);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = bodyMuted;
      ctx.font = `600 11px ${fontSans}`;
      ctx.fillText(String(idx + 1), colIdxX, curY + 21);

      ctx.textAlign = 'left';
      ctx.fillStyle = bodySecondary;
      ctx.font = `600 12px ${fontSans}`;
      ctx.fillText(formatDateDisplay(d.date), colDateX, curY + 21);

      ctx.textAlign = 'center';
      ctx.fillStyle = bodyText;
      ctx.font = `700 13px ${fontSans}`;
      ctx.fillText(String(d.bottles), colBotX, curY + 21);

      ctx.textAlign = 'right';
      ctx.fillStyle = isDark ? '#CBD5E1' : '#334155';
      ctx.font = `600 12.5px ${fontSans}`;
      ctx.fillText(`Rs ${bill.ratePerBottle}`, colRateX, curY + 21);

      ctx.fillStyle = bodyText;
      ctx.font = `700 13px ${fontSans}`;
      const itemAmt = (Number(d.bottles) || 0) * (Number(bill.ratePerBottle) || 0);
      ctx.fillText(`Rs ${itemAmt.toLocaleString()}`, colAmtX, curY + 21);

      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : '#F1F5F9';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, curY + rowHeight);
      ctx.lineTo(logicalWidth - padX, curY + rowHeight);
      ctx.stroke();

      curY += rowHeight;
    });
  }

  // Table Subtotal Row (Aligned directly beneath BOTTLES, RATE, AMOUNT columns)
  const subBarH = 34;
  ctx.fillStyle = isDark ? '#102240' : '#EFF6FF';
  ctx.beginPath();
  ctx.roundRect(padX, curY + 1, contentW, subBarH - 1, [0, 0, 6, 6]);
  ctx.fill();

  ctx.strokeStyle = isDark ? '#254B85' : '#93C5FD';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(padX, curY);
  ctx.lineTo(logicalWidth - padX, curY);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? '#7DD3FC' : '#1E3A8A';
  ctx.font = `700 10.5px ${fontSans}`;
  ctx.letterSpacing = '0.6px';
  ctx.fillText('SUBTOTAL', padX + 12, curY + 21);
  ctx.letterSpacing = '0px';

  ctx.textAlign = 'center';
  ctx.fillStyle = bodyText;
  ctx.font = `800 12.5px ${fontSans}`;
  ctx.fillText(`${totals.totalBottles} QTY`, colBotX, curY + 21);

  ctx.textAlign = 'right';
  ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
  ctx.font = `700 12px ${fontSans}`;
  ctx.fillText(`Rs ${bill.ratePerBottle}`, colRateX, curY + 21);

  ctx.fillStyle = isDark ? '#38BDF8' : '#1E3A8A';
  ctx.font = `800 13px ${fontSans}`;
  ctx.fillText(`Rs ${totals.currentDeliveriesAmount.toLocaleString()}`, colAmtX, curY + 21);

  curY += subBarH + 14;

  // ==========================================
  // SECTION 6: FINANCIAL TOTALS BREAKDOWN
  // ==========================================
  const rowLeftX = padX + 4;
  const rowRightX = logicalWidth - padX - 4;

  // Optional Previous Balance Row
  if (Number(bill.previousBalance) > 0) {
    curY += 14;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F59E0B';
    ctx.font = `600 12.5px ${fontSans}`;
    ctx.fillText('Previous Balance', rowLeftX, curY);

    ctx.textAlign = 'right';
    ctx.font = `700 13.5px ${fontSans}`;
    ctx.fillText(`Rs ${Number(bill.previousBalance).toLocaleString()}`, rowRightX, curY);
    curY += 12;
  }

  // Grand Total Full-Width Highlight Card
  const grandBoxH = 42;
  const grandBoxY = curY;
  ctx.fillStyle = isDark ? '#0C1A30' : '#F1F5F9';
  ctx.beginPath();
  ctx.roundRect(padX, grandBoxY, contentW, grandBoxH, 8);
  ctx.fill();
  ctx.strokeStyle = isDark ? '#1E3865' : '#CBD5E1';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? '#CBD5E1' : '#334155';
  ctx.font = `700 12px ${fontSans}`;
  ctx.letterSpacing = '0.8px';
  ctx.fillText('GRAND TOTAL', padX + 14, grandBoxY + 25.5);
  ctx.letterSpacing = '0px';

  ctx.textAlign = 'right';
  ctx.fillStyle = bodyText;
  ctx.font = `800 18.5px ${fontSans}`;
  ctx.fillText(`Rs ${totals.grandTotal.toLocaleString()}`, logicalWidth - padX - 14, grandBoxY + 27);

  curY = grandBoxY + grandBoxH + 22;

  // Amount Paid Row
  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? '#34D399' : '#059669';
  ctx.font = `700 12.5px ${fontSans}`;
  ctx.fillText('Amount Paid (Cash / Online)', rowLeftX, curY);

  ctx.textAlign = 'right';
  ctx.font = `700 14px ${fontSans}`;
  ctx.fillText(`Rs ${totals.amountPaid.toLocaleString()}`, rowRightX, curY);

  curY += 20;

  // Balance Due Full-Width Banner Card
  const dueBoxH = 44;
  const dueBoxY = curY - 6;
  const isDue = totals.balanceDue > 0;
  const dueBg = isDue ? (isDark ? '#290B14' : '#FFE4E6') : (isDark ? '#062419' : '#D1FAE5');
  const dueBorder = isDue ? '#9F1239' : '#047857';
  const dueColor = isDue ? (isDark ? '#FDA4AF' : '#9F1239') : (isDark ? '#6EE7B7' : '#047857');

  ctx.fillStyle = dueBg;
  ctx.beginPath();
  ctx.roundRect(padX, dueBoxY, contentW, dueBoxH, 8);
  ctx.fill();
  ctx.strokeStyle = dueBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = dueColor;
  ctx.textAlign = 'left';
  ctx.font = `800 12px ${fontSans}`;
  ctx.letterSpacing = '0.8px';
  ctx.fillText(isDue ? 'BALANCE DUE' : 'ALL CLEARED (PAID)', padX + 14, dueBoxY + 26.5);
  ctx.letterSpacing = '0px';

  ctx.textAlign = 'right';
  ctx.font = `800 19px ${fontSans}`;
  ctx.fillText(`Rs ${totals.balanceDue.toLocaleString()}`, logicalWidth - padX - 14, dueBoxY + 28);

  curY = dueBoxY + dueBoxH + 18;

  // ==========================================
  // SECTION 6B: NAYAPAY ONLINE PAYMENT DETAILS CARD (Spacious 2-Column)
  // ==========================================
  const payCardH = 104;
  const payCardX = padX;
  const payCardY = curY;

  const payCardGrad = ctx.createLinearGradient(payCardX, payCardY, payCardX + contentW, payCardY + payCardH);
  if (isDark) {
    payCardGrad.addColorStop(0, '#0B1A32');
    payCardGrad.addColorStop(0.5, '#091528');
    payCardGrad.addColorStop(1, '#060E1C');
  } else {
    payCardGrad.addColorStop(0, '#F8FAFC');
    payCardGrad.addColorStop(1, '#F0F9FF');
  }
  ctx.fillStyle = payCardGrad;
  ctx.beginPath();
  ctx.roundRect(payCardX, payCardY, contentW, payCardH, 10);
  ctx.fill();

  ctx.strokeStyle = isDark ? '#1E3A66' : '#CBD5E1';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Header row
  ctx.textAlign = 'left';
  ctx.fillStyle = bodyMuted;
  ctx.font = `700 10px ${fontSans}`;
  ctx.letterSpacing = '0.8px';
  ctx.fillText('ONLINE / BANK TRANSFER PAYMENT', payCardX + 14, payCardY + 20);
  ctx.letterSpacing = '0px';

  // Bank / NayaPay tag on right
  const bankLabel = bill.bankName || 'NayaPay';
  ctx.font = `700 10.5px ${fontSans}`;
  const npBadgeW = Math.max(66, ctx.measureText(bankLabel).width + 20);
  const npBadgeH = 19;
  const npBadgeX = payCardX + contentW - npBadgeW - 14;
  const npBadgeY = payCardY + 7;
  ctx.fillStyle = isDark ? 'rgba(255, 107, 0, 0.18)' : '#FFF7ED';
  ctx.beginPath();
  ctx.roundRect(npBadgeX, npBadgeY, npBadgeW, npBadgeH, 5);
  ctx.fill();
  ctx.strokeStyle = '#FF6B00';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FF8533';
  ctx.font = `700 10.5px ${fontSans}`;
  ctx.fillText(bankLabel, npBadgeX + npBadgeW / 2, npBadgeY + 13);

  // Divider 1
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(payCardX + 14, payCardY + 32);
  ctx.lineTo(payCardX + contentW - 14, payCardY + 32);
  ctx.stroke();

  // Left Column: Account / Mobile No.
  ctx.textAlign = 'left';
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 9.5px ${fontSans}`;
  ctx.fillText('ACCOUNT / MOBILE NO.', payCardX + 14, payCardY + 47);

  ctx.fillStyle = bodyText;
  ctx.font = `800 14.5px ${fontSans}`;
  ctx.fillText(bill.accountNumber || '03338811797', payCardX + 14, payCardY + 65);

  // Right Column: Account Title
  ctx.textAlign = 'right';
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 9.5px ${fontSans}`;
  ctx.fillText('ACCOUNT TITLE', payCardX + contentW - 14, payCardY + 47);

  ctx.fillStyle = bodyText;
  ctx.font = `700 13.5px ${fontSans}`;
  ctx.fillText(bill.accountTitle || 'Yawar Aijaz Bhutto', payCardX + contentW - 14, payCardY + 65);

  // Divider 2
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.07)' : '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(payCardX + 14, payCardY + 76);
  ctx.lineTo(payCardX + contentW - 14, payCardY + 76);
  ctx.stroke();

  // Bottom WhatsApp screenshot instruction (centered cleanly)
  const notePrefix = 'Please share screenshot of payment on WhatsApp: ';
  const notePhone = bill.accountNumber || '03338811797';
  ctx.font = `500 10.5px ${fontSans}`;
  const prefixW = ctx.measureText(notePrefix).width;
  ctx.font = `700 11px ${fontSans}`;
  const phoneW = ctx.measureText(notePhone).width;
  const noteTotalW = prefixW + phoneW;
  const noteStartX = (logicalWidth - noteTotalW) / 2;

  ctx.textAlign = 'left';
  ctx.fillStyle = bodyMuted;
  ctx.font = `500 10.5px ${fontSans}`;
  ctx.fillText(notePrefix, noteStartX, payCardY + 93);

  ctx.fillStyle = isDark ? '#38BDF8' : '#0284C7';
  ctx.font = `700 11px ${fontSans}`;
  ctx.fillText(notePhone, noteStartX + prefixW, payCardY + 93);

  curY = payCardY + payCardH + 20;

  // ==========================================
  // SECTION 7: WATERMARK RUBBER STAMP
  // ==========================================
  ctx.save();
  ctx.translate(logicalWidth / 2, Math.min(480, totalLogicalHeight * 0.5));
  ctx.rotate((-15 * Math.PI) / 180);

  const stampStrokeColor = isPaid
    ? 'rgba(16, 185, 129, 0.16)'
    : isPartial
    ? 'rgba(217, 119, 6, 0.16)'
    : 'rgba(220, 38, 38, 0.16)';

  ctx.strokeStyle = stampStrokeColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-125, -32, 250, 64, 13);
  ctx.stroke();

  ctx.fillStyle = stampStrokeColor;
  ctx.textAlign = 'center';
  ctx.font = `800 34px ${fontSans}`;
  ctx.letterSpacing = '4px';
  ctx.fillText(badgeText, 0, 10);
  ctx.letterSpacing = '0px';

  ctx.font = `700 10.5px ${fontSans}`;
  ctx.fillText(
    isPaid
      ? `Rs ${totals.amountPaid.toLocaleString()} · ${formatDateDisplay(bill.paidDate || bill.date || '')}`
      : `Due: Rs ${totals.balanceDue.toLocaleString()}`,
    0,
    24
  );
  ctx.restore();

  // ==========================================
  // SECTION 8: SIGNATURES BLOCK
  // ==========================================
  ctx.strokeStyle = isDark ? '#475569' : '#94A3B8';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);

  ctx.beginPath();
  ctx.moveTo(46, curY + 18);
  ctx.lineTo(184, curY + 18);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(logicalWidth - 184, curY + 18);
  ctx.lineTo(logicalWidth - 46, curY + 18);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 10.5px ${fontSans}`;
  ctx.fillText('Authorized Signature', 115, curY + 34);
  ctx.fillText('Customer Signature', logicalWidth - 115, curY + 34);

  curY += 50;

  // ==========================================
  // SECTION 9: FOOTER NOTE
  // ==========================================
  ctx.fillStyle = bodyMuted;
  ctx.font = `italic 10.5px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    `"${bill.notes || 'Please return empty bottles to the delivery executive. Thank you!'}"`,
    logicalWidth / 2,
    curY + 4
  );

  ctx.font = `500 9.5px ${fontSans}`;
  ctx.fillStyle = isDark ? '#64748B' : '#94A3B8';
  ctx.fillText(
    'Computer Generated Invoice · PSQCA Standard Approved RO Mineral Water',
    logicalWidth / 2,
    curY + 21
  );

  return canvas;
}
