import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type {
  Bid,
  CropListing,
  LogisticsRequest,
  Profile,
  Transaction,
} from '@/types/domain';
import { downloadTextFile, formatDate, formatDateTime, formatINR } from '@/lib/utils';

export interface InvoiceBundle {
  transaction: Transaction;
  farmer?: Profile | null;
  buyer?: Profile | null;
  listing?: CropListing | null;
  bid?: Bid | null;
  logistics?: LogisticsRequest | null;
}

export interface TransactionReportOptions {
  transactions: Transaction[];
  user?: Profile | null;
  title?: string;
  scopeLabel?: string;
  dateRange?: {
    from?: string;
    to?: string;
  };
  statusFilter?: string;
  profiles?: Profile[];
  logisticsRequests?: LogisticsRequest[];
}

type RGB = [number, number, number];

const BRAND_FOREST: RGB = [20, 83, 45];
const BRAND_EMERALD: RGB = [22, 163, 74];
const BRAND_MINT_BG: RGB = [240, 253, 244];
const BRAND_SURFACE: RGB = [248, 250, 247];
const BRAND_BORDER: RGB = [213, 226, 216];
const TEXT_DARK: RGB = [23, 35, 27];
const TEXT_MUTED: RGB = [85, 105, 92];
const STATUS_AMBER_BG: RGB = [254, 243, 199];
const STATUS_AMBER_TEXT: RGB = [146, 64, 14];
const STATUS_PAID_BG: RGB = [220, 252, 231];
const STATUS_PAID_TEXT: RGB = [20, 83, 45];
const STATUS_MUTED_BG: RGB = [241, 245, 249];
const STATUS_MUTED_TEXT: RGB = [71, 85, 105];

/**
 * Formats INR cleanly for built-in PDF fonts (avoids missing ₹ glyph issues in standard Helvetica).
 */
export function formatPdfINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `INR ${safe.toLocaleString('en-IN')}`;
}

export function getSettlementLabel(method: Transaction['settlementMethod']): string {
  return method === 'buyer_prepaid_wallet'
    ? 'Buyer Prepaid Wallet (Instant Escrow)'
    : 'Escrow Pending Settlement';
}

export function buildVerificationCode(tx: Transaction): string {
  const seed = `${tx.id}|${tx.receiptNumber}|${tx.totalAmount}|${tx.farmerId}|${tx.buyerId}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `AGC-VER-${hex}`;
}

function getLastTableY(doc: jsPDF, fallbackY: number): number {
  const docWithTable = doc as unknown as { lastAutoTable?: { finalY?: number } };
  return docWithTable.lastAutoTable?.finalY ?? fallbackY;
}

function sanitizeFileSegment(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getStatusColors(status: Transaction['paymentStatus']): { bg: RGB; text: RGB } {
  if (status === 'paid') return { bg: STATUS_PAID_BG, text: STATUS_PAID_TEXT };
  if (status === 'pending') return { bg: STATUS_AMBER_BG, text: STATUS_AMBER_TEXT };
  return { bg: STATUS_MUTED_BG, text: STATUS_MUTED_TEXT };
}

/**
 * Generates and downloads an official A4 PDF Trade Invoice for a settled or pending auction deal.
 */
export function generateInvoicePDF(bundle: InvoiceBundle): string {
  const { transaction: tx, farmer, buyer, listing, bid, logistics } = bundle;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const verificationCode = buildVerificationCode(tx);

  // Top Header Banner
  doc.setFillColor(...BRAND_FOREST);
  doc.rect(0, 0, pageWidth, 38, 'F');
  doc.setFillColor(...BRAND_EMERALD);
  doc.rect(0, 38, pageWidth, 1.8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('AgriConnect AI', margin, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('AUTOMATED DIGITAL TRADE INVOICE & SETTLEMENT RECEIPT', margin, 22);
  doc.text('Zero-Fee Direct Farmer-to-Buyer Marketplace', margin, 28);

  // Right-aligned invoice badge & receipt number inside header
  const statusColors = getStatusColors(tx.paymentStatus);
  doc.setFillColor(...statusColors.bg);
  doc.roundedRect(pageWidth - margin - 34, 9, 34, 7.5, 2, 2, 'F');
  doc.setTextColor(...statusColors.text);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(tx.paymentStatus.toUpperCase(), pageWidth - margin - 17, 14.1, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(tx.receiptNumber, pageWidth - margin, 24, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Issued: ${formatDateTime(tx.createdAt)}`, pageWidth - margin, 30, { align: 'right' });

  // Metadata strip
  let y = 46;
  doc.setFillColor(...BRAND_SURFACE);
  doc.setDrawColor(...BRAND_BORDER);
  doc.roundedRect(margin, y, contentWidth, 16, 2, 2, 'FD');

  doc.setTextColor(...TEXT_MUTED);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('TRANSACTION ID', margin + 4, y + 5.5);
  doc.text('SETTLEMENT METHOD', margin + 52, y + 5.5);
  doc.text('VERIFICATION HASH', margin + 128, y + 5.5);

  doc.setTextColor(...TEXT_DARK);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(tx.id.toUpperCase(), margin + 4, y + 11.5);
  doc.text(getSettlementLabel(tx.settlementMethod), margin + 52, y + 11.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...BRAND_FOREST);
  doc.text(verificationCode, margin + 128, y + 11.5);

  // Seller (Farmer) & Buyer cards
  y += 22;
  const boxWidth = (contentWidth - 6) / 2;
  const boxHeight = 36;

  // Seller Box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...BRAND_BORDER);
  doc.roundedRect(margin, y, boxWidth, boxHeight, 2, 2, 'FD');
  doc.setFillColor(...BRAND_MINT_BG);
  doc.rect(margin, y, boxWidth, 7.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...BRAND_FOREST);
  doc.text('SELLER (VERIFIED FARMER)', margin + 4, y + 5.1);

  doc.setTextColor(...TEXT_DARK);
  doc.setFontSize(10);
  doc.text(farmer?.fullName || tx.farmerName, margin + 4, y + 13.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...TEXT_MUTED);
  const farmerLoc = farmer
    ? `${farmer.location}, ${farmer.district}, ${farmer.state}`
    : listing?.location || 'Registered AgriConnect Farm Cluster';
  const farmerLocLines = doc.splitTextToSize(farmerLoc, boxWidth - 8);
  doc.text(farmerLocLines.slice(0, 2), margin + 4, y + 19);
  doc.text(`Phone: ${farmer?.phone || 'Verified on Platform'}`, margin + 4, y + 28.5);
  doc.text(`Farmer ID: ${tx.farmerId.toUpperCase()}`, margin + 4, y + 33.5);

  // Buyer Box
  const rightX = margin + boxWidth + 6;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...BRAND_BORDER);
  doc.roundedRect(rightX, y, boxWidth, boxHeight, 2, 2, 'FD');
  doc.setFillColor(...BRAND_MINT_BG);
  doc.rect(rightX, y, boxWidth, 7.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...BRAND_FOREST);
  doc.text('BUYER / PROCURER', rightX + 4, y + 5.1);

  doc.setTextColor(...TEXT_DARK);
  doc.setFontSize(10);
  const buyerTitle = buyer?.businessName || bid?.buyerBusiness || buyer?.fullName || tx.buyerName;
  const buyerTitleLines = doc.splitTextToSize(buyerTitle, boxWidth - 8);
  doc.text(buyerTitleLines[0], rightX + 4, y + 13.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(`Contact: ${buyer?.fullName || tx.buyerName} (${buyer?.phone || 'Verified'})`, rightX + 4, y + 19);
  const buyerLoc = buyer
    ? `${buyer.location}, ${buyer.state}`
    : 'Registered AgriConnect Buyer';
  const buyerLocLines = doc.splitTextToSize(buyerLoc, boxWidth - 8);
  doc.text(buyerLocLines[0], rightX + 4, y + 24);
  doc.text(
    buyer?.gstNumber ? `GSTIN (Reference): ${buyer.gstNumber}` : `Buyer ID: ${tx.buyerId.toUpperCase()}`,
    rightX + 4,
    y + 29
  );
  doc.text(`Account Status: ${buyer?.platformVerified ? 'Platform Verified' : 'Active Buyer'}`, rightX + 4, y + 33.5);

  // Produce & Auction Details Table
  y += boxHeight + 7;
  const produceTitle = [
    tx.cropName,
    listing?.variety ? `Variety: ${listing.variety}` : null,
    listing?.qualityGrade ? `Grade ${listing.qualityGrade}` : null,
    listing?.harvestDate ? `Harvested: ${formatDate(listing.harvestDate)}` : null,
  ]
    .filter(Boolean)
    .join('  |  ');

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: {
      fillColor: BRAND_FOREST,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      cellPadding: 3,
    },
    bodyStyles: {
      textColor: TEXT_DARK,
      fontSize: 8.5,
      cellPadding: 3.2,
    },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      1: { cellWidth: 84 },
      2: { cellWidth: 26, halign: 'right' },
      3: { cellWidth: 30, halign: 'right' },
      4: { cellWidth: 30, halign: 'right', fontStyle: 'bold' },
    },
    head: [['#', 'Produce Lot & Specification', 'Qty (qtl)', 'Rate / qtl', 'Amount']],
    body: [
      [
        '1',
        produceTitle,
        `${tx.quantityQuintals} qtl`,
        formatPdfINR(tx.pricePerQuintal),
        formatPdfINR(tx.totalAmount),
      ],
      [
        '2',
        'AgriConnect AI Direct-Trade Platform Fee (0% Farmer Commission)',
        '1',
        'INR 0',
        'INR 0',
      ],
    ],
  });

  y = getLastTableY(doc, y + 32) + 6;

  // Totals & Delivery / Logistics Panel
  const summaryLeftWidth = contentWidth - 74;
  const summaryRightWidth = 68;

  // Left: Delivery & Logistics terms
  doc.setFillColor(...BRAND_SURFACE);
  doc.setDrawColor(...BRAND_BORDER);
  doc.roundedRect(margin, y, summaryLeftWidth, 34, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...BRAND_FOREST);
  doc.text('DISPATCH & LOGISTICS SUMMARY', margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...TEXT_MUTED);
  const termsText = `Terms: ${bid?.deliveryTerms || 'Standard direct farm-gate settlement & dispatch'}`;
  const termsLines = doc.splitTextToSize(termsText, summaryLeftWidth - 8);
  doc.text(termsLines.slice(0, 2), margin + 4, y + 12);

  if (logistics) {
    doc.text(
      `Partner: ${logistics.providerName} (${logistics.vehicleType})`,
      margin + 4,
      y + 22
    );
    doc.text(
      `Tracking: ${logistics.trackingCode}  |  Est. Freight: ${formatPdfINR(logistics.estimatedCost)}  |  Status: ${logistics.status.toUpperCase()}`,
      margin + 4,
      y + 27.5
    );
  } else {
    doc.text('Logistics: Ready to schedule from Farmer/Buyer Portal', margin + 4, y + 22);
    doc.text(`Trade Listing Ref: ${tx.listingId.toUpperCase()}`, margin + 4, y + 27.5);
  }

  // Right: Settlement Total Card
  const totalCardX = margin + summaryLeftWidth + 6;
  doc.setFillColor(...BRAND_MINT_BG);
  doc.setDrawColor(...BRAND_EMERALD);
  doc.roundedRect(totalCardX, y, summaryRightWidth, 34, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...TEXT_MUTED);
  doc.text('Gross Trade Value', totalCardX + 4, y + 7);
  doc.setTextColor(...TEXT_DARK);
  doc.text(formatPdfINR(tx.totalAmount), totalCardX + summaryRightWidth - 4, y + 7, { align: 'right' });

  doc.setTextColor(...TEXT_MUTED);
  doc.text('Platform Fee', totalCardX + 4, y + 13);
  doc.setTextColor(...BRAND_EMERALD);
  doc.text('INR 0 (Waived)', totalCardX + summaryRightWidth - 4, y + 13, { align: 'right' });

  doc.setDrawColor(...BRAND_BORDER);
  doc.line(totalCardX + 4, y + 16.5, totalCardX + summaryRightWidth - 4, y + 16.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...BRAND_FOREST);
  doc.text('TOTAL SETTLEMENT', totalCardX + 4, y + 22.5);
  doc.setFontSize(12);
  doc.text(formatPdfINR(tx.totalAmount), totalCardX + summaryRightWidth - 4, y + 23, { align: 'right' });

  if (logistics) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(
      `Net After Est. Freight: ${formatPdfINR(logistics.netFarmerProceeds)}`,
      totalCardX + summaryRightWidth - 4,
      y + 29.5,
      { align: 'right' }
    );
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(
      tx.paymentStatus === 'paid' ? 'Settled in Full' : 'Payment Status: ' + tx.paymentStatus.toUpperCase(),
      totalCardX + summaryRightWidth - 4,
      y + 29.5,
      { align: 'right' }
    );
  }

  // Disclaimer & Helpline Footer Box
  const footerY = Math.max(y + 42, pageHeight - 36);
  doc.setDrawColor(...BRAND_BORDER);
  doc.setFillColor(...BRAND_SURFACE);
  doc.roundedRect(margin, footerY, contentWidth, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...TEXT_DARK);
  doc.text('DIGITAL RECORD & DISCLAIMER', margin + 4, footerY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    'This is a platform-generated automated trade invoice and settlement record created upon bid acceptance. Not a statutory GST tax invoice.',
    margin + 4,
    footerY + 11.5,
    { maxWidth: contentWidth - 8 }
  );
  doc.text(
    `Verification Code: ${verificationCode}   |   24/7 Multilingual Customer Care: 1800-AGRI-AI (1800-247-4224)`,
    margin + 4,
    footerY + 20
  );

  const filename = `AgriConnect-Invoice-${sanitizeFileSegment(tx.receiptNumber)}.pdf`;
  doc.save(filename);
  return filename;
}

/**
 * Generates and downloads a multi-transaction PDF report for a chosen date range and filter.
 */
export function generateTransactionReportPDF(options: TransactionReportOptions): string {
  const {
    transactions,
    user,
    title = 'Automated Transaction & Settlement Report',
    scopeLabel,
    dateRange,
    statusFilter = 'ALL',
    profiles = [],
  } = options;

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;

  // Header Banner
  doc.setFillColor(...BRAND_FOREST);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setFillColor(...BRAND_EMERALD);
  doc.rect(0, 28, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(`AgriConnect AI — ${title}`, margin, 12.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const accountSummary = user
    ? `Prepared for: ${user.businessName || user.fullName} (${user.role.toUpperCase()}) • ${user.location}`
    : scopeLabel || 'Platform-Wide Escrow & Direct Trade Ledger';
  doc.text(accountSummary, margin, 19.5);

  const rangeText =
    dateRange?.from || dateRange?.to
      ? `Period: ${dateRange.from || 'Beginning'} to ${dateRange.to || 'Present'}`
      : 'Period: All Recorded Dates';
  doc.text(`${rangeText}  |  Status: ${statusFilter.toUpperCase()}`, pageWidth - margin, 12.5, {
    align: 'right',
  });
  doc.text(`Generated: ${formatDateTime(new Date().toISOString())}`, pageWidth - margin, 19.5, {
    align: 'right',
  });

  // Compute Summary KPIs
  const totalCount = transactions.length;
  const paidTx = transactions.filter((t) => t.paymentStatus === 'paid');
  const pendingTx = transactions.filter((t) => t.paymentStatus === 'pending');
  const refundedTx = transactions.filter((t) => t.paymentStatus === 'refunded');
  const totalQuintals = transactions.reduce((sum, t) => sum + t.quantityQuintals, 0);
  const grossAmount = transactions
    .filter((t) => t.paymentStatus !== 'refunded')
    .reduce((sum, t) => sum + t.totalAmount, 0);
  const paidAmount = paidTx.reduce((sum, t) => sum + t.totalAmount, 0);
  const avgRate = totalQuintals > 0 ? Math.round(grossAmount / totalQuintals) : 0;

  // 4 KPI Cards
  const kpiY = 34;
  const kpiGap = 4;
  const kpiWidth = (contentWidth - kpiGap * 3) / 4;
  const kpis = [
    {
      label: 'TOTAL TRADES IN REPORT',
      value: `${totalCount} Deals`,
      sub: `${paidTx.length} Paid • ${pendingTx.length} Pending • ${refundedTx.length} Refunded`,
    },
    {
      label: 'TOTAL PRODUCE TRADED',
      value: `${totalQuintals.toLocaleString('en-IN')} qtl`,
      sub: `Weighted Avg Rate: ${formatPdfINR(avgRate)}/qtl`,
    },
    {
      label: 'SETTLED VOLUME (PAID)',
      value: formatPdfINR(paidAmount),
      sub: `Active Gross Value: ${formatPdfINR(grossAmount)}`,
    },
    {
      label: 'PLATFORM FEE SAVINGS',
      value: '0% Commission',
      sub: 'Direct farmer-buyer automated settlement',
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (kpiWidth + kpiGap);
    doc.setFillColor(...BRAND_SURFACE);
    doc.setDrawColor(...BRAND_BORDER);
    doc.roundedRect(x, kpiY, kpiWidth, 20, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(kpi.label, x + 3.5, kpiY + 5.5);

    doc.setFontSize(12);
    doc.setTextColor(...BRAND_FOREST);
    doc.text(kpi.value, x + 3.5, kpiY + 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(kpi.sub, x + 3.5, kpiY + 17);
  });

  // Ledger Table
  const rows = transactions.map((tx) => {
    const buyerProfile = profiles.find((p) => p.id === tx.buyerId);
    const buyerDisplay = buyerProfile?.businessName
      ? `${tx.buyerName} (${buyerProfile.businessName})`
      : tx.buyerName;
    return [
      formatDate(tx.createdAt),
      tx.receiptNumber,
      tx.cropName,
      tx.farmerName,
      buyerDisplay,
      `${tx.quantityQuintals}`,
      formatPdfINR(tx.pricePerQuintal),
      formatPdfINR(tx.totalAmount),
      tx.settlementMethod === 'buyer_prepaid_wallet' ? 'Prepaid Wallet' : 'Escrow Pending',
      tx.paymentStatus.toUpperCase(),
    ];
  });

  if (rows.length === 0) {
    rows.push([
      '—',
      '—',
      'No transactions match the selected date range and filter.',
      '—',
      '—',
      '0',
      'INR 0',
      'INR 0',
      '—',
      'EMPTY',
    ]);
  }

  autoTable(doc, {
    startY: kpiY + 25,
    margin: { left: margin, right: margin, bottom: 18 },
    theme: 'striped',
    headStyles: {
      fillColor: BRAND_FOREST,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      cellPadding: 2.6,
    },
    bodyStyles: {
      textColor: TEXT_DARK,
      fontSize: 7.8,
      cellPadding: 2.5,
    },
    footStyles: {
      fillColor: BRAND_MINT_BG,
      textColor: BRAND_FOREST,
      fontStyle: 'bold',
      fontSize: 8,
      cellPadding: 2.8,
    },
    alternateRowStyles: {
      fillColor: BRAND_SURFACE,
    },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 34, fontStyle: 'bold' },
      2: { cellWidth: 32 },
      3: { cellWidth: 28 },
      4: { cellWidth: 42 },
      5: { cellWidth: 16, halign: 'right' },
      6: { cellWidth: 24, halign: 'right' },
      7: { cellWidth: 28, halign: 'right', fontStyle: 'bold' },
      8: { cellWidth: 27 },
      9: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
    },
    head: [[
      'Trade Date',
      'Receipt / Invoice #',
      'Crop Lot',
      'Farmer',
      'Buyer',
      'Qty (qtl)',
      'Rate / qtl',
      'Total Value',
      'Method',
      'Status',
    ]],
    body: rows,
    foot: [[
      'TOTALS',
      `${totalCount} Trades`,
      '',
      '',
      '',
      `${totalQuintals}`,
      `${formatPdfINR(avgRate)} avg`,
      formatPdfINR(grossAmount),
      `Paid: ${formatPdfINR(paidAmount)}`,
      '',
    ]],
    didParseCell: (hookData) => {
      if (hookData.section === 'body' && hookData.column.index === 9) {
        const val = String(hookData.cell.raw || '');
        if (val === 'PAID') {
          hookData.cell.styles.textColor = STATUS_PAID_TEXT;
        } else if (val === 'PENDING') {
          hookData.cell.styles.textColor = STATUS_AMBER_TEXT;
        } else if (val === 'REFUNDED') {
          hookData.cell.styles.textColor = STATUS_MUTED_TEXT;
        }
      }
    },
    didDrawPage: (hookData) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...TEXT_MUTED);
      doc.text(
        'AgriConnect AI Automated Report • Platform-generated settlement statement (Not a statutory GST invoice) • Helpline: 1800-AGRI-AI',
        margin,
        pageHeight - 7
      );
      doc.text(
        `Page ${hookData.pageNumber} of ${doc.getNumberOfPages()}`,
        pageWidth - margin,
        pageHeight - 7,
        { align: 'right' }
      );
    },
  });

  const dateTag = sanitizeFileSegment(
    dateRange?.from || dateRange?.to
      ? `${dateRange.from || 'start'}-to-${dateRange.to || 'now'}`
      : new Date().toISOString().slice(0, 10)
  );
  const roleTag = user ? sanitizeFileSegment(user.role) : 'platform';
  const filename = `AgriConnect-Transaction-Report-${roleTag}-${dateTag}.pdf`;
  doc.save(filename);
  return filename;
}

/**
 * Opens the browser Print/Save-as-PDF sheet for an invoice via a hidden iframe (popup-safe, full ₹ Unicode support).
 */
export function printInvoiceDocument(bundle: InvoiceBundle): void {
  const { transaction: tx, farmer, buyer, listing, bid, logistics } = bundle;
  const verificationCode = buildVerificationCode(tx);

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${escapeHtml(tx.receiptNumber)} — AgriConnect AI</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; font-family: 'Inter', system-ui, -apple-system, sans-serif; }
    body { margin: 0; color: #17231B; background: #fff; font-size: 12px; line-height: 1.5; }
    .header { background: #14532D; color: #fff; padding: 20px 24px; border-radius: 10px; display: flex; justify-content: space-between; align-items: flex-start; }
    .brand { font-size: 20px; font-weight: 800; margin: 0 0 4px; }
    .sub { font-size: 11px; color: #DCFCE7; margin: 0; }
    .status { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 10px; font-weight: 700; background: #DCFCE7; color: #14532D; }
    .meta { margin-top: 14px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; background: #F8FAF7; border: 1px solid #D5E2D8; border-radius: 8px; padding: 12px; }
    .meta label { display: block; font-size: 10px; font-weight: 700; color: #55695C; text-transform: uppercase; }
    .meta span { font-size: 12px; font-weight: 600; color: #17231B; }
    .parties { margin-top: 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .card { border: 1px solid #D5E2D8; border-radius: 8px; overflow: hidden; }
    .card-head { background: #F0FDF4; color: #14532D; font-size: 10px; font-weight: 700; padding: 7px 12px; border-bottom: 1px solid #D5E2D8; }
    .card-body { padding: 10px 12px; font-size: 11px; color: #55695C; }
    .card-body strong { display: block; color: #17231B; font-size: 13px; margin-bottom: 2px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th { background: #14532D; color: #fff; text-align: left; padding: 8px 10px; font-size: 11px; }
    td { border: 1px solid #D5E2D8; padding: 9px 10px; font-size: 11.5px; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .totals { margin-top: 14px; display: grid; grid-template-columns: 1.4fr 1fr; gap: 12px; }
    .total-box { background: #F0FDF4; border: 1.5px solid #16A34A; border-radius: 8px; padding: 12px; }
    .total-row { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 11.5px; }
    .grand { border-top: 1px solid #BBF7D0; padding-top: 8px; margin-top: 8px; font-size: 15px; font-weight: 800; color: #14532D; }
    .footer { margin-top: 18px; background: #F8FAF7; border: 1px solid #D5E2D8; border-radius: 8px; padding: 10px 12px; font-size: 10.5px; color: #55695C; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="brand">AgriConnect AI</h1>
      <p class="sub">Automated Digital Trade Invoice &amp; Settlement Receipt</p>
      <p class="sub">Zero-Fee Direct Farmer-to-Buyer Marketplace</p>
    </div>
    <div style="text-align:right;">
      <div class="status">${escapeHtml(tx.paymentStatus.toUpperCase())}</div>
      <div style="margin-top:8px;font-weight:700;font-size:14px;">${escapeHtml(tx.receiptNumber)}</div>
      <div class="sub">Issued: ${escapeHtml(formatDateTime(tx.createdAt))}</div>
    </div>
  </div>

  <div class="meta">
    <div><label>Transaction ID</label><span>${escapeHtml(tx.id.toUpperCase())}</span></div>
    <div><label>Settlement Method</label><span>${escapeHtml(getSettlementLabel(tx.settlementMethod))}</span></div>
    <div><label>Verification Code</label><span>${escapeHtml(verificationCode)}</span></div>
  </div>

  <div class="parties">
    <div class="card">
      <div class="card-head">SELLER (VERIFIED FARMER)</div>
      <div class="card-body">
        <strong>${escapeHtml(farmer?.fullName || tx.farmerName)}</strong>
        <div>${escapeHtml(farmer ? `${farmer.location}, ${farmer.district}, ${farmer.state}` : listing?.location || 'Registered Farm Cluster')}</div>
        <div>Phone: ${escapeHtml(farmer?.phone || 'Verified on Platform')}</div>
        <div>Farmer ID: ${escapeHtml(tx.farmerId.toUpperCase())}</div>
      </div>
    </div>
    <div class="card">
      <div class="card-head">BUYER / PROCURER</div>
      <div class="card-body">
        <strong>${escapeHtml(buyer?.businessName || bid?.buyerBusiness || buyer?.fullName || tx.buyerName)}</strong>
        <div>Contact: ${escapeHtml(buyer?.fullName || tx.buyerName)} (${escapeHtml(buyer?.phone || 'Verified')})</div>
        <div>${escapeHtml(buyer ? `${buyer.location}, ${buyer.state}` : 'Registered AgriConnect Buyer')}</div>
        <div>${buyer?.gstNumber ? `GSTIN (Ref): ${escapeHtml(buyer.gstNumber)}` : `Buyer ID: ${escapeHtml(tx.buyerId.toUpperCase())}`}</div>
      </div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:40px;">#</th>
        <th>Produce Lot &amp; Specification</th>
        <th class="num">Qty (qtl)</th>
        <th class="num">Rate / qtl</th>
        <th class="num">Amount</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td>
          <strong>${escapeHtml(tx.cropName)}</strong>
          ${listing?.variety ? ` — ${escapeHtml(listing.variety)}` : ''}
          ${listing?.qualityGrade ? ` (Grade ${escapeHtml(listing.qualityGrade)})` : ''}
        </td>
        <td class="num">${tx.quantityQuintals} qtl</td>
        <td class="num">${escapeHtml(formatINR(tx.pricePerQuintal))}</td>
        <td class="num"><strong>${escapeHtml(formatINR(tx.totalAmount))}</strong></td>
      </tr>
      <tr>
        <td>2</td>
        <td>AgriConnect AI Direct-Trade Platform Fee (0% Farmer Commission)</td>
        <td class="num">1</td>
        <td class="num">₹0</td>
        <td class="num">₹0</td>
      </tr>
    </tbody>
  </table>

  <div class="totals">
    <div class="card">
      <div class="card-head">DISPATCH &amp; LOGISTICS</div>
      <div class="card-body">
        <div>Delivery Terms: ${escapeHtml(bid?.deliveryTerms || 'Direct farm-gate settlement & pickup')}</div>
        ${
          logistics
            ? `<div>Partner: ${escapeHtml(logistics.providerName)} (${escapeHtml(logistics.vehicleType)})</div>
               <div>Tracking: ${escapeHtml(logistics.trackingCode)} • Est. Freight: ${escapeHtml(formatINR(logistics.estimatedCost))}</div>`
            : `<div>Listing Reference: ${escapeHtml(tx.listingId.toUpperCase())}</div>`
        }
      </div>
    </div>
    <div class="total-box">
      <div class="total-row"><span>Gross Trade Value</span><strong>${escapeHtml(formatINR(tx.totalAmount))}</strong></div>
      <div class="total-row"><span>Platform Fee</span><strong style="color:#16A34A;">₹0 (Waived)</strong></div>
      <div class="total-row grand"><span>Total Settlement</span><span>${escapeHtml(formatINR(tx.totalAmount))}</span></div>
      ${
        logistics
          ? `<div class="total-row" style="margin-bottom:0;font-size:10.5px;color:#55695C;"><span>Net After Est. Freight</span><strong>${escapeHtml(formatINR(logistics.netFarmerProceeds))}</strong></div>`
          : ''
      }
    </div>
  </div>

  <div class="footer">
    <strong>DIGITAL RECORD &amp; DISCLAIMER:</strong>
    This is an automated platform-generated digital trade invoice/receipt issued on bid acceptance &amp; settlement. Not a statutory GST tax invoice.
    <br/>24/7 Multilingual Customer Care: <strong>1800-AGRI-AI (1800-247-4224)</strong> • Verification Hash: <strong>${escapeHtml(verificationCode)}</strong>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const frameDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!frameDoc) {
    document.body.removeChild(iframe);
    return;
  }

  frameDoc.open();
  frameDoc.write(html);
  frameDoc.close();

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1000);
  };

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  }, 150);
}

/**
 * Exports filtered transactions as an RFC-4180 escaped CSV ledger file.
 */
export function exportTransactionsCSV(transactions: Transaction[], filenamePrefix = 'agriconnect-transactions'): void {
  const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const headers = [
    'Transaction ID',
    'Receipt Number',
    'Trade Date',
    'Crop Name',
    'Farmer',
    'Buyer',
    'Quantity (qtl)',
    'Price Per Quintal (INR)',
    'Total Amount (INR)',
    'Payment Status',
    'Settlement Method',
    'Verification Code',
  ];

  const rows = transactions.map((tx) =>
    [
      tx.id,
      tx.receiptNumber,
      tx.createdAt,
      tx.cropName,
      tx.farmerName,
      tx.buyerName,
      tx.quantityQuintals,
      tx.pricePerQuintal,
      tx.totalAmount,
      tx.paymentStatus,
      getSettlementLabel(tx.settlementMethod),
      buildVerificationCode(tx),
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csv = [headers.map(escapeCsv).join(','), ...rows].join('\n');
  downloadTextFile(`${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv');
}
