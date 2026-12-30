import React, { useState, useMemo } from 'react';
import { PriceMasterItem } from '../types';
import { formatINR } from '../utils';
import { Search, Plus, Edit2, Trash2, Tag, Percent, X, Ruler } from 'lucide-react';

interface PriceMasterProps {
  priceList: PriceMasterItem[];
  onAddPriceItem: (item: Omit<PriceMasterItem, 'id'>) => void;
  onUpdatePriceItem: (item: PriceMasterItem) => void;
  onDeletePriceItem: (id: string) => void;
}

export default function PriceMaster({
  priceList,
  onAddPriceItem,
  onUpdatePriceItem,
  onDeletePriceItem
}: PriceMasterProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PriceMasterItem | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('sq.ft');
  const [rate, setRate] = useState<number | ''>('');

  const filteredItems = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return priceList.filter(item => 
      item.name.toLowerCase().includes(query) ||
      item.unit.toLowerCase().includes(query)
    );
  }, [priceList, searchQuery]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setName('');
    setUnit('sq.ft');
    setRate('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: PriceMasterItem) => {
    setEditingItem(item);
    setName(item.name);
    setUnit(item.unit);
    setRate(item.rate);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || rate === '' || isNaN(Number(rate))) return;

    const rateNum = Number(rate);
    if (rateNum < 0) {
      alert('Rate cannot be negative.');
      return;
    }

    if (editingItem) {
      onUpdatePriceItem({
        id: editingItem.id,
        name,
        unit,
        rate: rateNum
      });
    } else {
      onAddPriceItem({
        name,
        unit,
        rate: rateNum
      });
    }
    setIsFormOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}" from the Price Master?`)) {
      onDeletePriceItem(id);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-charcoal-100 pb-6">
        <div>
          <h1 className="font-serif text-3xl text-charcoal-900 tracking-tight">Price Master</h1>
          <p className="text-charcoal-500 text-sm mt-1">
            Maintain standard unit rates for different types of carpentry, finishing, and ceiling works.
          </p>
        </div>
        <button
          id="btn-add-price-master"
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-charcoal-900 hover:bg-gold-600 text-white font-sans text-xs uppercase tracking-wider px-5 py-3 rounded-lg shadow-sm transition-all duration-200 cursor-pointer self-start sm:self-auto"
        >
          <Plus size={15} />
          Add Standard Work
        </button>
      </div>

      {/* Search and stats summary */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400" size={17} />
          <input
            type="text"
            placeholder="Search work descriptions or units..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-charcoal-200 focus:border-gold-500 rounded-lg pl-11 pr-4 py-2.5 text-sm outline-hidden font-sans transition-colors"
          />
        </div>
        <div className="text-xs text-charcoal-400 font-sans">
          Total items: {priceList.length}
        </div>
      </div>

      {/* Grid of Prices / List */}
      <div className="bg-white border border-charcoal-100 rounded-xl shadow-xs overflow-hidden">
        {filteredItems.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-charcoal-50/50 border-b border-charcoal-100 text-charcoal-400 text-xs font-sans uppercase tracking-wider">
                  <th className="py-3.5 px-6">Work Description</th>
                  <th className="py-3.5 px-6">Measurement Unit</th>
                  <th className="py-3.5 px-6">Standard Unit Rate</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr 
                    key={item.id}
                    className="border-b border-charcoal-100 hover:bg-charcoal-50/40 text-charcoal-800 text-sm font-sans transition-colors"
                  >
                    <td className="py-4 px-6 font-medium text-charcoal-900 flex items-center gap-2">
                      <div className="p-1.5 bg-gold-50 text-gold-600 rounded">
                        <Tag size={12} />
                      </div>
                      {item.name}
                    </td>
                    <td className="py-4 px-6 text-charcoal-500">
                      <span className="bg-charcoal-50 text-charcoal-600 text-[10px] uppercase font-mono px-2 py-1 rounded border border-charcoal-100 font-semibold inline-flex items-center gap-1">
                        <Ruler size={10} />
                        {item.unit}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-semibold text-charcoal-900 font-mono">
                      {formatINR(item.rate)} <span className="text-charcoal-400 text-xs font-normal">/ {item.unit}</span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex gap-2 justify-end no-print">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1.5 text-charcoal-400 hover:text-gold-600 hover:bg-charcoal-50 rounded-lg transition-colors"
                          title="Edit Unit Rate"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item.name)}
                          className="p-1.5 text-charcoal-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete from list"
                        >
                          <Trash2 size={13} />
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
            No items match your query. Add a new standard work description to get started.
          </div>
        )}
      </div>

      {/* Form Dialog Overlay */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-charcoal-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl border border-charcoal-100 max-w-md w-full overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-charcoal-100 bg-charcoal-50">
              <h2 className="font-serif text-lg text-charcoal-900 font-semibold">
                {editingItem ? 'Edit Standard Rate' : 'Add Standard Rate'}
              </h2>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="text-charcoal-400 hover:text-charcoal-700 p-1 rounded-full hover:bg-charcoal-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">Work / Item Description *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-2.5 text-sm outline-hidden font-sans transition-colors"
                  placeholder="E.g., Kitchen Box Work (Commercial Plywood)"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">Measurement Unit *</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-2.5 text-sm outline-hidden font-sans transition-colors bg-white"
                  >
                    <option value="sq.ft">sq.ft (Square Feet)</option>
                    <option value="Rft">Rft (Running Feet)</option>
                    <option value="Nos">Nos (Numbers)</option>
                    <option value="Lump sum">Lump sum</option>
                    <option value="Running Ft">Running Ft</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">Unit Rate (₹) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={rate}
                    onChange={(e) => setRate(e.target.value === '' ? '' : Number(e.target.value))}
                    className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-2.5 text-sm outline-hidden font-sans transition-colors font-mono"
                    placeholder="E.g., 1450"
                  />
                </div>
              </div>

              <div className="border-t border-charcoal-100 pt-4 mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 bg-charcoal-100 hover:bg-charcoal-200 text-charcoal-700 rounded-lg text-xs uppercase tracking-wider font-sans font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-charcoal-900 hover:bg-gold-600 text-white rounded-lg text-xs uppercase tracking-wider font-sans font-semibold transition-colors cursor-pointer"
                >
                  {editingItem ? 'Save Rates' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
