import React, { useState, useMemo } from 'react';
import { Client, Quotation } from '../types';
import { Plus, Search, Edit2, Trash2, MapPin, Phone, Mail, FileText, UserPlus, X, Calendar } from 'lucide-react';
import { formatINR } from '../utils';

interface ClientManagerProps {
  clients: Client[];
  quotations: Quotation[];
  onAddClient: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  onUpdateClient: (client: Client) => void;
  onDeleteClient: (id: string) => void;
}

export default function ClientManager({ 
  clients, 
  quotations, 
  onAddClient, 
  onUpdateClient, 
  onDeleteClient 
}: ClientManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [siteAddress, setSiteAddress] = useState('');
  const [projectLocation, setProjectLocation] = useState('');
  const [notes, setNotes] = useState('');

  // Search and Filter clients
  const filteredClients = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return clients.filter(c => 
      c.name.toLowerCase().includes(query) ||
      c.phone.includes(query) ||
      c.email.toLowerCase().includes(query) ||
      c.projectLocation.toLowerCase().includes(query)
    );
  }, [clients, searchQuery]);

  // Open form for adding
  const handleOpenAdd = () => {
    setEditingClient(null);
    setName('');
    setPhone('');
    setEmail('');
    setSiteAddress('');
    setProjectLocation('');
    setNotes('');
    setIsFormOpen(true);
  };

  // Open form for editing
  const handleOpenEdit = (client: Client) => {
    setEditingClient(client);
    setName(client.name);
    setPhone(client.phone);
    setEmail(client.email);
    setSiteAddress(client.siteAddress);
    setProjectLocation(client.projectLocation);
    setNotes(client.notes || '');
    setIsFormOpen(true);
  };

  // Submit form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    if (editingClient) {
      onUpdateClient({
        ...editingClient,
        name,
        phone,
        email,
        siteAddress,
        projectLocation,
        notes,
      });
    } else {
      onAddClient({
        name,
        phone,
        email,
        siteAddress,
        projectLocation,
        notes,
      });
    }
    setIsFormOpen(false);
  };

  // Delete client with confirmation
  const handleDelete = (id: string, name: string) => {
    const activeQuotes = quotations.filter(q => q.client.id === id);
    let warning = `Are you sure you want to delete ${name}?`;
    if (activeQuotes.length > 0) {
      warning += `\n\nWarning: This client is linked to ${activeQuotes.length} quotation(s). Deleting them will affect the quotation records.`;
    }

    if (window.confirm(warning)) {
      onDeleteClient(id);
    }
  };

  // Get client's quote totals and counts
  const getClientQuoteInfo = (clientId: string) => {
    const clientQuotes = quotations.filter(q => q.client.id === clientId);
    const totalAmount = clientQuotes.reduce((sum, q) => sum + q.grandTotal, 0);
    return {
      count: clientQuotes.length,
      totalAmount,
    };
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-charcoal-100 pb-6">
        <div>
          <h1 className="font-serif text-3xl text-charcoal-900 tracking-tight">Client Directory</h1>
          <p className="text-charcoal-500 text-sm mt-1">
            Maintain client records, locations, and linked quotation values.
          </p>
        </div>
        <button
          id="btn-add-client-directory"
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-charcoal-900 hover:bg-gold-600 text-white font-sans text-xs uppercase tracking-wider px-5 py-3 rounded-lg shadow-sm transition-all duration-200 cursor-pointer self-start sm:self-auto"
        >
          <UserPlus size={15} />
          Add New Client
        </button>
      </div>

      {/* Search and List */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400" size={17} />
          <input
            type="text"
            placeholder="Search clients by name, phone, email, or site location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-charcoal-200 focus:border-gold-500 rounded-lg pl-11 pr-4 py-2.5 text-sm outline-hidden font-sans transition-colors"
          />
        </div>
        <div className="text-xs text-charcoal-400 font-sans self-end md:self-auto">
          Showing {filteredClients.length} of {clients.length} clients
        </div>
      </div>

      {/* Grid of Client Cards */}
      {filteredClients.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClients.map((client) => {
            const stats = getClientQuoteInfo(client.id);
            return (
              <div 
                key={client.id}
                className="bg-white border border-charcoal-100 hover:border-gold-500/50 rounded-xl p-6 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Client Info */}
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-serif text-lg text-charcoal-900 font-semibold">{client.name}</h3>
                      <p className="text-xs text-charcoal-400 mt-0.5 flex items-center gap-1 font-mono">
                        <MapPin size={11} className="text-gold-500" />
                        {client.projectLocation}
                      </p>
                    </div>
                    
                    <div className="flex gap-1.5 no-print">
                      <button
                        onClick={() => handleOpenEdit(client)}
                        className="p-1.5 text-charcoal-400 hover:text-gold-600 hover:bg-charcoal-50 rounded-lg transition-colors"
                        title="Edit Client"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(client.id, client.name)}
                        className="p-1.5 text-charcoal-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Client"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-charcoal-50 my-4" />

                  {/* Contact details */}
                  <div className="space-y-2 text-xs text-charcoal-600 font-sans">
                    <div className="flex items-center gap-2">
                      <Phone size={13} className="text-charcoal-400" />
                      <span>{client.phone}</span>
                    </div>
                    {client.email && (
                      <div className="flex items-center gap-2">
                        <Mail size={13} className="text-charcoal-400" />
                        <span className="truncate">{client.email}</span>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <MapPin size={13} className="text-charcoal-400 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2 text-charcoal-500 leading-relaxed">{client.siteAddress}</span>
                    </div>
                  </div>

                  {client.notes && (
                    <div className="mt-4 bg-charcoal-50/50 p-3 rounded-lg text-xs text-charcoal-500 italic font-sans leading-relaxed border-l-2 border-gold-500">
                      {client.notes}
                    </div>
                  )}
                </div>

                {/* Quotation Link Summary */}
                <div className="border-t border-charcoal-50 pt-4 mt-6 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1 text-charcoal-400">
                    <FileText size={13} />
                    <span>{stats.count} Quotation{stats.count !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase text-charcoal-400 tracking-wider block font-sans">Total Value</span>
                    <span className="font-semibold text-charcoal-900 font-mono text-sm">{formatINR(stats.totalAmount)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-charcoal-100 rounded-xl p-12 text-center text-charcoal-400 font-sans">
          No clients match your search filter. Create a client using the "Add New Client" button.
        </div>
      )}

      {/* Form Drawer Modal Overlay */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-charcoal-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl border border-charcoal-100 max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-charcoal-100 bg-charcoal-50">
              <h2 className="font-serif text-lg text-charcoal-900 font-semibold">
                {editingClient ? 'Edit Client Record' : 'Register New Client'}
              </h2>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="text-charcoal-400 hover:text-charcoal-700 p-1 rounded-full hover:bg-charcoal-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">Client Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-2 text-sm outline-hidden font-sans transition-colors"
                    placeholder="E.g., Aditya Vardhan"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">Contact Phone *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-2 text-sm outline-hidden font-sans transition-colors"
                    placeholder="E.g., 9876543210"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-2 text-sm outline-hidden font-sans transition-colors"
                    placeholder="E.g., client@example.com"
                  />
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">Project Location *</label>
                  <input
                    type="text"
                    required
                    value={projectLocation}
                    onChange={(e) => setProjectLocation(e.target.value)}
                    className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-2 text-sm outline-hidden font-sans transition-colors"
                    placeholder="E.g., Whitefield, Bengaluru"
                  />
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">Detailed Site Address</label>
                  <textarea
                    value={siteAddress}
                    onChange={(e) => setSiteAddress(e.target.value)}
                    rows={2}
                    className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-2 text-sm outline-hidden font-sans transition-colors resize-none"
                    placeholder="Detailed flat / villa number, building name, road details"
                  />
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">Notes / Requirements</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-2 text-sm outline-hidden font-sans transition-colors resize-none"
                    placeholder="Specific material, finish or hardware preferences"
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
                  {editingClient ? 'Save Changes' : 'Register Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
