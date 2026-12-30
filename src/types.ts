export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  siteAddress: string;
  projectLocation: string;
  notes?: string;
  createdAt: string;
}

export interface PriceMasterItem {
  id: string;
  name: string;
  unit: string; // e.g., 'sq.ft', 'Running Ft', 'Rft', 'Nos', 'Lump sum'
  rate: number;
}

export type PricingType = 'Running Length' | 'Per Piece' | 'Per Set' | 'Per Sq.ft' | 'Custom';

export interface WorkItem {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  rate: number;
  total: number;
  length?: number;
  width?: number;
  runningLength?: number;
  pricingType?: PricingType;
}

export interface WorkCategory {
  id: string;
  name: string;
  items: WorkItem[];
  isModular?: boolean;
}

export interface CompanySettings {
  logoUrl?: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  gstNumber: string;
  website: string;
  authorizedSignatureUrl?: string;
  companySealUrl?: string;
  termsAndConditions: string;
  footerText: string;
}

export type DiscountType = 'percentage' | 'fixed';

export interface Quotation {
  id: string;
  quotationNumber: string;
  client: Client;
  date: string;
  siteAddress: string;
  remarks: string;
  categories: WorkCategory[];
  subtotal: number;
  transportation: number;
  labour: number;
  installation: number;
  gstPercentage: number;
  gstAmount: number;
  discountType: DiscountType;
  discountValue: number;
  discountAmount: number;
  grandTotal: number;
  advancePaid: number;
  balanceAmount: number;
  status: 'Draft' | 'Sent' | 'Approved' | 'Declined';
  isDraft?: boolean;
}

export interface DashboardStats {
  totalQuotations: number;
  totalClients: number;
  totalValue: number;
  approvedValue: number;
  draftValue: number;
  averageQuotationValue: number;
}
