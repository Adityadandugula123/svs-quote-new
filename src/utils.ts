import { Quotation, Client, PriceMasterItem, CompanySettings, WorkCategory } from './types';

// Format number into Indian Rupee formatting: e.g., ₹1,25,450.00
export function formatINR(value: number): string {
  if (isNaN(value)) value = 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

// Generate the next quotation number, e.g. SVS-2026-001
export function generateNextQuotationNumber(history: Quotation[]): string {
  const currentYear = new Date().getFullYear();
  const prefix = `SVS-${currentYear}-`;

  // Filter quotations matching current prefix
  const matchQuotes = history.filter((q) => q.quotationNumber.startsWith(prefix));

  if (matchQuotes.length === 0) {
    return `${prefix}001`;
  }

  // Extract trailing numbers
  const numbers = matchQuotes.map((q) => {
    const parts = q.quotationNumber.split('-');
    const numStr = parts[parts.length - 1];
    const num = parseInt(numStr, 10);
    return isNaN(num) ? 0 : num;
  });

  const maxNum = Math.max(...numbers, 0);
  const nextNum = maxNum + 1;

  // Pad to 3 digits minimum
  const paddedNum = String(nextNum).padStart(3, '0');
  return `${prefix}${paddedNum}`;
}

// Recalculates all mathematical fields in a quotation object
export function calculateQuotationTotals(params: {
  categories: WorkCategory[];
  transportation: number;
  labour: number;
  installation: number;
  gstPercentage: number;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  advancePaid: number;
}): {
  subtotal: number;
  gstAmount: number;
  discountAmount: number;
  grandTotal: number;
  balanceAmount: number;
} {
  // 1. Calculate each item total & category total
  let subtotal = 0;
  params.categories.forEach((cat) => {
    cat.items.forEach((item) => {
      // Determine pricing type
      let type = item.pricingType;
      if (!type) {
        if (item.length !== undefined && item.length > 0) {
          type = 'Running Length';
        } else if (cat.isModular) {
          type = 'Running Length';
        } else {
          type = 'Per Piece';
        }
      }

      const l = item.length || 0;
      const w = item.width || 0;
      const r = item.rate || 0;
      const q = item.quantity || 0;

      if (type === 'Running Length') {
        item.runningLength = Math.round(l * w * 100) / 100;
        if (l === 0 || w === 0 || r === 0 || q === 0) {
          item.total = 0;
        } else {
          item.total = Math.round(item.runningLength * r * q * 100) / 100;
        }
      } else if (type === 'Per Sq.ft') {
        item.runningLength = undefined;
        if (l === 0 || w === 0 || r === 0 || q === 0) {
          item.total = 0;
        } else {
          const area = Math.round(l * w * 100) / 100;
          item.total = Math.round(area * r * q * 100) / 100;
        }
      } else if (type === 'Per Piece' || type === 'Per Set') {
        item.runningLength = undefined;
        item.total = Math.round(q * r * 100) / 100;
      } else if (type === 'Custom') {
        item.runningLength = undefined;
        item.total = Math.round((item.total || 0) * 100) / 100;
      }
    });
    const catSum = cat.items.reduce((sum, item) => sum + item.total, 0);
    subtotal += catSum;
  });

  // Round subtotal
  subtotal = Math.round(subtotal * 100) / 100;

  // Extra charges
  const extraCharges = (params.transportation || 0) + (params.labour || 0) + (params.installation || 0);

  // Subtotal + Extra charges before taxes/discounts
  const baseForDiscount = subtotal + extraCharges;

  // 2. Calculate Discount
  let discountAmount = 0;
  if (params.discountType === 'percentage') {
    discountAmount = (baseForDiscount * (params.discountValue || 0)) / 100;
  } else {
    discountAmount = params.discountValue || 0;
  }
  discountAmount = Math.round(discountAmount * 100) / 100;

  // 3. Base for GST (usually subtotal + extra charges - discount, or just on subtotal; let's apply GST on (Subtotal + Extras - Discount))
  const taxableAmount = Math.max(0, baseForDiscount - discountAmount);

  // 4. Calculate GST
  const gstAmount = Math.round(((taxableAmount * (params.gstPercentage || 0)) / 100) * 100) / 100;

  // 5. Calculate Grand Total
  const grandTotal = Math.round((taxableAmount + gstAmount) * 100) / 100;

  // 6. Remaining Balance
  const balanceAmount = Math.round((grandTotal - (params.advancePaid || 0)) * 100) / 100;

  return {
    subtotal,
    gstAmount,
    discountAmount,
    grandTotal,
    balanceAmount,
  };
}

// Initial Seed Data for first-time loading
export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  name: "SVS Interiors & Modulars",
  address: "SVS Tower, 3rd Floor, Outer Ring Road, HSR Layout, Bengaluru, Karnataka - 560102",
  phone: "+91 98765 43210",
  email: "contact@svsinteriors.in",
  gstNumber: "29AAAAA1111A1Z1",
  website: "www.svsinteriors.in",
  termsAndConditions: "1. All prices are inclusive of delivery within Bengaluru limits.\n2. 50% Advance at the time of booking, 40% before material dispatch, 10% post installation.\n3. Any structural civil, electrical, or plumbing work is at actual cost if not specified.\n4. Standard warranty of 10 years on plywood construction and 5 years on hardware.\n5. Project completion will be within 45 working days from final drawing approvals.",
  footerText: "Thank you for choosing SVS Interiors to build your dream home!",
  logoUrl: "", // We will draw an elegant SVG Logo in React UI, or allow a base64 string
  authorizedSignatureUrl: "", // Signature representation
  companySealUrl: "",
};

export const INITIAL_CLIENTS: Client[] = [];

export const INITIAL_PRICE_LIST: PriceMasterItem[] = [
  { id: "p1", name: "Kitchen Box Work (MDF/Plywood)", unit: "sq.ft", rate: 1450 },
  { id: "p2", name: "Kitchen Loft (Plywood with laminate)", unit: "sq.ft", rate: 900 },
  { id: "p3", name: "Wardrobe Box Work (Commercial ply)", unit: "sq.ft", rate: 1350 },
  { id: "p4", name: "Acrylic Glossy Shutters", unit: "sq.ft", rate: 750 },
  { id: "p5", name: "TV Unit (Design & Frame)", unit: "sq.ft", rate: 1100 },
  { id: "p6", name: "False Ceiling (Gypsum Board)", unit: "sq.ft", rate: 180 },
  { id: "p7", name: "Crockery Unit with Glass Shelves", unit: "sq.ft", rate: 1500 },
  { id: "p8", name: "Pooja Room (Teak Wood CNC Laser)", unit: "sq.ft", rate: 2200 },
  { id: "p9", name: "Study Table with drawers", unit: "sq.ft", rate: 1200 },
  { id: "p10", name: "Shoe Rack (Modular cabinet)", unit: "sq.ft", rate: 950 },
  { id: "p11", name: "CNC Partition Grill", unit: "sq.ft", rate: 1600 },
  { id: "p12", name: "Wall Panel Design (Louvers)", unit: "sq.ft", rate: 450 }
];

export const INITIAL_QUOTATIONS: Quotation[] = [];
