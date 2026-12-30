import React, { useState, useMemo } from 'react';
import { Quotation, CompanySettings } from '../types';
import { formatINR } from '../utils';
import { generateQuotationPDF } from '../utils/pdf';
import { 
  Search, 
  Calendar, 
  ArrowUpDown, 
  Eye, 
  Edit2, 
  Copy, 
  Trash2, 
  Download, 
  Printer, 
  Plus, 
  ChevronDown,
  Filter,
  CheckCircle2,
  Clock,
  XCircle
} from 'lucide-react';

interface QuotationHistoryProps {
  quotations: Quotation[];
  companySettings: CompanySettings;
  onView: (q: Quotation) => void;
  onEdit: (q: Quotation) => void;
  onDuplicate: (q: Quotation) => void;
  onDelete: (id: string) => void;
  onNavigate: (tab: string) => void;
}

type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest';
type StatusFilter = 'all' | 'Draft' | 'Sent' | 'Approved' | 'Declined';

export default function QuotationHistory({
  quotations,
  companySettings,
  onView,
  onEdit,
  onDuplicate,
  onDelete,
  onNavigate,
}: QuotationHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Search & Filter & Sort implementation
  const processedQuotations = useMemo(() => {
    let result = [...quotations];

    // 1. Search Query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(q => 
        q.quotationNumber.toLowerCase().includes(query) ||
        q.client.name.toLowerCase().includes(query) ||
        q.client.phone.includes(query) ||
        q.client.projectLocation.toLowerCase().includes(query) ||
        q.date.includes(query) ||
        q.grandTotal.toString().includes(query)
      );
    }

    // 2. Status Filter
    if (statusFilter !== 'all') {
      result = result.filter(q => q.status === statusFilter);
    }

    // 3. Sorting
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      if (sortBy === 'oldest') {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      if (sortBy === 'highest') {
        return b.grandTotal - a.grandTotal;
      }
      if (sortBy === 'lowest') {
        return a.grandTotal - b.grandTotal;
      }
      return 0;
    });

    return result;
  }, [quotations, searchQuery, sortBy, statusFilter]);

  const handleDeleteClick = (id: string, quoteNum: string) => {
    if (window.confirm(`Are you sure you want to permanently delete Quotation ${quoteNum}? This action cannot be undone.`)) {
      onDelete(id);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-charcoal-100 pb-6">
        <div>
          <h1 className="font-serif text-3xl text-charcoal-900 tracking-tight">Quotation Records</h1>
          <p className="text-charcoal-500 text-sm mt-1">
            Search, filter, edit, duplicate, or export prepared client estimations.
          </p>
        </div>
        <button
          id="btn-new-quote-history"
          onClick={() => onNavigate('new-quotation')}
          className="flex items-center gap-2 bg-charcoal-900 hover:bg-gold-600 text-white font-sans text-xs uppercase tracking-wider px-5 py-3 rounded-lg shadow-sm transition-all duration-200 cursor-pointer self-start sm:self-auto"
        >
          <Plus size={15} />
          New Quotation
        </button>
      </div>

      {/* Search, Filter, Sort Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400" size={17} />
          <input
            type="text"
            placeholder="Search by quote #, client name, phone, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-charcoal-200 focus:border-gold-500 rounded-lg pl-11 pr-4 py-2.5 text-sm outline-hidden font-sans transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 border border-charcoal-200 rounded-lg px-3 py-2 bg-white text-xs text-charcoal-600 font-sans w-full sm:w-auto">
            <Filter size={13} className="text-charcoal-400" />
            <span className="hidden sm:inline">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="outline-hidden font-medium bg-transparent cursor-pointer text-charcoal-800"
            >
              <option value="all">All Statuses</option>
              <option value="Approved">Approved</option>
              <option value="Sent">Sent / Pending</option>
              <option value="Draft">Draft</option>
              <option value="Declined">Declined</option>
            </select>
          </div>

          {/* Sort Selection */}
          <div className="flex items-center gap-1.5 border border-charcoal-200 rounded-lg px-3 py-2 bg-white text-xs text-charcoal-600 font-sans w-full sm:w-auto">
            <ArrowUpDown size={13} className="text-charcoal-400" />
            <span className="hidden sm:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="outline-hidden font-medium bg-transparent cursor-pointer text-charcoal-800"
            >
              <option value="newest">Newest Date</option>
              <option value="oldest">Oldest Date</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid table */}
      <div className="bg-white border border-charcoal-100 rounded-xl shadow-xs overflow-hidden">
        {processedQuotations.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-charcoal-50/50 border-b border-charcoal-100 text-charcoal-400 text-xs font-sans uppercase tracking-wider">
                  <th className="py-3.5 px-6">Quote Number</th>
                  <th className="py-3.5 px-6">Client Info</th>
                  <th className="py-3.5 px-6">Date</th>
                  <th className="py-3.5 px-6">Site Location</th>
                  <th className="py-3.5 px-6">Grand Total</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {processedQuotations.map((q) => (
                  <tr 
                    key={q.id}
                    className="border-b border-charcoal-100 hover:bg-charcoal-50/40 text-charcoal-800 text-sm font-sans transition-colors cursor-pointer"
                    onClick={() => onView(q)}
                  >
                    <td className="py-4 px-6 font-semibold text-charcoal-900">{q.quotationNumber}</td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-charcoal-900">{q.client.name}</div>
                      <div className="text-xs text-charcoal-400 font-mono mt-0.5">{q.client.phone}</div>
                    </td>
                    <td className="py-4 px-6 text-charcoal-500 font-medium">
                      <div className="flex items-center gap-1">
                        <Calendar size={13} className="text-charcoal-400" />
                        {q.date}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-charcoal-500 max-w-[180px] truncate" title={q.client.siteAddress}>
                      {q.client.projectLocation}
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-charcoal-900 font-mono">{formatINR(q.grandTotal)}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        q.status === 'Approved' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                        q.status === 'Sent' ? 'bg-amber-50 border-amber-200 text-amber-700' :
                        q.status === 'Declined' ? 'bg-red-50 border-red-200 text-red-700' :
                        'bg-charcoal-50 border-charcoal-200 text-charcoal-600'
                      }`}>
                        {q.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-2 justify-end no-print">
                        <button
                          onClick={() => onView(q)}
                          className="p-1.5 text-charcoal-400 hover:text-gold-600 hover:bg-charcoal-50 rounded-lg transition-colors"
                          title="View Details &amp; PDF"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => generateQuotationPDF(q, companySettings, { autoPrint: false })}
                          className="p-1.5 text-charcoal-400 hover:text-gold-600 hover:bg-charcoal-50 rounded-lg transition-colors"
                          title="Download PDF"
                        >
                          <Download size={14} />
                        </button>
                        <button
                          onClick={() => generateQuotationPDF(q, companySettings, { autoPrint: true })}
                          className="p-1.5 text-charcoal-400 hover:text-gold-600 hover:bg-charcoal-50 rounded-lg transition-colors"
                          title="Direct Print"
                        >
                          <Printer size={14} />
                        </button>
                        <button
                          onClick={() => onEdit(q)}
                          className="p-1.5 text-charcoal-400 hover:text-gold-600 hover:bg-charcoal-50 rounded-lg transition-colors"
                          title="Edit Quotation"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => onDuplicate(q)}
                          className="p-1.5 text-charcoal-400 hover:text-gold-600 hover:bg-charcoal-50 rounded-lg transition-colors"
                          title="One-Click Duplicate"
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(q.id, q.quotationNumber)}
                          className="p-1.5 text-charcoal-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Quotation"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-charcoal-400 font-sans">
            No quotations found matching your search and filter criteria.
          </div>
        )}
      </div>
    </div>
  );
}
