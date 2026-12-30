import { useMemo } from 'react';
import { Quotation } from '../types';
import { formatINR } from '../utils';
import { 
  FileText, 
  TrendingUp, 
  Plus, 
  Settings, 
  DollarSign, 
  ArrowUpRight, 
  Calendar, 
  Clock
} from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  quotations: Quotation[];
  onNavigate: (tab: string) => void;
  onViewQuotation: (q: Quotation) => void;
}

export default function Dashboard({ quotations, onNavigate, onViewQuotation }: DashboardProps) {
  // Compute Stats
  const stats = useMemo(() => {
    const totalQuotations = quotations.length;
    const totalValue = quotations.reduce((sum, q) => sum + q.grandTotal, 0);
    const approvedValue = quotations.filter(q => q.status === 'Approved').reduce((sum, q) => sum + q.grandTotal, 0);
    const averageQuotationValue = totalQuotations > 0 ? totalValue / totalQuotations : 0;

    return {
      totalQuotations,
      totalValue,
      approvedValue,
      averageQuotationValue,
    };
  }, [quotations]);

  const recentQuotations = useMemo(() => {
    return [...quotations]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [quotations]);

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-charcoal-100 pb-6">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl text-charcoal-900 tracking-tight">SVS Interiors</h1>
          <p className="text-charcoal-500 text-sm mt-1">Professional Quotation Management Dashboard</p>
        </div>
        <div className="flex gap-3">
          <button
            id="btn-new-quote"
            onClick={() => onNavigate('new-quotation')}
            className="flex items-center gap-2 bg-charcoal-900 hover:bg-gold-600 text-white font-sans text-xs uppercase tracking-wider px-5 py-3 rounded-lg shadow-sm transition-all duration-200 group cursor-pointer"
          >
            <Plus size={15} className="group-hover:rotate-90 transition-transform duration-200" />
            New Estimate
          </button>
          <button
            id="btn-go-settings"
            onClick={() => onNavigate('settings')}
            className="flex items-center gap-2 border border-charcoal-200 hover:border-gold-500 text-charcoal-700 hover:text-gold-600 bg-white font-sans text-xs uppercase tracking-wider px-4 py-3 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            <Settings size={15} />
            Settings
          </button>
        </div>
      </div>

      {/* Main KPI Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border border-charcoal-100 p-6 rounded-xl shadow-xs relative overflow-hidden group hover:border-gold-500/50 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-charcoal-400 font-sans">Total Estimates</p>
              <h3 className="text-2xl font-serif text-charcoal-900 mt-2">{stats.totalQuotations}</h3>
            </div>
            <div className="p-3 rounded-lg bg-charcoal-50 text-charcoal-900 group-hover:bg-gold-50 group-hover:text-gold-600 transition-colors duration-200">
              <FileText size={20} />
            </div>
          </div>
          <p className="text-xs text-charcoal-400 mt-4 flex items-center gap-1">
            <Clock size={12} />
            Lifetime estimates prepared
          </p>
        </div>

        <div className="bg-white border border-charcoal-100 p-6 rounded-xl shadow-xs relative overflow-hidden group hover:border-gold-500/50 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-charcoal-400 font-sans">Total Estimate Value</p>
              <h3 className="text-2xl font-serif text-charcoal-900 mt-2">{formatINR(stats.totalValue)}</h3>
            </div>
            <div className="p-3 rounded-lg bg-charcoal-50 text-charcoal-900 group-hover:bg-gold-50 group-hover:text-gold-600 transition-colors duration-200">
              <TrendingUp size={20} />
            </div>
          </div>
          <p className="text-xs text-emerald-600 mt-4 flex items-center gap-1">
            Approved value: {formatINR(stats.approvedValue)}
          </p>
        </div>

        <div className="bg-white border border-charcoal-100 p-6 rounded-xl shadow-xs relative overflow-hidden group hover:border-gold-500/50 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-charcoal-400 font-sans">Avg. Estimate Value</p>
              <h3 className="text-2xl font-serif text-charcoal-900 mt-2">{formatINR(stats.averageQuotationValue)}</h3>
            </div>
            <div className="p-3 rounded-lg bg-charcoal-50 text-charcoal-900 group-hover:bg-gold-50 group-hover:text-gold-600 transition-colors duration-200">
              <DollarSign size={20} />
            </div>
          </div>
          <p className="text-xs text-charcoal-400 mt-4">
            Per transaction average
          </p>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Quick navigation Shortcuts (1 Column) */}
        <div className="bg-white border border-charcoal-100 p-6 rounded-xl shadow-xs flex flex-col h-full">
          <p className="text-xs font-semibold text-charcoal-700 uppercase tracking-wide mb-3">Quick Navigation</p>
          <div className="flex flex-col gap-2.5">
            <button
              onClick={() => onNavigate('quotations')}
              className="text-left px-3.5 py-2.5 bg-charcoal-50 hover:bg-gold-50 rounded-lg text-xs text-charcoal-700 hover:text-gold-700 font-semibold tracking-wide uppercase transition-colors cursor-pointer"
            >
              📁 Quotation List
            </button>
            <button
              onClick={() => onNavigate('price-master')}
              className="text-left px-3.5 py-2.5 bg-charcoal-50 hover:bg-gold-50 rounded-lg text-xs text-charcoal-700 hover:text-gold-700 font-semibold tracking-wide uppercase transition-colors cursor-pointer"
            >
              🏷️ Price Master
            </button>
            <button
              onClick={() => onNavigate('new-quotation')}
              className="text-left px-3.5 py-2.5 bg-charcoal-50 hover:bg-gold-50 rounded-lg text-xs text-charcoal-700 hover:text-gold-700 font-semibold tracking-wide uppercase transition-colors cursor-pointer"
            >
              ✍️ Create Estimate
            </button>
            <button
              onClick={() => onNavigate('settings')}
              className="text-left px-3.5 py-2.5 bg-charcoal-50 hover:bg-gold-50 rounded-lg text-xs text-charcoal-700 hover:text-gold-700 font-semibold tracking-wide uppercase transition-colors cursor-pointer"
            >
              ⚙️ Profile Settings
            </button>
          </div>
        </div>

        {/* Recent Estimates (3 Columns) */}
        <div className="bg-white border border-charcoal-100 rounded-xl shadow-xs overflow-hidden lg:col-span-3">
          <div className="flex items-center justify-between p-6 border-b border-charcoal-100">
            <div>
              <h3 className="font-serif text-lg text-charcoal-900">Recent Estimates</h3>
              <p className="text-xs text-charcoal-400 mt-1">The last 5 estimates generated</p>
            </div>
            <button
              onClick={() => onNavigate('quotations')}
              className="flex items-center gap-1 text-xs text-gold-600 hover:text-gold-700 font-medium font-sans uppercase tracking-wider cursor-pointer"
            >
              View All
              <ArrowUpRight size={14} />
            </button>
          </div>
          
          {recentQuotations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-charcoal-50/50 border-b border-charcoal-100 text-charcoal-400 text-xs font-sans uppercase tracking-wider">
                    <th className="py-3 px-6">Estimate No</th>
                    <th className="py-3 px-6">Client Name</th>
                    <th className="py-3 px-6">Date</th>
                    <th className="py-3 px-6">Project Area</th>
                    <th className="py-3 px-6">Grand Total</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentQuotations.map((q) => (
                    <tr 
                      key={q.id}
                      className="border-b border-charcoal-100 hover:bg-charcoal-50/40 text-charcoal-800 text-sm font-sans transition-colors cursor-pointer"
                      onClick={() => onViewQuotation(q)}
                    >
                      <td className="py-4 px-6 font-semibold text-charcoal-900">{q.quotationNumber}</td>
                      <td className="py-4 px-6 font-semibold text-charcoal-950">{q.client.name}</td>
                      <td className="py-4 px-6 text-charcoal-500 font-medium">
                        <div className="flex items-center gap-1">
                          <Calendar size={13} />
                          {q.date}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-charcoal-500 font-medium">{q.client.projectLocation}</td>
                      <td className="py-4 px-6 font-bold text-charcoal-900 font-mono">{formatINR(q.grandTotal)}</td>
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
                      <td className="py-4 px-6 text-right cursor-pointer" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => onViewQuotation(q)}
                          className="text-xs text-gold-600 hover:text-gold-700 font-medium tracking-wide uppercase cursor-pointer font-sans"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-charcoal-400 text-sm font-sans">
              No estimates available. Click "New Estimate" to create one.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
