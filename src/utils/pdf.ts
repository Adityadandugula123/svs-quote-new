import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Quotation, CompanySettings } from '../types';
import { formatINR } from '../utils';

// Extend jsPDF types for autotable
interface JsPDFWithAutoTable extends jsPDF {
  autoTable: (options: any) => jsPDF;
}

// Convert Hex to RGB helper
const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return {
    r: isNaN(r) ? 39 : r, // Default charcoal (#27272a)
    g: isNaN(g) ? 39 : g,
    b: isNaN(b) ? 42 : b
  };
};

export interface PDFExportOptions {
  activeTemplate?: string;
  customAccentColor?: string;
  fontStyle?: 'helvetica' | 'times' | 'courier';
  compactLayout?: boolean;
  showTerms?: boolean;
  showUnitColumn?: boolean;
  autoPrint?: boolean;
}

export function generateQuotationPDF(
  quotation: Quotation,
  companySettings: CompanySettings,
  options: PDFExportOptions = {}
) {
  const {
    activeTemplate = 'minimalist',
    customAccentColor = '#d97706', // Premium warm gold / amber
    fontStyle = 'helvetica',
    compactLayout = true,
    showTerms = true,
    showUnitColumn = true,
    autoPrint = false
  } = options;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  }) as JsPDFWithAutoTable;

  const pageWidth = doc.internal.pageSize.width; // A4 is 210mm
  const pageHeight = doc.internal.pageSize.height; // A4 is 297mm
  let yPos = 12;

  // Convert hex to rgb for jsPDF rendering
  const rgb = hexToRgb(customAccentColor);
  const fontName = fontStyle; // 'helvetica' | 'times' | 'courier'

  // Dynamic scale factor based on total items to fit perfectly
  const totalItems = quotation.categories.reduce((sum, cat) => sum + cat.items.length, 0);
  let cs = 1.0;
  if (totalItems > 20) {
    cs = 0.75;
  } else if (totalItems > 12) {
    cs = 0.88;
  }

  doc.setTextColor(17, 17, 17); // charcoal-900

  // 1. Draw Template-specific Accent Bars
  if (activeTemplate === 'minimalist') {
    doc.setDrawColor(rgb.r, rgb.g, rgb.b);
    doc.setLineWidth(0.6);
    doc.line(15, 8 * cs, pageWidth - 15, 8 * cs);
  } else if (activeTemplate === 'executive') {
    doc.setFillColor(rgb.r, rgb.g, rgb.b);
    doc.rect(15, 6 * cs, pageWidth - 30, 2 * cs, 'F');
    doc.setDrawColor(rgb.r, rgb.g, rgb.b);
    doc.setLineWidth(0.2);
    doc.line(15, 10 * cs, pageWidth - 15, 10 * cs);
  } else {
    doc.setFillColor(rgb.r, rgb.g, rgb.b);
    doc.rect(0, 0, pageWidth, 4.5 * cs, 'F');
  }

  // 2. Company Name & Logo rendering
  yPos += 5 * cs;
  const logoW = 28 * cs;
  const logoH = 16 * cs;

  if (companySettings.logoUrl) {
    try {
      doc.addImage(companySettings.logoUrl, 'PNG', 15, yPos, logoW, logoH);
    } catch (err) {
      doc.setFont(fontName, 'bold');
      doc.setFontSize(Math.max(14, 20 * cs));
      doc.text(companySettings.name, 15, yPos + (10 * cs));
    }
  } else {
    // Beautiful stylized vector representation of the SVS Logo (Monogram + Text)
    doc.setFont('times', 'bolditalic');
    doc.setFontSize(Math.max(18, 24 * cs));
    doc.setTextColor(rgb.r, rgb.g, rgb.b); // Accent styled total
    doc.text("SVS", 15, yPos + (6 * cs));
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(Math.max(7.5, 9.5 * cs));
    doc.setTextColor(50, 50, 50);
    doc.text("INTERIORS & MODULARS", 15, yPos + (11 * cs));
  }

  // Company Contact Block (Top Right)
  doc.setFont(fontName, 'normal');
  doc.setFontSize(Math.max(6.5, 8.5 * cs));
  doc.setTextColor(85, 85, 85);
  const rightAlignX = pageWidth - 15;
  doc.text(companySettings.name, rightAlignX, yPos + (2 * cs), { align: 'right' });
  
  const addressParts = companySettings.address.split(',');
  const addr1 = addressParts.slice(0, 2).join(',');
  const addr2 = addressParts.slice(2).join(',');
  doc.text(addr1, rightAlignX, yPos + (6 * cs), { align: 'right' });
  doc.text(addr2, rightAlignX, yPos + (10 * cs), { align: 'right' });
  doc.text(`Phone: ${companySettings.phone}  |  Email: ${companySettings.email}`, rightAlignX, yPos + (14 * cs), { align: 'right' });
  
  if (companySettings.gstNumber) {
    doc.setFont(fontName, 'bold');
    doc.text(`GSTIN: ${companySettings.gstNumber}`, rightAlignX, yPos + (18 * cs), { align: 'right' });
  }

  // Separator Line
  yPos += 22 * cs;
  doc.setDrawColor(231, 231, 231);
  doc.setLineWidth(0.3);
  doc.line(15, yPos, pageWidth - 15, yPos);

  // 3. Client & Quotation metadata row
  yPos += 5 * cs;
  doc.setFont(fontName, 'bold');
  doc.setFontSize(Math.max(8.0, 11 * cs));
  doc.setTextColor(17, 17, 17);
  doc.text("CLIENT ESTIMATION", 15, yPos);

  doc.setFontSize(Math.max(7.0, 9 * cs));
  doc.text(`QUOTATION NO: ${quotation.quotationNumber}`, rightAlignX, yPos, { align: 'right' });

  yPos += 4 * cs;
  doc.setFont(fontName, 'normal');
  doc.setFontSize(Math.max(6.5, 8.5 * cs));
  doc.setTextColor(85, 85, 85);
  doc.text(`Client Name: ${quotation.client.name}`, 15, yPos);
  doc.text(`Date: ${quotation.date}`, rightAlignX, yPos, { align: 'right' });

  yPos += 3.5 * cs;
  doc.text(`Phone: ${quotation.client.phone}`, 15, yPos);
  doc.text(`Status: ${quotation.status.toUpperCase()}`, rightAlignX, yPos, { align: 'right' });

  yPos += 3.5 * cs;
  doc.text(`Email: ${quotation.client.email || 'N/A'}`, 15, yPos);
  doc.text(`Site: ${quotation.client.projectLocation}`, rightAlignX, yPos, { align: 'right' });

  yPos += 4 * cs;
  doc.text(`Project Address: ${quotation.siteAddress || 'Bengaluru Site'}`, 15, yPos);

  if (quotation.remarks) {
    yPos += 4 * cs;
    doc.setFont(fontName, 'italic');
    doc.text(`Scope Description: ${quotation.remarks}`, 15, yPos);
  }

  // Double separator
  yPos += 5 * cs;
  doc.line(15, yPos, pageWidth - 15, yPos);
  yPos += 6 * cs;

  // 4. WORK CATEGORIES SECTION (Room-wise)
  const headers = showUnitColumn 
    ? ['Work Description', 'Unit', 'Qty', 'Unit Rate', 'Total Amount']
    : ['Work Description', 'Qty', 'Unit Rate', 'Total Amount'];

  const tableFontSize = Math.max(6.5, Math.min(8.5, 8.5 * cs));
  const columnStyles = showUnitColumn 
    ? {
        0: { cellWidth: 95, fontSize: tableFontSize },
        1: { cellWidth: 20, fontSize: tableFontSize },
        2: { cellWidth: 15, fontSize: tableFontSize, halign: 'center' as const },
        3: { cellWidth: 25, fontSize: tableFontSize, halign: 'right' as const },
        4: { cellWidth: 25, fontSize: tableFontSize, halign: 'right' as const },
      }
    : {
        0: { cellWidth: 115, fontSize: tableFontSize },
        1: { cellWidth: 20, fontSize: tableFontSize, halign: 'center' as const },
        2: { cellWidth: 25, fontSize: tableFontSize, halign: 'right' as const },
        3: { cellWidth: 20, fontSize: tableFontSize, halign: 'right' as const },
      };

  let autotableTheme: 'plain' | 'grid' | 'striped' = 'plain';
  if (activeTemplate === 'executive') {
    autotableTheme = 'grid';
  } else if (activeTemplate === 'corporate') {
    autotableTheme = 'striped';
  }

  let firstTable = true;

  quotation.categories.forEach((cat) => {
    // Determine rows for this room category
    if (cat.items.length === 0) return;

    // Check space for room heading and a couple of rows. 
    // If not enough room, add page break to prevent orphan headings
    if (yPos > pageHeight - 45) {
      doc.addPage();
      yPos = 15;
    } else if (!firstTable) {
      yPos += 8; // elegant spacing between rooms
    }
    firstTable = false;

    // Category heading styling: Light grey background, bold, rounded corners
    doc.setFillColor(243, 244, 246);
    doc.roundedRect(15, yPos, pageWidth - 30, 8, 1, 1, 'F');
    
    doc.setFont(fontName, 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(17, 17, 17);
    doc.text(cat.name.toUpperCase(), 19, yPos + 5.5);
    
    yPos += 10;

    const catRows: any[] = [];
    cat.items.forEach((item, index) => {
      const type = item.pricingType || (item.length && item.length > 0 ? 'Running Length' : (cat.isModular ? 'Running Length' : 'Per Piece'));
      let description = '';
      let unitValue = '';
      let qtyVal = '';
      let rateVal = '';

      if (type === 'Running Length') {
        description = `${index + 1}. ${item.name}\nDimensions: ${item.length || 0} ft (L) x ${item.width || 0} ft (W) | Running Length: ${item.runningLength || 0} ft`;
        unitValue = 'Rft';
        qtyVal = item.quantity.toString();
        rateVal = formatINR(item.rate);
      } else if (type === 'Per Sq.ft') {
        const area = Math.round((item.length || 0) * (item.width || 0) * 100) / 100;
        description = `${index + 1}. ${item.name}\nDimensions: ${item.length || 0} ft (L) x ${item.width || 0} ft (W) | Area: ${area} sq.ft`;
        unitValue = 'sq.ft';
        qtyVal = item.quantity.toString();
        rateVal = formatINR(item.rate);
      } else if (type === 'Per Piece' || type === 'Per Set') {
        description = `${index + 1}. ${item.name}`;
        unitValue = type === 'Per Piece' ? 'Nos' : 'Set';
        qtyVal = item.quantity.toString();
        rateVal = formatINR(item.rate);
      } else if (type === 'Custom') {
        description = `${index + 1}. ${item.name}`;
        unitValue = '-';
        qtyVal = '-';
        rateVal = '-';
      }

      if (showUnitColumn) {
        catRows.push([
          description,
          unitValue,
          qtyVal,
          rateVal,
          formatINR(item.total)
        ]);
      } else {
        catRows.push([
          description,
          qtyVal,
          rateVal,
          formatINR(item.total)
        ]);
      }
    });

    // Category footer subtotal in PDF
    const totalRunningLength = cat.items.reduce((sum, item) => {
      const type = item.pricingType || (item.length && item.length > 0 ? 'Running Length' : (cat.isModular ? 'Running Length' : 'Per Piece'));
      return sum + (type === 'Running Length' ? (item.runningLength || 0) : 0);
    }, 0);
    const catTotal = cat.items.reduce((sum, item) => sum + (item.total || 0), 0);

    const hasRunningLengthItems = cat.items.some(item => {
      const type = item.pricingType || (item.length && item.length > 0 ? 'Running Length' : (cat.isModular ? 'Running Length' : 'Per Piece'));
      return type === 'Running Length';
    });

    const subtotalText = hasRunningLengthItems
      ? `SUBTOTAL FOR ${cat.name.toUpperCase()} (Total Running Length: ${totalRunningLength.toFixed(2).replace(/\.00$/, '')} ft)`
      : `SUBTOTAL FOR ${cat.name.toUpperCase()}`;

    catRows.push([
      {
        content: subtotalText,
        colSpan: showUnitColumn ? 4 : 3,
        styles: { fontStyle: 'bold', textColor: [85, 85, 85], halign: 'right' }
      },
      {
        content: formatINR(catTotal),
        styles: { fontStyle: 'bold', textColor: [17, 17, 17], halign: 'right' }
      }
    ]);

    // Draw individual room category autoTable
    autoTable(doc, {
      startY: yPos,
      head: [headers],
      body: catRows,
      theme: autotableTheme,
      headStyles: {
        fillColor: [rgb.r, rgb.g, rgb.b], // Custom Accent Headings
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: Math.max(6.5, Math.min(8.0, 8.0 * cs)),
        halign: 'left',
      },
      columnStyles: columnStyles,
      styles: {
        font: fontName,
        cellPadding: Math.max(1.0, (compactLayout ? 1.4 : 2.4) * cs),
        lineColor: [231, 231, 231],
        lineWidth: 0.1,
      },
      margin: { left: 15, right: 15 },
      didDrawPage: (data: any) => {
        yPos = data.cursor.y;
      }
    });
  });

  // 5. PROJECT PRICE SUMMARY SECTION
  yPos += 10;
  const estimatedSummaryHeight = quotation.categories.length * 5 + 30;
  if (yPos + estimatedSummaryHeight > pageHeight - 35) {
    doc.addPage();
    yPos = 15;
  }

  // Header banner for summary
  doc.setFillColor(rgb.r, rgb.g, rgb.b);
  doc.roundedRect(15, yPos, pageWidth - 30, 8, 1, 1, 'F');
  
  doc.setFont(fontName, 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text("PROJECT PRICE SUMMARY", 19, yPos + 5.5);
  
  yPos += 9;

  const summaryRows: any[] = [];
  quotation.categories.forEach((cat) => {
    if (cat.items.length === 0) return;
    const catTotal = cat.items.reduce((sum, item) => sum + (item.total || 0), 0);
    summaryRows.push([
      { content: cat.name, styles: { fontStyle: 'normal', textColor: [60, 60, 60] } },
      { content: formatINR(catTotal), styles: { fontStyle: 'bold', halign: 'right', textColor: [17, 17, 17] } }
    ]);
  });

  // Spacer/Separator row in summary
  summaryRows.push([
    { content: 'SUB TOTAL', styles: { fontStyle: 'bold', textColor: [85, 85, 85] } },
    { content: formatINR(quotation.subtotal), styles: { fontStyle: 'bold', halign: 'right', textColor: [17, 17, 17] } }
  ]);

  if (quotation.transportation > 0) {
    summaryRows.push([
      { content: 'Transportation Charges', styles: { textColor: [110, 110, 110] } },
      { content: formatINR(quotation.transportation), styles: { halign: 'right', textColor: [17, 17, 17] } }
    ]);
  }
  if (quotation.labour > 0) {
    summaryRows.push([
      { content: 'Labour Charges', styles: { textColor: [110, 110, 110] } },
      { content: formatINR(quotation.labour), styles: { halign: 'right', textColor: [17, 17, 17] } }
    ]);
  }
  if (quotation.installation > 0) {
    summaryRows.push([
      { content: 'Installation Charges', styles: { textColor: [110, 110, 110] } },
      { content: formatINR(quotation.installation), styles: { halign: 'right', textColor: [17, 17, 17] } }
    ]);
  }

  if (quotation.discountAmount > 0) {
    summaryRows.push([
      { content: `Discount (${quotation.discountType === 'percentage' ? `${quotation.discountValue}%` : 'Flat'})`, styles: { fontStyle: 'bold', textColor: [220, 38, 38] } },
      { content: `-${formatINR(quotation.discountAmount)}`, styles: { fontStyle: 'bold', halign: 'right', textColor: [220, 38, 38] } }
    ]);
  }

  if (quotation.gstAmount > 0) {
    summaryRows.push([
      { content: `GST (${quotation.gstPercentage}%)`, styles: { textColor: [110, 110, 110] } },
      { content: `+${formatINR(quotation.gstAmount)}`, styles: { halign: 'right', textColor: [17, 17, 17] } }
    ]);
  }

  summaryRows.push([
    { content: 'GRAND TOTAL', styles: { fontStyle: 'bold', fontSize: 9.5, textColor: [rgb.r, rgb.g, rgb.b] } },
    { content: formatINR(quotation.grandTotal), styles: { fontStyle: 'bold', fontSize: 9.5, halign: 'right', textColor: [rgb.r, rgb.g, rgb.b] } }
  ]);

  autoTable(doc, {
    startY: yPos,
    body: summaryRows,
    theme: 'plain',
    columnStyles: {
      0: { cellWidth: 125 },
      1: { cellWidth: 55, halign: 'right' as const }
    },
    styles: {
      font: fontName,
      cellPadding: 1.8,
      lineColor: [240, 240, 240],
      lineWidth: 0.1,
      fontSize: 8.5
    },
    margin: { left: 15, right: 15 },
    didDrawPage: (data: any) => {
      yPos = data.cursor.y;
    }
  });

  // 6. TERMS & CONDITIONS
  yPos += 10;
  if (showTerms) {
    const termsHeight = companySettings.termsAndConditions.split('\n').length * 4.5 + 10;
    if (yPos + termsHeight > pageHeight - 35) {
      doc.addPage();
      yPos = 15;
    }

    doc.setTextColor(17, 17, 17);
    doc.setFontSize(8.5);
    doc.setFont(fontName, 'bold');
    doc.text("TERMS & CONDITIONS", 15, yPos);
    
    yPos += 5;
    doc.setFont(fontName, 'normal');
    doc.setTextColor(110, 110, 110);
    doc.setFontSize(7.5);
    
    const tcLines = companySettings.termsAndConditions.split('\n');
    tcLines.forEach((line) => {
      if (yPos < pageHeight - 35) {
        doc.text(line, 15, yPos, { maxWidth: pageWidth - 30 });
        yPos += 4.5;
      }
    });
  }

  // 7. AUTHORIZED SIGNATURES
  yPos += 8;
  if (yPos > pageHeight - 35) {
    doc.addPage();
    yPos = 15;
  }

  const clientSignX = 15;
  const authSignX = pageWidth - 65;

  // Draw authorized signature image if present (scaled dynamically)
  if (companySettings.authorizedSignatureUrl) {
    try {
      doc.addImage(companySettings.authorizedSignatureUrl, 'PNG', authSignX + 5, yPos - 5, 30, 12);
    } catch (err) {
      // Safe ignore
    }
  }

  // Horizontal Line for signatures
  doc.setDrawColor(210, 210, 210);
  doc.setLineWidth(0.2);
  doc.line(clientSignX, yPos + 8, clientSignX + 50, yPos + 8);
  doc.line(authSignX, yPos + 8, authSignX + 50, yPos + 8);

  yPos += 12;
  doc.setFont(fontName, 'bold');
  doc.setFontSize(8);
  doc.setTextColor(17, 17, 17);
  doc.text("CLIENT SIGNATURE", clientSignX, yPos);
  doc.text("AUTHORIZED SIGNATORY", authSignX, yPos);
  
  yPos += 4;
  doc.setFont(fontName, 'normal');
  doc.setTextColor(110, 110, 110);
  doc.setFontSize(7);
  doc.text("(Sign on Acceptance)", clientSignX, yPos);
  doc.text(`for ${companySettings.name}`, authSignX, yPos);


  // 8. ADD PREMIUM WATERMARK & FOOTER ON EVERY PAGE AFTER DRAWING
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    
    // --- Center Watermark Design ---
    const centerX = pageWidth / 2;
    const centerY = pageHeight / 2;
    
    doc.saveGraphicsState();
    try {
      // Elegant 4% subtle transparency using standard jsPDF GState
      const gState = new (doc as any).GState({ opacity: 0.045 });
      doc.setGState(gState);
    } catch (e) {
      // Environment fallback
    }
    
    doc.setTextColor(160, 160, 160);
    doc.setDrawColor(190, 190, 190);
    doc.setLineWidth(0.18);
    
    // Minimal geometric outer border
    doc.circle(centerX, centerY - 6, 28, 'S');
    
    // Serif Monogram
    doc.setFont('times', 'bolditalic');
    doc.setFontSize(42);
    doc.text("S V S", centerX, centerY - 10, { align: 'center' });
    
    // Corporate Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text("SVS INTERIORS", centerX, centerY + 3, { align: 'center' });
    
    // Accent line inside watermark
    doc.line(centerX - 16, centerY + 7, centerX + 16, centerY + 7);
    
    // Tagline
    doc.setFont('times', 'italic');
    doc.setFontSize(9.5);
    doc.text("Dream  •  Design  •  Deliver", centerX, centerY + 13, { align: 'center' });
    
    doc.restoreGraphicsState();
    
    // --- Page Footer Design ---
    doc.saveGraphicsState();
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 120, 120);
    
    // Top divider line for footer
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.2);
    doc.line(15, pageHeight - 15, pageWidth - 15, pageHeight - 15);
    
    // Left side info
    doc.text(
      `SVS Interiors  |  Phone: ${companySettings.phone}  |  Email: ${companySettings.email}  |  Website: ${companySettings.website || 'www.svsinteriors.in'}`, 
      15, 
      pageHeight - 10
    );
    
    // Right side page count and confidentiality
    doc.text(
      `Confidential Business Document  |  Page ${i} of ${pageCount}`, 
      pageWidth - 15, 
      pageHeight - 10, 
      { align: 'right' }
    );
    
    doc.restoreGraphicsState();
  }

  // Save or Print trigger
  if (autoPrint) {
    doc.autoPrint();
    const blobUrl = doc.output('bloburl');
    // Open in new tab which triggers printing immediately
    window.open(blobUrl, '_blank');
  } else {
    doc.save(`Quotation_${quotation.quotationNumber}.pdf`);
  }
}
