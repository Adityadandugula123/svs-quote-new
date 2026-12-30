import React, { useState, useEffect } from 'react';
import { Client, PriceMasterItem, CompanySettings, Quotation } from './types';
import { 
  DEFAULT_COMPANY_SETTINGS, 
  INITIAL_CLIENTS, 
  INITIAL_PRICE_LIST, 
  INITIAL_QUOTATIONS 
} from './utils';
import Dashboard from './components/Dashboard';
import CompanySettingsForm from './components/CompanySettingsForm';
import PriceMaster from './components/PriceMaster';
import QuotationForm from './components/QuotationForm';
import QuotationHistory from './components/QuotationHistory';
import QuotationDetails from './components/QuotationDetails';
import { 
  Home, 
  FileText, 
  Users, 
  Tag, 
  Settings, 
  Plus, 
  Menu, 
  X, 
  Sparkles, 
  CloudRain, 
  DatabaseBackup, 
  FileUp, 
  FileDown 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Navigation View State
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Core Persisted State
  const [companySettings, setCompanySettings] = useState<CompanySettings>(DEFAULT_COMPANY_SETTINGS);
  const [clients, setClients] = useState<Client[]>([]);
  const [priceList, setPriceList] = useState<PriceMasterItem[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);

  // 1. Initial Load from LocalStorage
  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem('svs_company_settings');
      const storedClients = localStorage.getItem('svs_clients');
      const storedPriceList = localStorage.getItem('svs_price_list');
      const storedQuotations = localStorage.getItem('svs_quotations');

      if (storedSettings) setCompanySettings(JSON.parse(storedSettings));
      else setCompanySettings(DEFAULT_COMPANY_SETTINGS);

      if (storedClients) {
        const parsed = JSON.parse(storedClients);
        const filtered = parsed.filter((c: any) => c.id !== 'c1' && c.id !== 'c2' && c.id !== 'c3');
        setClients(filtered);
        localStorage.setItem('svs_clients', JSON.stringify(filtered));
      } else {
        setClients([]);
      }

      if (storedPriceList) setPriceList(JSON.parse(storedPriceList));
      else setPriceList(INITIAL_PRICE_LIST);

      if (storedQuotations) {
        const parsed = JSON.parse(storedQuotations);
        const filtered = parsed.filter((q: any) => q.id !== 'q1' && q.id !== 'q2');
        setQuotations(filtered);
        localStorage.setItem('svs_quotations', JSON.stringify(filtered));
      } else {
        setQuotations([]);
      }
    } catch (err) {
      console.error("Error loading localStorage databases: ", err);
      // Fallback to seeds
      setCompanySettings(DEFAULT_COMPANY_SETTINGS);
      setClients(INITIAL_CLIENTS);
      setPriceList(INITIAL_PRICE_LIST);
      setQuotations(INITIAL_QUOTATIONS);
    }
  }, []);

  // 2. Persist state changes helper
  const saveStateToLocalStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // State mutation actions
  const handleSaveCompanySettings = (updated: CompanySettings) => {
    setCompanySettings(updated);
    saveStateToLocalStorage('svs_company_settings', updated);
  };

  const handleAddClient = (clientPayload: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient: Client = {
      ...clientPayload,
      id: `c_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updated = [newClient, ...clients];
    setClients(updated);
    saveStateToLocalStorage('svs_clients', updated);
    return newClient;
  };

  const handleUpdateClient = (updatedClient: Client) => {
    const updated = clients.map(c => c.id === updatedClient.id ? updatedClient : c);
    setClients(updated);
    saveStateToLocalStorage('svs_clients', updated);

    // Update client reference inside history quotations as well
    const updatedQuotes = quotations.map(q => q.client.id === updatedClient.id ? { ...q, client: updatedClient } : q);
    setQuotations(updatedQuotes);
    saveStateToLocalStorage('svs_quotations', updatedQuotes);
  };

  const handleDeleteClient = (id: string) => {
    const updated = clients.filter(c => c.id !== id);
    setClients(updated);
    saveStateToLocalStorage('svs_clients', updated);
  };

  const handleAddPriceItem = (itemPayload: Omit<PriceMasterItem, 'id'>) => {
    const newItem: PriceMasterItem = {
      ...itemPayload,
      id: `p_${Date.now()}`
    };
    const updated = [newItem, ...priceList];
    setPriceList(updated);
    saveStateToLocalStorage('svs_price_list', updated);
  };

  const handleUpdatePriceItem = (updatedItem: PriceMasterItem) => {
    const updated = priceList.map(item => item.id === updatedItem.id ? updatedItem : item);
    setPriceList(updated);
    saveStateToLocalStorage('svs_price_list', updated);
  };

  const handleDeletePriceItem = (id: string) => {
    const updated = priceList.filter(item => item.id !== id);
    setPriceList(updated);
    saveStateToLocalStorage('svs_price_list', updated);
  };

  // Save Quotation (handles both edit and new)
  const handleSaveQuotation = (
    quotation: Quotation, 
    newClientPayload?: Omit<Client, 'id' | 'createdAt'> | null
  ) => {
    let finalClient = quotation.client;

    // Save client on the fly if requested
    if (newClientPayload) {
      const savedClient = handleAddClient(newClientPayload);
      finalClient = savedClient;
      quotation.client = savedClient;
    }

    const exists = quotations.some(q => q.id === quotation.id);
    let updatedQuotes: Quotation[];

    if (exists) {
      updatedQuotes = quotations.map(q => q.id === quotation.id ? quotation : q);
    } else {
      updatedQuotes = [quotation, ...quotations];
    }

    setQuotations(updatedQuotes);
    saveStateToLocalStorage('svs_quotations', updatedQuotes);

    // Navigate to see details
    setSelectedQuotation(quotation);
    setActiveTab('view-quotation');
  };

  const handleDeleteQuotation = (id: string) => {
    const updated = quotations.filter(q => q.id !== id);
    setQuotations(updated);
    saveStateToLocalStorage('svs_quotations', updated);
    if (selectedQuotation?.id === id) {
      setSelectedQuotation(null);
      setActiveTab('quotations');
    }
  };

  const handleDuplicateQuotation = (target: Quotation) => {
    // Generate new quotation number
    const currentYear = new Date().getFullYear();
    const prefix = `SVS-${currentYear}-`;
    const matchQuotes = quotations.filter((q) => q.quotationNumber.startsWith(prefix));
    const numbers = matchQuotes.map((q) => {
      const parts = q.quotationNumber.split('-');
      const numStr = parts[parts.length - 1];
      const num = parseInt(numStr, 10);
      return isNaN(num) ? 0 : num;
    });
    const maxNum = Math.max(...numbers, 0);
    const paddedNum = String(maxNum + 1).padStart(3, '0');
    const newQuoteNum = `${prefix}${paddedNum}`;

    const duplicated: Quotation = {
      ...target,
      id: `q_${Date.now()}`,
      quotationNumber: newQuoteNum,
      date: new Date().toISOString().split('T')[0],
      status: 'Draft',
      advancePaid: 0,
      balanceAmount: target.grandTotal
    };

    const updated = [duplicated, ...quotations];
    setQuotations(updated);
    saveStateToLocalStorage('svs_quotations', updated);
    
    // Auto view duplicated quotation
    setSelectedQuotation(duplicated);
    setActiveTab('view-quotation');
  };

  const handleEditTrigger = (q: Quotation) => {
    setEditingQuotation(q);
    setActiveTab('edit-quotation');
  };

  // Database Backup / Export to JSON
  const handleExportBackup = () => {
    const backupData = {
      companySettings,
      clients,
      priceList,
      quotations
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `SVS_QuotationSystem_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Database Restore / Import from JSON
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported.companySettings && imported.clients && imported.priceList && imported.quotations) {
          if (window.confirm("This will overwrite your entire existing data with the backup file. Proceed?")) {
            setCompanySettings(imported.companySettings);
            setClients(imported.clients);
            setPriceList(imported.priceList);
            setQuotations(imported.quotations);

            saveStateToLocalStorage('svs_company_settings', imported.companySettings);
            saveStateToLocalStorage('svs_clients', imported.clients);
            saveStateToLocalStorage('svs_price_list', imported.priceList);
            saveStateToLocalStorage('svs_quotations', imported.quotations);

            alert("Backup restored successfully!");
            setActiveTab('dashboard');
          }
        } else {
          alert("Invalid backup file format. Must be an official SVS backup JSON.");
        }
      } catch (err) {
        alert("Failed to parse JSON file.");
      }
    };
    reader.readAsText(file);
  };

  // Navigation Items
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'new-quotation', label: 'New Estimate', icon: Plus },
    { id: 'quotations', label: 'Quotations', icon: FileText },
    { id: 'price-master', label: 'Price Master', icon: Tag },
    { id: 'settings', label: 'Profile Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-charcoal-50 flex flex-col md:flex-row text-charcoal-800">
      
      {/* 1. Desktop Sidebar Navigation */}
      <aside className="hidden md:flex flex-col w-64 bg-charcoal-900 text-white shrink-0 shadow-xl border-r border-charcoal-800 relative z-10 no-print">
        {/* Luxury Logo Header */}
        <div className="p-6 border-b border-charcoal-800 flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-gold-500 font-serif text-3xl font-black tracking-tight leading-none">SVS</span>
            <span className="text-[10px] uppercase text-charcoal-400 tracking-widest font-sans font-bold mt-1.5">Interiors</span>
          </div>
          <span className="text-[9px] uppercase text-gold-500/80 tracking-widest font-medium font-sans mt-1">
            Quotation Suite
          </span>
        </div>

        {/* Sidebar Tabs */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id || 
              (item.id === 'quotations' && activeTab === 'view-quotation') ||
              (item.id === 'new-quotation' && activeTab === 'edit-quotation');
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'new-quotation') {
                    setEditingQuotation(null);
                  }
                  setActiveTab(item.id);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-xs uppercase tracking-wider font-semibold font-sans transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-gold-500 text-charcoal-900 shadow-sm font-bold' 
                    : 'text-charcoal-300 hover:text-white hover:bg-charcoal-800'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Backup/Restore footer actions inside Sidebar */}
        <div className="p-4 border-t border-charcoal-800 space-y-2">
          <p className="text-[9px] text-charcoal-400 uppercase tracking-widest font-semibold font-sans text-center">
            Database Backup
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleExportBackup}
              className="flex items-center justify-center gap-1 bg-charcoal-800 hover:bg-gold-500/20 text-charcoal-300 hover:text-gold-500 text-[10px] font-sans py-1.5 rounded transition-colors"
              title="Download backup file"
            >
              <FileDown size={11} />
              Export
            </button>
            
            <label className="flex items-center justify-center gap-1 bg-charcoal-800 hover:bg-gold-500/20 text-charcoal-300 hover:text-gold-500 text-[10px] font-sans py-1.5 rounded transition-colors cursor-pointer text-center">
              <FileUp size={11} />
              Import
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </aside>

      {/* 2. Mobile Navigation Topbar */}
      <header className="md:hidden bg-charcoal-900 text-white p-4 flex items-center justify-between shadow-md relative z-20 no-print">
        <div className="flex items-center gap-2">
          <span className="text-gold-500 font-serif text-2xl font-black">SVS</span>
          <span className="text-[10px] uppercase text-charcoal-300 tracking-wider">Interiors</span>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1.5 text-charcoal-300 hover:text-white hover:bg-charcoal-800 rounded-lg transition-colors"
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Mobile Menu Drawer Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-charcoal-900 text-white border-b border-charcoal-800 p-4 absolute top-14 left-0 right-0 z-10 shadow-xl space-y-1 no-print"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    if (item.id === 'new-quotation') {
                      setEditingQuotation(null);
                    }
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold font-sans transition-colors ${
                    isActive 
                      ? 'bg-gold-500 text-charcoal-900 font-bold' 
                      : 'text-charcoal-300 hover:bg-charcoal-800'
                  }`}
                >
                  <Icon size={14} />
                  {item.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Main Body Content Area */}
      <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === 'dashboard' && (
              <Dashboard
                quotations={quotations}
                onNavigate={(tab) => setActiveTab(tab)}
                onViewQuotation={(q) => {
                  setSelectedQuotation(q);
                  setActiveTab('view-quotation');
                }}
              />
            )}

            {activeTab === 'new-quotation' && (
              <QuotationForm
                clients={clients}
                priceList={priceList}
                history={quotations}
                onSave={handleSaveQuotation}
                onCancel={() => setActiveTab('dashboard')}
              />
            )}

            {activeTab === 'edit-quotation' && (
              <QuotationForm
                initialQuotation={editingQuotation}
                clients={clients}
                priceList={priceList}
                history={quotations}
                onSave={handleSaveQuotation}
                onCancel={() => setActiveTab('quotations')}
              />
            )}

            {activeTab === 'quotations' && (
              <QuotationHistory
                quotations={quotations}
                companySettings={companySettings}
                onView={(q) => {
                  setSelectedQuotation(q);
                  setActiveTab('view-quotation');
                }}
                onEdit={handleEditTrigger}
                onDuplicate={handleDuplicateQuotation}
                onDelete={handleDeleteQuotation}
                onNavigate={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === 'price-master' && (
              <PriceMaster
                priceList={priceList}
                onAddPriceItem={handleAddPriceItem}
                onUpdatePriceItem={handleUpdatePriceItem}
                onDeletePriceItem={handleDeletePriceItem}
              />
            )}

            {activeTab === 'settings' && (
              <CompanySettingsForm
                settings={companySettings}
                onSave={handleSaveCompanySettings}
              />
            )}

            {activeTab === 'view-quotation' && selectedQuotation && (
              <QuotationDetails
                quotation={selectedQuotation}
                companySettings={companySettings}
                onBack={() => setActiveTab('quotations')}
                onEdit={handleEditTrigger}
                onDuplicate={handleDuplicateQuotation}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
