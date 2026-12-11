import { WaterBill } from '../types';
import { calculateBillTotals, formatDateDisplay } from './waterBillUtils';

// Helper to draw realistic 3D Water Droplet with radiant cyan glow (Matches on-screen WaterLogo)
function drawDroplet(ctx: CanvasRenderingContext2D, centerX: number, centerY: number, scale = 0.95) {
  ctx.save();
  ctx.translate(centerX - 32 * scale, centerY - 32 * scale);
  ctx.scale(scale, scale);

  // Soft cyan radial glow behind droplet (exact match to on-screen blur-md shade)
  const glow = ctx.createRadialGradient(32, 40, 4, 32, 40, 44);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.65)');
  glow.addColorStop(0.45, 'rgba(56, 189, 248, 0.28)');
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(32, 40, 44, 0, Math.PI * 2);
  ctx.fill();

  // Droplet Main Body
  const dropletBody = new Path2D(
    'M32 5C32 5 11 30 11 44C11 55.598 20.402 60 32 60C43.598 60 53 55.598 53 44C53 30 32 5 32 5Z'
  );
  ctx.fillStyle = '#0284C7';
  ctx.fill(dropletBody);

  // Specular Highlight
  const highlight = new Path2D(
    'M32 9C32 9 15 31 15 43C15 51.5 22 55.5 31 55.5C25 55.5 19 49.5 19 42C19 32 32 15 32 9Z'
  );
  ctx.fillStyle = '#38BDF8';
  ctx.fill(highlight);

  // Internal Reflections
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(28, 46, 6, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(36, 36, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Gentle wave ripple beneath droplet
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, 50);
  ctx.quadraticCurveTo(32, 56, 46, 50);
  ctx.stroke();

  ctx.restore();
}

// Draw checkmark with shield icon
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

// Draw phone handset icon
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

// Draw chat bubble icon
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

export function renderBillToCanvas(bill: WaterBill, isDark = true): HTMLCanvasElement {
  const totals = calculateBillTotals(bill);
  const isPaid = bill.paymentStatus === 'paid' || totals.balanceDue === 0;
  const isPartial = !isPaid && totals.amountPaid > 0 && totals.balanceDue > 0;

  // Exact sleek proportions matching the on-screen card in image_56d5af47.png
  // 490px logical width with 2x scale = 980px HD resolution (perfect mobile portrait card)
  const logicalWidth = 490;
  const scale = 2;

  const deliveryRowsCount = Math.max(bill.deliveries.length, 1);
  const rowHeight = 32;
  const tableRowsHeight = deliveryRowsCount * rowHeight;
  const prevBalExtra = Number(bill.previousBalance) > 0 ? 24 : 0;
  
  // Natural card height hugs the contents cleanly with zero awkward empty stretching
  const baseCanvasHeight = 695;
  const totalLogicalHeight = baseCanvasHeight + tableRowsHeight + prevBalExtra;

  const canvas = document.createElement('canvas');
  canvas.width = logicalWidth * scale;
  canvas.height = totalLogicalHeight * scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.scale(scale, scale);

  // Fonts
  const fontSans = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  const fontMono = '"SF Mono", "Courier New", Courier, monospace';

  // Deep Royal Navy background with subtle vertical shade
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
  const bodyMuted = isDark ? '#94A3B8' : '#64748B';
  const bodyBorder = isDark ? '#172D52' : '#E2E8F0';
  const bodySubCardBg = isDark ? '#081224' : '#F0F9FF';
  const bodySubCardBorder = isDark ? '#182E54' : '#BAE6FD';

  // Overall Background with rounded corners
  ctx.fillStyle = bodyBgGrad;
  ctx.beginPath();
  ctx.roundRect(0, 0, logicalWidth, totalLogicalHeight, 18);
  ctx.fill();

  // Outer Border for entire invoice
  ctx.strokeStyle = bodyBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(0, 0, logicalWidth, totalLogicalHeight, 18);
  ctx.stroke();

  // ==========================================
  // SECTION 1: WHITE BRAND CARD (With Water Droplet & Glowing Shades)
  // ==========================================
  const headerCardHeight = 168;

  // White Card Background with rounded top corners
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(0, 0, logicalWidth, headerCardHeight, [18, 18, 0, 0]);
  ctx.fill();

  // Subtle gradient shade from white to soft sky tint
  const headerGrad = ctx.createLinearGradient(0, 0, 0, headerCardHeight);
  headerGrad.addColorStop(0, '#FFFFFF');
  headerGrad.addColorStop(0.55, '#F0F9FF');
  headerGrad.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = headerGrad;
  ctx.beginPath();
  ctx.roundRect(0, 0, logicalWidth, headerCardHeight, [18, 18, 0, 0]);
  ctx.fill();

  // Water Droplet (Centered at x = logicalWidth / 2, y = 38) with soft cyan radiant glow
  drawDroplet(ctx, logicalWidth / 2, 38, 0.96);

  // Left Tagline Column
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = `600 11px ${fontSans}`;
  ctx.fillText('Quality Drinking Water', 18, 28);

  ctx.fillStyle = '#0369A1';
  ctx.font = `800 13px ${fontSans}`;
  ctx.fillText(bill.companyTagline || 'Pure Water, Better Life.', 18, 46);

  drawShieldCheck(ctx, 18, 54);
  ctx.fillStyle = '#047857';
  ctx.font = `bold 10px ${fontSans}`;
  ctx.fillText('RO & UV Purified', 32, 63);

  // Right Certification Column
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E293B';
  ctx.font = `bold 11px ${fontSans}`;
  ctx.fillText('19-Liter Bottle Service', logicalWidth - 18, 28);

  ctx.fillStyle = '#0369A1';
  ctx.font = `800 13px ${fontSans}`;
  ctx.fillText('Doorstep Delivery', logicalWidth - 18, 46);

  ctx.fillStyle = '#64748B';
  ctx.font = `500 10px ${fontSans}`;
  ctx.fillText('PSQCA Certified Quality', logicalWidth - 18, 63);

  // Center Brand Title: AAB-E-NOOR
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1A365D';
  ctx.font = `900 26px ${fontSans}`;
  ctx.fillText((bill.companyName || 'AAB-E-NOOR').toUpperCase(), logicalWidth / 2, 98);

  // Subtitle: PREMIUM MINERAL WATER
  ctx.fillStyle = '#1E3A8A';
  ctx.font = `bold 11.5px ${fontSans}`;
  ctx.letterSpacing = '1.5px';
  ctx.fillText('PREMIUM MINERAL WATER', logicalWidth / 2, 117);
  ctx.letterSpacing = '0px';

  // Pill Badge: PURE WATER • PURE LIFE
  const pillW = 180;
  const pillH = 21;
  const pillX = (logicalWidth - pillW) / 2;
  const pillY = 127;
  ctx.fillStyle = '#0095D9';
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 10.5);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold 10px ${fontSans}`;
  ctx.letterSpacing = '1px';
  ctx.fillText('PURE WATER • PURE LIFE', logicalWidth / 2, pillY + 14.5);
  ctx.letterSpacing = '0px';

  // ==========================================
  // SECTION 2: PURPLE RIBBON BAR (Free Delivery & WhatsApp)
  // ==========================================
  const ribbonY = headerCardHeight;
  const ribbonH = 34;
  ctx.fillStyle = '#3730A3';
  ctx.fillRect(0, ribbonY, logicalWidth, ribbonH);

  // Free Delivery Phone
  drawPhoneIcon(ctx, 18, ribbonY + 9, '#BAE6FD');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `bold 11px ${fontSans}`;
  ctx.fillText('Free Delivery:', 35, ribbonY + 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold 11.5px ${fontMono}`;
  ctx.fillText(bill.freeDeliveryPhone || '0333-8811797', 118, ribbonY + 22);

  // WhatsApp Phone
  drawChatIcon(ctx, logicalWidth - 210, ribbonY + 9, '#86EFAC');
  ctx.fillStyle = '#86EFAC';
  ctx.font = `bold 11px ${fontSans}`;
  ctx.fillText('WhatsApp:', logicalWidth - 193, ribbonY + 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold 11.5px ${fontMono}`;
  ctx.fillText(bill.whatsappPhone || '0334-0139611', logicalWidth - 130, ribbonY + 22);

  // ==========================================
  // SECTION 3: INVOICE TITLE & META ROW
  // ==========================================
  let curY = ribbonY + ribbonH + 26;

  // Title: DELIVERY INVOICE
  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? '#38BDF8' : '#1E3A8A';
  ctx.font = `900 17px ${fontSans}`;
  ctx.letterSpacing = '2px';
  ctx.fillText('DELIVERY INVOICE', 18, curY);
  ctx.letterSpacing = '0px';

  // Payment Status Badge next to title
  const badgeText = isPaid ? 'PAID' : isPartial ? 'PARTIAL' : 'UNPAID';
  const badgeBg = isPaid ? (isDark ? '#064E3B' : '#DCFCE7') : isPartial ? (isDark ? '#78350F' : '#FEF3C7') : (isDark ? '#881337' : '#FFE4E6');
  const badgeBorder = isPaid ? '#059669' : isPartial ? '#D97706' : '#E11D48';
  const badgeTextColor = isPaid ? (isDark ? '#6EE7B7' : '#15803D') : isPartial ? (isDark ? '#FCD34D' : '#B45309') : (isDark ? '#FDA4AF' : '#BE123C');

  const badgeX = 215;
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
  ctx.font = `bold 10px ${fontMono}`;
  ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + 14);

  // Right side: Invoice No & Date
  ctx.textAlign = 'right';
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 10.5px ${fontSans}`;
  ctx.fillText('INVOICE NO: ', logicalWidth - 95, curY - 3);
  ctx.fillStyle = isDark ? '#38BDF8' : '#1E3A8A';
  ctx.font = `bold 12px ${fontMono}`;
  ctx.fillText(bill.billNumber || 'INV-1001', logicalWidth - 18, curY - 3);

  ctx.fillStyle = bodyMuted;
  ctx.font = `600 10.5px ${fontSans}`;
  ctx.fillText('DATE: ', logicalWidth - 95, curY + 14);
  ctx.fillStyle = bodyText;
  ctx.font = `bold 11px ${fontMono}`;
  ctx.fillText(formatDateDisplay(bill.paidDate || bill.date || ''), logicalWidth - 18, curY + 14);

  // Subtitle
  ctx.textAlign = 'left';
  ctx.fillStyle = bodyMuted;
  ctx.font = `500 10px ${fontSans}`;
  ctx.fillText('19–Liter Drinking Water Delivery Service', 18, curY + 16);

  // Horizontal divider
  curY += 26;
  ctx.strokeStyle = bodyBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(18, curY);
  ctx.lineTo(logicalWidth - 18, curY);
  ctx.stroke();

  // ==========================================
  // SECTION 4: CUSTOMER DETAILS & BOTTLE STATUS
  // ==========================================
  curY += 20;

  // Customer Name
  ctx.textAlign = 'left';
  ctx.fillStyle = bodyMuted;
  ctx.font = `bold 10.5px ${fontSans}`;
  ctx.fillText('CUSTOMER NAME:', 18, curY);
  ctx.fillStyle = bodyText;
  ctx.font = `bold 13.5px ${fontSans}`;
  ctx.fillText((bill.customerName || 'Example Customer').toUpperCase(), 140, curY);

  // Contact Number
  curY += 22;
  ctx.fillStyle = bodyMuted;
  ctx.font = `bold 10.5px ${fontSans}`;
  ctx.fillText('CONTACT NUMBER:', 18, curY);
  ctx.fillStyle = isDark ? '#38BDF8' : '#0284C7';
  ctx.font = `bold 12.5px ${fontMono}`;
  ctx.fillText(bill.contactNo || 'N/A', 140, curY);

  // Delivery Address
  curY += 22;
  ctx.fillStyle = bodyMuted;
  ctx.font = `bold 10.5px ${fontSans}`;
  ctx.fillText('DELIVERY ADDRESS:', 18, curY);
  ctx.fillStyle = isDark ? '#E2E8F0' : '#334155';
  ctx.font = `500 11.5px ${fontSans}`;
  const addressText = (bill.customerAddress || 'N/A').slice(0, 48);
  ctx.fillText(addressText, 140, curY);

  // Empty Bottles Status Box
  curY += 16;
  const bottleBoxH = 40;
  ctx.fillStyle = bodySubCardBg;
  ctx.beginPath();
  ctx.roundRect(18, curY, logicalWidth - 36, bottleBoxH, 8);
  ctx.fill();
  ctx.strokeStyle = bodySubCardBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Company Bottles
  ctx.textAlign = 'left';
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 11px ${fontSans}`;
  ctx.fillText('Company Bottles:', 32, curY + 25);
  ctx.fillStyle = '#F59E0B'; // amber
  ctx.font = `bold 15px ${fontMono}`;
  ctx.fillText(String(bill.companyBottles ?? 4), 140, curY + 26);

  // Vertical Divider
  ctx.strokeStyle = bodyBorder;
  ctx.beginPath();
  ctx.moveTo(logicalWidth / 2, curY + 6);
  ctx.lineTo(logicalWidth / 2, curY + bottleBoxH - 6);
  ctx.stroke();

  // Client Own Bottles
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 11px ${fontSans}`;
  ctx.fillText('Client Own Bottles:', logicalWidth / 2 + 14, curY + 25);
  ctx.fillStyle = isDark ? '#38BDF8' : '#0284C7';
  ctx.font = `bold 15px ${fontMono}`;
  ctx.fillText(String(bill.clientOwnBottles ?? 2), logicalWidth / 2 + 130, curY + 26);

  curY += bottleBoxH + 18;

  // ==========================================
  // SECTION 5: DELIVERIES TABLE
  // ==========================================
  // Table Header Bar
  ctx.fillStyle = isDark ? '#162C52' : '#E0F2FE';
  ctx.beginPath();
  ctx.roundRect(18, curY, logicalWidth - 36, 28, 5);
  ctx.fill();

  ctx.fillStyle = isDark ? '#38BDF8' : '#1E3A8A';
  ctx.font = `bold 10.5px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText('#', 34, curY + 18);
  ctx.textAlign = 'left';
  ctx.fillText('DATE', 58, curY + 18);
  ctx.textAlign = 'center';
  ctx.fillText('BOTTLES', 260, curY + 18);
  ctx.textAlign = 'right';
  ctx.fillText('RATE', 365, curY + 18);
  ctx.fillText('AMOUNT', logicalWidth - 30, curY + 18);

  curY += 30;

  // Table Rows
  if (bill.deliveries.length === 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = bodyMuted;
    ctx.font = `italic 11px ${fontSans}`;
    ctx.fillText('No delivery entries recorded.', logicalWidth / 2, curY + 20);
    curY += rowHeight;
  } else {
    bill.deliveries.forEach((d, idx) => {
      if (idx % 2 === 1) {
        ctx.fillStyle = isDark ? '#0F1E38' : '#F8FAFC';
        ctx.fillRect(18, curY, logicalWidth - 36, rowHeight);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = bodyMuted;
      ctx.font = `10.5px ${fontSans}`;
      ctx.fillText(String(idx + 1), 34, curY + 21);

      ctx.textAlign = 'left';
      ctx.fillStyle = bodyText;
      ctx.font = `500 11.5px ${fontSans}`;
      ctx.fillText(formatDateDisplay(d.date), 58, curY + 21);

      ctx.textAlign = 'center';
      ctx.fillStyle = bodyText;
      ctx.font = `bold 13px ${fontMono}`;
      ctx.fillText(String(d.bottles), 260, curY + 21);

      // Rate - Bold White for high visibility
      ctx.textAlign = 'right';
      ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
      ctx.font = `bold 12.5px ${fontMono}`;
      ctx.fillText(`Rs ${bill.ratePerBottle}`, 365, curY + 21);

      // Amount
      ctx.fillStyle = isDark ? '#38BDF8' : '#1E3A8A';
      ctx.font = `bold 12.5px ${fontMono}`;
      const itemAmt = (Number(d.bottles) || 0) * (Number(bill.ratePerBottle) || 0);
      ctx.fillText(`Rs ${itemAmt}`, logicalWidth - 30, curY + 21);

      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : '#F1F5F9';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(18, curY + rowHeight);
      ctx.lineTo(logicalWidth - 18, curY + rowHeight);
      ctx.stroke();

      curY += rowHeight;
    });
  }

  curY += 12;

  // ==========================================
  // SECTION 6: FINANCIAL TOTALS BREAKDOWN
  // ==========================================
  ctx.strokeStyle = bodyBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(18, curY);
  ctx.lineTo(logicalWidth - 18, curY);
  ctx.stroke();

  curY += 22;

  const leftLabelX = 26;
  const rightLabelX = logicalWidth - 175;
  const rightValX = logicalWidth - 30;

  // Total Bottles Delivered
  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? '#E2E8F0' : '#475569';
  ctx.font = `600 12px ${fontSans}`;
  ctx.fillText('Total Bottles Delivered:', leftLabelX, curY);
  ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
  ctx.font = `bold 13px ${fontMono}`;
  ctx.fillText(`${totals.totalBottles} Bottles`, leftLabelX + 155, curY);

  // Deliveries Subtotal
  ctx.textAlign = 'right';
  ctx.fillStyle = isDark ? '#E2E8F0' : '#475569';
  ctx.font = `600 12px ${fontSans}`;
  ctx.fillText('Deliveries Subtotal:', rightLabelX, curY);
  ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
  ctx.font = `bold 13px ${fontMono}`;
  ctx.fillText(`Rs ${totals.currentDeliveriesAmount}`, rightValX, curY);

  curY += 25;

  if (Number(bill.previousBalance) > 0) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#F59E0B';
    ctx.font = `12px ${fontSans}`;
    ctx.fillText('Previous Balance:', rightLabelX, curY);
    ctx.font = `bold 12.5px ${fontMono}`;
    ctx.fillText(`Rs ${bill.previousBalance}`, rightValX, curY);
    curY += 25;
  }

  // Grand Total Card Box (Highlighted, Professional)
  const grandBoxH = 36;
  const grandBoxW = 215;
  const grandBoxX = logicalWidth - grandBoxW - 24;
  ctx.fillStyle = isDark ? '#0E2242' : '#F0F9FF';
  ctx.beginPath();
  ctx.roundRect(grandBoxX, curY - 20, grandBoxW, grandBoxH, 7);
  ctx.fill();
  ctx.strokeStyle = isDark ? '#1D3C6E' : '#BAE6FD';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? '#38BDF8' : '#1E3A8A';
  ctx.font = `bold 13px ${fontSans}`;
  ctx.fillText('Grand Total:', grandBoxX + 14, curY + 3);

  ctx.textAlign = 'right';
  ctx.fillStyle = isDark ? '#FFFFFF' : '#1E3A8A';
  ctx.font = `900 17.5px ${fontMono}`;
  ctx.fillText(`Rs ${totals.grandTotal}`, grandBoxX + grandBoxW - 14, curY + 3);

  curY += 34;

  // Amount Paid
  ctx.textAlign = 'right';
  ctx.fillStyle = '#10B981';
  ctx.font = `bold 12px ${fontSans}`;
  ctx.fillText('Amount Paid (Cash/Online):', rightLabelX, curY);
  ctx.font = `bold 13px ${fontMono}`;
  ctx.fillText(`Rs ${totals.amountPaid}`, rightValX, curY);

  curY += 30;

  // Balance Due Banner Box
  const dueBoxH = 38;
  const isDue = totals.balanceDue > 0;
  const dueBg = isDue ? (isDark ? '#4C0519' : '#FFE4E6') : (isDark ? '#064E3B' : '#D1FAE5');
  const dueBorder = isDue ? '#BE123C' : '#059669';
  const dueColor = isDue ? (isDark ? '#FDA4AF' : '#BE123C') : (isDark ? '#6EE7B7' : '#047857');

  const dueBoxW = 215;
  const dueBoxX = logicalWidth - dueBoxW - 24;

  ctx.fillStyle = dueBg;
  ctx.beginPath();
  ctx.roundRect(dueBoxX, curY - 22, dueBoxW, dueBoxH, 7);
  ctx.fill();
  ctx.strokeStyle = dueBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = dueColor;
  ctx.textAlign = 'left';
  ctx.font = `bold 12px ${fontSans}`;
  ctx.fillText('BALANCE DUE:', dueBoxX + 14, curY + 2);

  ctx.textAlign = 'right';
  ctx.font = `900 17.5px ${fontMono}`;
  ctx.fillText(`Rs ${totals.balanceDue}`, dueBoxX + dueBoxW - 14, curY + 2);

  curY += 46;

  // ==========================================
  // SECTION 7: WATERMARK RUBBER STAMP
  // ==========================================
  ctx.save();
  ctx.translate(logicalWidth / 2, 470);
  ctx.rotate((-15 * Math.PI) / 180);

  const stampStrokeColor = isPaid
    ? 'rgba(16, 185, 129, 0.20)'
    : isPartial
    ? 'rgba(217, 119, 6, 0.20)'
    : 'rgba(220, 38, 38, 0.20)';

  ctx.strokeStyle = stampStrokeColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-125, -32, 250, 64, 13);
  ctx.stroke();

  ctx.fillStyle = stampStrokeColor;
  ctx.textAlign = 'center';
  ctx.font = `900 36px ${fontSans}`;
  ctx.letterSpacing = '5px';
  ctx.fillText(badgeText, 0, 11);
  ctx.letterSpacing = '0px';

  ctx.font = `bold 10px ${fontMono}`;
  ctx.fillText(
    isPaid
      ? `Rs ${totals.amountPaid} · ${formatDateDisplay(bill.paidDate || bill.date || '')}`
      : `Due: Rs ${totals.balanceDue}`,
    0,
    25
  );
  ctx.restore();

  // ==========================================
  // SECTION 8: SIGNATURES BLOCK
  // ==========================================
  ctx.strokeStyle = isDark ? '#475569' : '#94A3B8';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);

  ctx.beginPath();
  ctx.moveTo(40, curY + 16);
  ctx.lineTo(170, curY + 16);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(logicalWidth - 170, curY + 16);
  ctx.lineTo(logicalWidth - 40, curY + 16);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.fillStyle = bodyMuted;
  ctx.font = `600 10px ${fontSans}`;
  ctx.fillText('Authorized Signature', 105, curY + 30);
  ctx.fillText('Customer Signature', logicalWidth - 105, curY + 30);

  curY += 46;

  // ==========================================
  // SECTION 9: FOOTER NOTE
  // ==========================================
  ctx.fillStyle = bodyMuted;
  ctx.font = `italic 10px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    `"${bill.notes || 'Please return empty bottles to the delivery executive. Thank you!'}"`,
    logicalWidth / 2,
    curY + 6
  );

  ctx.font = `9.5px ${fontMono}`;
  ctx.fillStyle = isDark ? '#64748B' : '#94A3B8';
  ctx.fillText(
    'Computer Generated Invoice · PSQCA Standard Approved RO Mineral Water',
    logicalWidth / 2,
    curY + 22
  );

  return canvas;
}
