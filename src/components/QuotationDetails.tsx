import React, { useState } from 'react';
import { Quotation, CompanySettings } from '../types';
import { formatINR } from '../utils';
import { generateQuotationPDF } from '../utils/pdf';
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Edit2, 
  Copy, 
  Sparkles, 
  ShieldCheck, 
  Sliders, 
  Palette, 
  Type, 
  Eye, 
  EyeOff, 
  Check, 
  Layers 
} from 'lucide-react';

interface QuotationDetailsProps {
  quotation: Quotation;
  companySettings: CompanySettings;
  onBack: () => void;
  onEdit: (q: Quotation) => void;
  onDuplicate: (q: Quotation) => void;
}

export default function QuotationDetails({
  quotation,
  companySettings,
  onBack,
  onEdit,
  onDuplicate
}: QuotationDetailsProps) {
  
  // Custom states for template personalization
  const TEMPLATES = [
    { id: 'minimalist', name: 'Modern Minimalist', font: 'helvetica' as const, color: '#27272a', description: 'Clean charcoal styling, subtle layout dividers and high negative space.' },
    { id: 'executive', name: 'Executive Classic', font: 'times' as const, color: '#9a3412', description: 'Stately traditional layout with deep warm amber accents and classic serif typography.' },
    { id: 'corporate', name: 'Corporate Clean', font: 'helvetica' as const, color: '#0284c7', description: 'Structured corporate style with crisp blue borders, clean alignment and striped list.' }
  ];

  const [activeTemplate, setActiveTemplate] = useState<string>('minimalist');
  const [customAccentColor, setCustomAccentColor] = useState<string>('#27272a');
  const [fontStyle, setFontStyle] = useState<'helvetica' | 'times' | 'courier'>('helvetica');
  const [compactLayout, setCompactLayout] = useState<boolean>(true);
  const [showTerms, setShowTerms] = useState<boolean>(true);
  const [showUnitColumn, setShowUnitColumn] = useState<boolean>(true);

  // Quick Template handler
  const handleTemplateChange = (templateId: string) => {
    setActiveTemplate(templateId);
    const t = TEMPLATES.find((x) => x.id === templateId);
    if (t) {
      setCustomAccentColor(t.color);
      setFontStyle(t.font);
      if (templateId === 'minimalist') {
        setCompactLayout(true);
      } else {
        setCompactLayout(false);
      }
    }
  };

  // Custom Print handler
  const handleNativePrint = () => {
    generateQuotationPDF(quotation, companySettings, {
      activeTemplate,
      customAccentColor,
      fontStyle,
      compactLayout,
      showTerms,
      showUnitColumn,
      autoPrint: true
    });
  };

  // jsPDF Engine Compilation with Custom templates
  const handleExportPDF = () => {
    generateQuotationPDF(quotation, companySettings, {
      activeTemplate,
      customAccentColor,
      fontStyle,
      compactLayout,
      showTerms,
      showUnitColumn,
      autoPrint: false
    });
  };

  // Deprecated inline compiler body (removed)
  const handleExportPDF_old = () => { /*
    const doc = null as any;
    const pageWidth = 0;
    const pageHeight = 0;
    let yPos = 12;
    const rgb = { r: 0, g: 0, b: 0 };
    const fontName = 'helvetica';
    const tableData: any[] = [];
    const cs = 1.0;
    const autotableTheme = 'plain';
    const showTerms = false;
    const showUnitColumn = false;
    const compactLayout = false;
    quotation.categories.forEach((cat) => {
      // Category header row span
      tableData.push([
        { 
          content: cat.name.toUpperCase(), 
          colSpan: showUnitColumn ? 5 : 4, 
          styles: { fillColor: [246, 246, 246], fontStyle: 'bold', textColor: [17, 17, 17] } 
        }
      ]);

      // Items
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
          tableData.push([
            description,
            unitValue,
            qtyVal,
            rateVal,
            formatINR(item.total)
          ]);
        } else {
          tableData.push([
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

      if (hasRunningLengthItems) {
        tableData.push([
          {
            content: `SUBTOTAL FOR ${cat.name.toUpperCase()} (Total Running Length: ${totalRunningLength.toFixed(2).replace(/\.00$/, '')} ft)`,
            colSpan: showUnitColumn ? 4 : 3,
            styles: { fontStyle: 'bold', textColor: [85, 85, 85], halign: 'right' }
          },
          {
            content: formatINR(catTotal),
            styles: { fontStyle: 'bold', textColor: [17, 17, 17], halign: 'right' }
          }
        ]);
      } else {
        tableData.push([
          {
            content: `SUBTOTAL FOR ${cat.name.toUpperCase()}`,
            colSpan: showUnitColumn ? 4 : 3,
            styles: { fontStyle: 'bold', textColor: [85, 85, 85], halign: 'right' }
          },
          {
            content: formatINR(catTotal),
            styles: { fontStyle: 'bold', textColor: [17, 17, 17], halign: 'right' }
          }
        ]);
      }
    });

    const tableRowsCount = tableData.length;
    
    // Dynamic scale factor based on total rows to guarantee a single-page document
    let cs = 1.0;
    if (tableRowsCount > 25) {
      cs = 0.55;
    } else if (tableRowsCount > 18) {
      cs = 0.65;
    } else if (tableRowsCount > 12) {
      cs = 0.75;
    } else if (tableRowsCount > 7) {
      cs = 0.88;
    }

    doc.setTextColor(17, 17, 17); // charcoal-900

    // Dynamic Header Design Layout based on selected template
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

    // 1. Company Name & Logo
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
      doc.setFont(fontName, 'bold');
      doc.setFontSize(Math.max(16, 22 * cs));
      doc.setTextColor(rgb.r, rgb.g, rgb.b);
      doc.text("SVS", 15, yPos + (8 * cs));
      doc.setFontSize(Math.max(10, 14 * cs));
      doc.setTextColor(34, 34, 34);
      doc.text("INTERIORS", 15, yPos + (14 * cs));
    }

    // Company Contact Block (Top Right)
    doc.setFont(fontName, 'normal');
    doc.setFontSize(Math.max(6.5, 8.5 * cs));
    doc.setTextColor(85, 85, 85);
    const rightAlignX = pageWidth - 15;
    doc.text(companySettings.name, rightAlignX, yPos + (2 * cs), { align: 'right' });
    doc.text(companySettings.address.split(',').slice(0, 2).join(','), rightAlignX, yPos + (6 * cs), { align: 'right' });
    doc.text(companySettings.address.split(',').slice(2).join(','), rightAlignX, yPos + (10 * cs), { align: 'right' });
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

    // 2. Client & Quotation metadata row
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
    doc.text(`Project Address: ${quotation.siteAddress}`, 15, yPos);

    if (quotation.remarks) {
      yPos += 4 * cs;
      doc.setFont(fontName, 'italic');
      doc.text(`Scope Description: ${quotation.remarks}`, 15, yPos);
    }

    // Double separator
    yPos += 5 * cs;
    doc.line(15, yPos, pageWidth - 15, yPos);
    yPos += 4 * cs;

    const headers = showUnitColumn 
      ? ['Work Description', 'Unit', 'Qty', 'Unit Rate', 'Total Amount']
      : ['Work Description', 'Qty', 'Unit Rate', 'Total Amount'];

    const tableFontSize = Math.max(6.0, Math.min(8.5, 8.5 * cs));
    const columnStyles = showUnitColumn 
      ? {
          0: { cellWidth: 100, fontSize: tableFontSize },
          1: { cellWidth: 20, fontSize: tableFontSize },
          2: { cellWidth: 15, fontSize: tableFontSize, halign: 'center' as const },
          3: { cellWidth: 25, fontSize: tableFontSize, halign: 'right' as const },
          4: { cellWidth: 25, fontSize: tableFontSize, halign: 'right' as const },
        }
      : {
          0: { cellWidth: 120, fontSize: tableFontSize },
          1: { cellWidth: 20, fontSize: tableFontSize, halign: 'center' as const },
          2: { cellWidth: 25, fontSize: tableFontSize, halign: 'right' as const },
          3: { cellWidth: 30, fontSize: tableFontSize, halign: 'right' as const },
        };

    // Select autotable theme based on chosen layout template
    let autotableTheme: 'plain' | 'grid' | 'striped' = 'plain';
    if (activeTemplate === 'executive') {
      autotableTheme = 'grid';
    } else if (activeTemplate === 'corporate') {
      autotableTheme = 'striped';
    }

    // Draw autotable
    autoTable(doc, {
      startY: yPos,
      head: [headers],
      body: tableData,
      theme: autotableTheme,
      headStyles: {
        fillColor: [rgb.r, rgb.g, rgb.b], // Premium Custom Accent Headings
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: Math.max(6.5, Math.min(8.5, 8.5 * cs)),
        halign: 'left',
      },
      columnStyles: columnStyles,
      styles: {
        font: fontName,
        cellPadding: Math.max(0.6, (compactLayout ? 1.2 : 2.2) * cs), // Customizable cell spacing
        lineColor: [231, 231, 231],
        lineWidth: 0.1,
      },
      margin: { left: 15, right: 15 },
      didDrawPage: (data: any) => {
        yPos = data.cursor.y;
      }
    });

    // 4. Financial Calculations Box & Terms & Conditions side-by-side to save maximum space
    yPos += Math.max(3, 8 * cs);
    const finalLeftBoxX = 15;
    const finalRightBoxX = pageWidth - 90;

    const startFinancialsY = yPos;
    let rightY = startFinancialsY;

    doc.setFont(fontName, 'bold');
    doc.setFontSize(Math.max(7.0, 8.5 * cs));
    doc.setTextColor(17, 17, 17);
    doc.text("ESTIMATE SUMMARY", finalRightBoxX, rightY);

    rightY += 4.5 * cs;
    doc.setFont(fontName, 'normal');
    doc.setFontSize(Math.max(6.5, 8.0 * cs));
    doc.setTextColor(85, 85, 85);
    
    // Subtotal
    doc.text("Work Subtotal:", finalRightBoxX, rightY);
    doc.text(formatINR(quotation.subtotal), pageWidth - 15, rightY, { align: 'right' });

    // Transportation, Labour, Installation
    if (quotation.transportation > 0) {
      rightY += 3.5 * cs;
      doc.text("Transportation Charges:", finalRightBoxX, rightY);
      doc.text(formatINR(quotation.transportation), pageWidth - 15, rightY, { align: 'right' });
    }
    if (quotation.labour > 0) {
      rightY += 3.5 * cs;
      doc.text("Labour Charges:", finalRightBoxX, rightY);
      doc.text(formatINR(quotation.labour), pageWidth - 15, rightY, { align: 'right' });
    }
    if (quotation.installation > 0) {
      rightY += 3.5 * cs;
      doc.text("Installation Charges:", finalRightBoxX, rightY);
      doc.text(formatINR(quotation.installation), pageWidth - 15, rightY, { align: 'right' });
    }

    // Discount
    if (quotation.discountAmount > 0) {
      rightY += 3.5 * cs;
      doc.text(`Discount (${quotation.discountType === 'percentage' ? `${quotation.discountValue}%` : 'Flat'}):`, finalRightBoxX, rightY);
      doc.setTextColor(220, 38, 38); // Red
      doc.text(`-${formatINR(quotation.discountAmount)}`, pageWidth - 15, rightY, { align: 'right' });
      doc.setTextColor(85, 85, 85);
    }

    // GST
    if (quotation.gstAmount > 0) {
      rightY += 3.5 * cs;
      doc.text(`GST (${quotation.gstPercentage}%):`, finalRightBoxX, rightY);
      doc.text(`+${formatINR(quotation.gstAmount)}`, pageWidth - 15, rightY, { align: 'right' });
    }

    // Divider
    rightY += 2.5 * cs;
    doc.setDrawColor(200, 200, 200);
    doc.line(finalRightBoxX, rightY, pageWidth - 15, rightY);
    rightY += 4 * cs;

    // Grand Total
    doc.setFont(fontName, 'bold');
    doc.setTextColor(17, 17, 17);
    doc.setFontSize(Math.max(7.5, 9.5 * cs));
    doc.text("GRAND TOTAL:", finalRightBoxX, rightY);
    doc.setTextColor(rgb.r, rgb.g, rgb.b); // Accent styled total
    doc.text(formatINR(quotation.grandTotal), pageWidth - 15, rightY, { align: 'right' });

    // Left side: T&C printing (Toggled)
    let leftY = startFinancialsY;
    if (showTerms) {
      doc.setTextColor(17, 17, 17);
      doc.setFontSize(Math.max(7.0, 8.0 * cs));
      doc.setFont(fontName, 'bold');
      doc.text("TERMS & CONDITIONS", finalLeftBoxX, leftY);
      
      doc.setFont(fontName, 'normal');
      doc.setTextColor(110, 110, 110);
      doc.setFontSize(Math.max(6.0, 7.0 * cs));
      const tcLines = companySettings.termsAndConditions.split('\n');
      let lineOffset = 4 * cs;
      tcLines.forEach((line) => {
        if (leftY + lineOffset < pageHeight - 40) {
          doc.text(line, finalLeftBoxX, leftY + lineOffset, { maxWidth: 95 });
          lineOffset += 3.2 * cs;
        }
      });
      leftY += lineOffset;
    }

    // 5. Signature Section (Placed safely below both columns)
    yPos = Math.max(rightY, leftY) + (10 * cs);
    const clientSignX = 15;
    const authSignX = pageWidth - 65;

    // Draw authorized signature image if present (scaled dynamically)
    const sigW = 30 * cs;
    const sigH = 12 * cs;
    if (companySettings.authorizedSignatureUrl) {
      try {
        doc.addImage(companySettings.authorizedSignatureUrl, 'PNG', authSignX + 5, yPos - (1 * cs), sigW, sigH);
      } catch (err) {
        // Safe ignore
      }
    }

    // Horizontal Line for signatures
    doc.setDrawColor(210, 210, 210);
    doc.line(clientSignX, yPos + (10 * cs), clientSignX + 50, yPos + (10 * cs));
    doc.line(authSignX, yPos + (10 * cs), authSignX + 50, yPos + (10 * cs));

    yPos += 14 * cs;
    doc.setFont(fontName, 'bold');
    doc.setFontSize(Math.max(6.5, 8 * cs));
    doc.setTextColor(17, 17, 17);
    doc.text("CLIENT SIGNATURE", clientSignX, yPos);
    doc.text("AUTHORIZED SIGNATORY", authSignX, yPos);
    
    yPos += 3.5 * cs;
    doc.setFont(fontName, 'normal');
    doc.setTextColor(110, 110, 110);
    doc.setFontSize(Math.max(6.0, 7.5 * cs));
    doc.text("(Sign on Acceptance)", clientSignX, yPos);
    doc.text(`for ${companySettings.name}`, authSignX, yPos);

    // Footer lines
    doc.setFontSize(Math.max(6.0, 7.5 * cs));
    doc.setTextColor(130, 130, 130);
    doc.text(companySettings.footerText, pageWidth / 2, pageHeight - 8, { align: 'center' });

    // Watermark if Draft
    if (quotation.isDraft) {
      doc.setFont(fontName, 'bold');
      doc.setFontSize(38);
      doc.setTextColor(225, 225, 225); // Very light grey
      doc.text("INTERNAL DRAFT - FOR REVIEW ONLY", pageWidth / 2, pageHeight / 2, {
        align: 'center',
        angle: 315
      });
    }

    // Save
    doc.save(`Quotation_${quotation.quotationNumber}.pdf`);
  */ };

  // Setup reactive font styling for live A4 paper preview container
  const getPreviewFontClass = () => {
    if (fontStyle === 'times') return 'font-serif';
    if (fontStyle === 'courier') return 'font-mono text-[11px]';
    return 'font-sans';
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Floating Action toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-charcoal-100 pb-6 no-print">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 border border-charcoal-200 hover:border-gold-500 rounded-lg text-charcoal-600 hover:text-gold-600 bg-white transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="font-serif text-3xl text-charcoal-900 tracking-tight">Quotation Preview</h1>
            <p className="text-charcoal-500 text-sm mt-1">Configure and customize premium layout formats in real time.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
          <button
            onClick={handleNativePrint}
            className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 border border-charcoal-200 hover:border-gold-500 text-charcoal-700 hover:text-gold-600 bg-white font-sans text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <Printer size={14} />
            Print Preview
          </button>
          <button
            onClick={handleExportPDF}
            className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-charcoal-900 hover:opacity-90 text-white font-sans text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg shadow-sm transition-all cursor-pointer"
            style={{ backgroundColor: customAccentColor }}
          >
            <Download size={14} />
            Download PDF
          </button>
          <button
            onClick={() => onEdit(quotation)}
            className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 border border-charcoal-200 hover:border-gold-500 text-charcoal-700 hover:text-gold-600 bg-white font-sans text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <Edit2 size={13} />
            Edit
          </button>
          <button
            onClick={() => onDuplicate(quotation)}
            className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 border border-charcoal-200 hover:border-gold-500 text-charcoal-700 hover:text-gold-600 bg-white font-sans text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <Copy size={13} />
            Duplicate
          </button>
        </div>
      </div>

      {/* Main Grid: Customizer Sidebar + A4 Preview Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column: PDF Customizer configuration card (lg:col-span-4) */}
        <div className="lg:col-span-4 space-y-6 no-print">
          <div className="bg-white border border-charcoal-100 rounded-xl p-5 shadow-xs space-y-6">
            <h2 className="font-serif text-lg text-charcoal-900 border-b border-charcoal-50 pb-2 flex items-center gap-2">
              <Sliders size={18} className="text-gold-500" />
              Template Designer
            </h2>

            {/* Premium Template Selection Dropdown */}
            <div className="space-y-2.5">
              <label htmlFor="template-selector" className="text-[10px] uppercase tracking-wider text-charcoal-400 font-bold block">
                PDF Layout Template
              </label>
              <select
                id="template-selector"
                value={activeTemplate}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="w-full border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-2.5 text-xs font-sans outline-hidden bg-white text-charcoal-800 transition-colors"
              >
                {TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              
              {/* Active Template Description Card */}
              {(() => {
                const activeDesc = TEMPLATES.find(t => t.id === activeTemplate);
                return activeDesc ? (
                  <div className="bg-charcoal-50/40 border border-charcoal-100 p-3 rounded-lg text-[11px] text-charcoal-600 font-sans leading-relaxed">
                    <span className="font-bold text-charcoal-900 block mb-0.5">{activeDesc.name} Details</span>
                    {activeDesc.description}
                  </div>
                ) : null;
              })()}
            </div>

            {/* Custom Accent Color */}
            <div className="space-y-2.5 border-t border-charcoal-50 pt-4">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase tracking-wider text-charcoal-400 font-bold flex items-center gap-1.5">
                  <Palette size={12} /> Color Accent
                </label>
                <span className="text-[10px] font-mono font-bold text-charcoal-500">{customAccentColor.toUpperCase()}</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={customAccentColor}
                  onChange={(e) => {
                    setCustomAccentColor(e.target.value);
                  }}
                  className="w-10 h-10 border border-charcoal-200 rounded-lg p-0.5 cursor-pointer"
                />
                <input
                  type="text"
                  value={customAccentColor}
                  onChange={(e) => {
                    if (e.target.value.startsWith('#') && e.target.value.length <= 7) {
                      setCustomAccentColor(e.target.value);
                    }
                  }}
                  className="flex-1 border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-1.5 text-xs font-mono uppercase bg-white text-charcoal-800"
                  placeholder="#27272A"
                />
              </div>
            </div>

            {/* Font Style Selection */}
            <div className="space-y-2.5 border-t border-charcoal-50 pt-4">
              <label className="text-[10px] uppercase tracking-wider text-charcoal-400 font-bold flex items-center gap-1.5">
                <Type size={12} /> PDF Font Family
              </label>
              <div className="flex gap-1.5 p-1 bg-charcoal-50 rounded-lg">
                {[
                  { id: 'helvetica', name: 'Sans-serif' },
                  { id: 'times', name: 'Serif' },
                  { id: 'courier', name: 'Monospace' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFontStyle(f.id as any)}
                    className={`flex-1 text-center py-1.5 text-xs font-semibold rounded-md font-sans transition-all cursor-pointer ${
                      fontStyle === f.id
                        ? 'bg-white text-charcoal-950 shadow-xs'
                        : 'text-charcoal-500 hover:text-charcoal-800'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Layout Customizations toggles */}
            <div className="space-y-3.5 border-t border-charcoal-50 pt-4">
              <label className="text-[10px] uppercase tracking-wider text-charcoal-400 font-bold block">
                Visual Options
              </label>

              {/* Toggle T&C */}
              <label className="flex items-center justify-between text-xs text-charcoal-700 cursor-pointer">
                <span className="font-semibold font-sans">Include Terms &amp; Conditions</span>
                <button
                  type="button"
                  onClick={() => setShowTerms(!showTerms)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                    showTerms ? 'bg-charcoal-900' : 'bg-charcoal-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      showTerms ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </label>

              {/* Toggle Unit Column */}
              <label className="flex items-center justify-between text-xs text-charcoal-700 cursor-pointer">
                <span className="font-semibold font-sans">Display "Unit" Column</span>
                <button
                  type="button"
                  onClick={() => setShowUnitColumn(!showUnitColumn)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                    showUnitColumn ? 'bg-charcoal-900' : 'bg-charcoal-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      showUnitColumn ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </label>

              {/* Toggle Compact Spacing */}
              <label className="flex items-center justify-between text-xs text-charcoal-700 cursor-pointer">
                <span className="font-semibold font-sans">Compact Grid Spacing</span>
                <button
                  type="button"
                  onClick={() => setCompactLayout(!compactLayout)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                    compactLayout ? 'bg-charcoal-900' : 'bg-charcoal-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      compactLayout ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </label>
            </div>

            <div className="bg-gold-50/30 p-4 rounded-xl border border-gold-100/50 flex flex-col gap-2.5">
              <h3 className="text-xs font-bold text-gold-700 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles size={13} /> Live Vector Preview
              </h3>
              <p className="text-[10px] text-charcoal-500 leading-relaxed">
                The mock sheet to the right adjusts layout metrics immediately to mimic your downloadable PDF precisely.
              </p>
            </div>
          </div>
        </div>

        {/* Right column: Document paper canvas preview panel (lg:col-span-8) */}
        <div className="lg:col-span-8">
          <div className="max-w-4xl mx-auto bg-white border border-charcoal-200 rounded-xl shadow-lg p-6 sm:p-12 relative overflow-hidden tracking-normal print:border-none print:shadow-none print:p-0">
            {/* Watermark overlay for internal review drafts */}
            {quotation.isDraft && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0 overflow-hidden">
                <div className="text-charcoal-200/25 text-4xl sm:text-7xl font-bold uppercase tracking-widest -rotate-45 font-sans text-center leading-none">
                  INTERNAL DRAFT <br />
                  <span className="text-xl sm:text-3xl mt-2 block">FOR REVIEW ONLY</span>
                </div>
              </div>
            )}

            {/* Custom Interactive accent colored top header band */}
            {activeTemplate === 'minimalist' ? (
              <div 
                className="absolute top-4 left-6 right-6 h-[1.5px] transition-colors duration-300" 
                style={{ backgroundColor: customAccentColor }}
              />
            ) : activeTemplate === 'executive' ? (
              <div className="absolute top-3 left-8 right-8 flex flex-col gap-0.5 transition-all">
                <div className="h-[2px]" style={{ backgroundColor: customAccentColor }} />
                <div className="h-[0.5px]" style={{ backgroundColor: customAccentColor }} />
              </div>
            ) : (
              <div 
                className="absolute top-0 left-0 right-0 h-1.5 transition-colors duration-300" 
                style={{ backgroundColor: customAccentColor }}
              />
            )}

            {/* Document body with dynamic fonts selection */}
            <div className={`transition-all duration-300 ${getPreviewFontClass()}`}>
              
              {/* Corporate Header Section */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mt-4">
                <div>
                  {companySettings.logoUrl ? (
                    <img src={companySettings.logoUrl} alt="Company Logo" className="max-h-14 object-contain mb-4" />
                  ) : (
                    <div className="mb-4">
                      <span className="text-2xl font-extrabold tracking-tight" style={{ color: customAccentColor }}>SVS</span>
                      <span className="text-[10px] text-charcoal-800 tracking-widest uppercase block font-semibold -mt-1.5">Interiors &amp; Modulars</span>
                    </div>
                  )}
                  <h2 className="text-xl text-charcoal-900 font-bold">{companySettings.name}</h2>
                  <p className="text-xs text-charcoal-500 mt-1 max-w-sm leading-relaxed whitespace-pre-line">{companySettings.address}</p>
                </div>
                
                <div className="text-left sm:text-right text-xs space-y-1">
                  <h3 className="font-bold text-base uppercase tracking-wide" style={{ color: customAccentColor }}>
                    Quotation Estimation
                  </h3>
                  <p className="font-semibold text-charcoal-900 text-sm">QUOTE NO: {quotation.quotationNumber}</p>
                  <p><span className="text-charcoal-450">Date:</span> {quotation.date}</p>
                  <p><span className="text-charcoal-450">Contact:</span> {companySettings.phone}</p>
                  <p><span className="text-charcoal-450">Email:</span> {companySettings.email}</p>
                  {companySettings.gstNumber && (
                    <p className="font-semibold text-charcoal-900 font-mono">GSTIN: {companySettings.gstNumber}</p>
                  )}
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-charcoal-100 my-6" />

              {/* Client & Project site details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs mb-6">
                <div className="space-y-1">
                  <h4 className="font-bold uppercase tracking-wider text-charcoal-400 text-[10px]">Client Recipient</h4>
                  <p className="text-sm text-charcoal-900 font-bold">{quotation.client.name}</p>
                  <p><span className="text-charcoal-400">Phone:</span> {quotation.client.phone}</p>
                  {quotation.client.email && <p><span className="text-charcoal-400">Email:</span> {quotation.client.email}</p>}
                  <p><span className="text-charcoal-400">Project Location:</span> {quotation.client.projectLocation}</p>
                </div>

                <div className="space-y-1 text-left sm:text-right">
                  <h4 className="font-bold uppercase tracking-wider text-charcoal-400 text-[10px] sm:text-right">Project/Site Installation Address</h4>
                  <p className="text-charcoal-800 leading-relaxed font-semibold">{quotation.siteAddress}</p>
                  {quotation.remarks && (
                    <p className="italic text-charcoal-500 pt-1">
                      <span className="font-semibold font-sans text-[10px] uppercase text-charcoal-400 not-italic block">Scope / Remarks</span>
                      "{quotation.remarks}"
                    </p>
                  )}
                </div>
              </div>

              {/* Core Line Items Table (Dynamic custom heading style + unit toggle) */}
              <div className="space-y-6 mb-8">
                {quotation.categories.map((cat) => {
                  const hasDimensions = cat.items.some(item => {
                    const type = item.pricingType || (item.length && item.length > 0 ? 'Running Length' : (cat.isModular ? 'Running Length' : 'Per Piece'));
                    return type === 'Running Length' || type === 'Per Sq.ft';
                  });

                  const totalRunningLength = cat.items.reduce((sum, item) => {
                    const type = item.pricingType || (item.length && item.length > 0 ? 'Running Length' : (cat.isModular ? 'Running Length' : 'Per Piece'));
                    return sum + (type === 'Running Length' ? (item.runningLength || 0) : 0);
                  }, 0);

                  const catTotal = cat.items.reduce((sum, item) => sum + (item.total || 0), 0);

                  return (
                    <div key={cat.id} className="overflow-x-auto border border-charcoal-100 rounded-lg">
                      <table className="w-full text-left border-collapse text-xs min-w-[500px]">
                        <thead>
                          <tr className="bg-charcoal-50 border-b border-charcoal-100 font-bold text-charcoal-900 text-sm">
                            <td colSpan={hasDimensions ? 7 : (showUnitColumn ? 5 : 4)} className="py-2.5 px-4 uppercase tracking-wide text-xs font-bold">
                              {cat.name}
                            </td>
                          </tr>
                          {hasDimensions ? (
                            <tr 
                              className="text-white uppercase text-[10px] tracking-wider font-bold transition-colors"
                              style={{ backgroundColor: customAccentColor }}
                            >
                              <th className="py-2.5 px-4 w-1/3">Work Description</th>
                              <th className="py-2.5 px-3 text-center">Length (ft)</th>
                              <th className="py-2.5 px-3 text-center">Width (ft)</th>
                              <th className="py-2.5 px-3 text-center">Running L / Area</th>
                              <th className="py-2.5 px-3 text-center">Qty</th>
                              <th className="py-2.5 px-3 text-right">Rate (₹)</th>
                              <th className="py-2.5 px-4 text-right">Amount (₹)</th>
                            </tr>
                          ) : (
                            <tr 
                              className="text-white uppercase text-[10px] tracking-wider font-bold transition-colors"
                              style={{ backgroundColor: customAccentColor }}
                            >
                              <th className="py-2.5 px-4">Work Description</th>
                              {showUnitColumn && <th className="py-2.5 px-3 text-center">Unit</th>}
                              <th className="py-2.5 px-3 text-center">Qty</th>
                              <th className="py-2.5 px-3 text-right">Unit Rate (₹)</th>
                              <th className="py-2.5 px-4 text-right">Total (₹)</th>
                            </tr>
                          )}
                        </thead>
                        <tbody>
                          {cat.items.map((item, idx) => {
                            const type = item.pricingType || (item.length && item.length > 0 ? 'Running Length' : (cat.isModular ? 'Running Length' : 'Per Piece'));
                            
                            if (hasDimensions) {
                              let lVal: React.ReactNode = "-";
                              let wVal: React.ReactNode = "-";
                              let calcVal: React.ReactNode = "-";
                              let qVal: React.ReactNode = "-";
                              let rVal: React.ReactNode = "-";

                              if (type === 'Running Length') {
                                lVal = item.length || 0;
                                wVal = item.width || 0;
                                calcVal = item.runningLength || 0;
                                qVal = item.quantity;
                                rVal = formatINR(item.rate);
                              } else if (type === 'Per Sq.ft') {
                                lVal = item.length || 0;
                                wVal = item.width || 0;
                                calcVal = Math.round((item.length || 0) * (item.width || 0) * 100) / 100;
                                qVal = item.quantity;
                                rVal = formatINR(item.rate);
                              } else if (type === 'Per Piece' || type === 'Per Set') {
                                qVal = item.quantity;
                                rVal = formatINR(item.rate);
                              }

                              return (
                                <tr 
                                  key={item.id} 
                                  className={`border-b border-charcoal-100 hover:bg-charcoal-50/20 last:border-b-2 transition-colors ${
                                    activeTemplate === 'corporate' && idx % 2 === 1 ? 'bg-charcoal-50/40' : ''
                                  }`}
                                >
                                  <td className={`px-4 font-medium text-charcoal-800 leading-relaxed ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                    {idx + 1}. {item.name}
                                    <span className="text-[9px] text-charcoal-450 block mt-0.5">Type: {type}</span>
                                  </td>
                                  <td className={`px-3 text-center text-charcoal-500 font-mono ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                    {lVal}
                                  </td>
                                  <td className={`px-3 text-center text-charcoal-500 font-mono ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                    {wVal}
                                  </td>
                                  <td className={`px-3 text-center text-charcoal-600 font-mono font-semibold ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                    {calcVal}
                                  </td>
                                  <td className={`px-3 text-center text-charcoal-500 font-mono ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                    {qVal}
                                  </td>
                                  <td className={`px-3 text-right text-charcoal-600 font-mono ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                    {rVal}
                                  </td>
                                  <td className={`px-4 text-right font-semibold text-charcoal-900 font-mono ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                    {formatINR(item.total)}
                                  </td>
                                </tr>
                              );
                            } else {
                              const unitValue = type === 'Per Set' ? 'Set' : (type === 'Custom' ? '-' : item.unit);
                              const qtyValue = type === 'Custom' ? '-' : item.quantity;
                              const rateValue = type === 'Custom' ? '-' : formatINR(item.rate);

                              return (
                                <tr 
                                  key={item.id} 
                                  className={`border-b border-charcoal-100 hover:bg-charcoal-50/20 last:border-b-2 transition-colors ${
                                    activeTemplate === 'corporate' && idx % 2 === 1 ? 'bg-charcoal-50/40' : ''
                                  } ${
                                    activeTemplate === 'executive' ? 'border-r border-l border-charcoal-200' : ''
                                  }`}
                                >
                                  <td className={`px-4 font-medium text-charcoal-800 leading-relaxed ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                    {idx + 1}. {item.name}
                                  </td>
                                  {showUnitColumn && (
                                    <td className={`px-3 text-center text-charcoal-500 font-mono ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                      {unitValue}
                                    </td>
                                  )}
                                  <td className={`px-3 text-center text-charcoal-600 font-mono font-semibold ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                    {qtyValue}
                                  </td>
                                  <td className={`px-3 text-right text-charcoal-600 font-mono ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                    {rateValue}
                                  </td>
                                  <td className={`px-4 text-right font-semibold text-charcoal-900 font-mono ${compactLayout ? 'py-1.5' : 'py-3'}`}>
                                    {formatINR(item.total)}
                                  </td>
                                </tr>
                              );
                            }
                          })}
                          
                          {/* Category Totals inside table */}
                          {hasDimensions ? (
                            <tr className="bg-charcoal-50/20 font-semibold text-xs border-t border-charcoal-200">
                              <td className="py-2.5 px-4 font-bold text-charcoal-700">Subtotal</td>
                              <td className="py-2.5 px-3"></td>
                              <td className="py-2.5 px-3"></td>
                              <td className="py-2.5 px-3 text-center text-charcoal-800 font-mono font-bold">
                                {totalRunningLength > 0 ? `${totalRunningLength.toFixed(2).replace(/\.00$/, '')} ft` : '-'}
                              </td>
                              <td className="py-2.5 px-3"></td>
                              <td className="py-2.5 px-3"></td>
                              <td className="py-2.5 px-4 text-right text-charcoal-900 font-mono font-semibold">
                                {formatINR(catTotal)}
                              </td>
                            </tr>
                          ) : (
                            <tr className="bg-charcoal-50/20 font-semibold text-xs border-t border-charcoal-200">
                              <td className="py-2.5 px-4 font-bold text-charcoal-700">Subtotal</td>
                              {showUnitColumn && <td className="py-2.5 px-3"></td>}
                              <td className="py-2.5 px-3"></td>
                              <td className="py-2.5 px-3"></td>
                              <td className="py-2.5 px-4 text-right text-charcoal-900 font-mono font-semibold">
                                {formatINR(catTotal)}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  );
                })}
              </div>

              {/* Financial & Summary Blocks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start mb-10">
                {/* Terms & Conditions (Left side - Toggled) */}
                <div className="space-y-2.5">
                  {showTerms ? (
                    <>
                      <h4 className="font-bold uppercase tracking-wider text-charcoal-400 text-[10px] flex items-center gap-1.5">
                        <ShieldCheck size={14} style={{ color: customAccentColor }} />
                        Contract Terms &amp; Conditions
                      </h4>
                      <div className="bg-charcoal-50/30 border border-charcoal-100 rounded-lg p-3.5 text-[10px] text-charcoal-500 leading-relaxed space-y-1.5 whitespace-pre-line">
                        {companySettings.termsAndConditions}
                      </div>
                    </>
                  ) : (
                    <div className="text-[10px] text-charcoal-350 italic">
                      Terms &amp; conditions are hidden in this print template.
                    </div>
                  )}
                </div>

                {/* Pricing calculations details (Right side) */}
                <div className="space-y-2 text-xs text-charcoal-650 border border-charcoal-100 rounded-lg p-4 bg-charcoal-50/10">
                  <div className="flex justify-between items-center text-charcoal-400 font-medium">
                    <span>Work Subtotal:</span>
                    <span className="font-mono text-charcoal-800 font-bold">{formatINR(quotation.subtotal)}</span>
                  </div>

                  {/* Extra charges */}
                  {quotation.transportation > 0 && (
                    <div className="flex justify-between items-center">
                      <span>Transportation:</span>
                      <span className="font-mono text-charcoal-800">{formatINR(quotation.transportation)}</span>
                    </div>
                  )}
                  {quotation.labour > 0 && (
                    <div className="flex justify-between items-center">
                      <span>Labour Charges:</span>
                      <span className="font-mono text-charcoal-800">{formatINR(quotation.labour)}</span>
                    </div>
                  )}
                  {quotation.installation > 0 && (
                    <div className="flex justify-between items-center">
                      <span>Installation:</span>
                      <span className="font-mono text-charcoal-800">{formatINR(quotation.installation)}</span>
                    </div>
                  )}

                  {/* Discount */}
                  {quotation.discountAmount > 0 && (
                    <div className="flex justify-between items-center text-red-600 font-medium">
                      <span>Discount ({quotation.discountType === 'percentage' ? `${quotation.discountValue}%` : 'Flat'}):</span>
                      <span className="font-mono">-{formatINR(quotation.discountAmount)}</span>
                    </div>
                  )}

                  {/* GST */}
                  {quotation.gstAmount > 0 && (
                    <div className="flex justify-between items-center">
                      <span>GST ({quotation.gstPercentage}%):</span>
                      <span className="font-mono text-charcoal-800">+{formatINR(quotation.gstAmount)}</span>
                    </div>
                  )}

                  <div className="border-t border-charcoal-100 my-1.5" />

                  {/* Grand Total */}
                  <div className="flex justify-between items-center text-charcoal-900 font-bold text-sm">
                    <span>GRAND TOTAL:</span>
                    <span className="font-mono font-extrabold text-base transition-colors" style={{ color: customAccentColor }}>
                      {formatINR(quotation.grandTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Signature Box Section */}
              <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end gap-10 border-t border-charcoal-100 pt-8 mt-8 mb-4">
                <div className="flex flex-col items-center sm:items-start text-center sm:text-left min-w-[150px]">
                  <div className="h-8" />
                  <div className="w-40 border-b border-charcoal-200" />
                  <span className="text-[10px] uppercase font-bold tracking-wider text-charcoal-800 mt-2">Client Signature</span>
                  <span className="text-[9px] text-charcoal-400 mt-0.5">(Sign on Acceptance)</span>
                </div>

                <div className="flex flex-col items-center sm:items-end text-center sm:text-right min-w-[150px]">
                  {companySettings.authorizedSignatureUrl ? (
                    <img src={companySettings.authorizedSignatureUrl} alt="Authorized Sign" className="max-h-12 object-contain mb-1" />
                  ) : (
                    <div className="h-12" />
                  )}
                  <div className="w-40 border-b border-charcoal-200" />
                  <span className="text-[10px] uppercase font-bold tracking-wider text-charcoal-800 mt-2">Authorized Signatory</span>
                  <span className="text-[9px] text-charcoal-400 mt-0.5">for {companySettings.name}</span>
                </div>
              </div>

              {/* Footer Text */}
              <div className="text-center text-[10px] text-charcoal-400 border-t border-charcoal-50 pt-5 mt-10">
                <p className="italic font-medium">{companySettings.footerText}</p>
                <p className="mt-1">SVS Interiors &amp; Modulars • Premium Carpentry &amp; Craftsmanship</p>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
