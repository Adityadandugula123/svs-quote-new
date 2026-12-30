import React, { useState, useEffect, useMemo } from 'react';
import { Client, PriceMasterItem, CompanySettings, WorkCategory, WorkItem, Quotation, DiscountType, PricingType } from '../types';
import { calculateQuotationTotals, formatINR, generateNextQuotationNumber } from '../utils';
import { 
  Plus, 
  Trash2, 
  Save, 
  ArrowLeft, 
  User, 
  MapPin, 
  Calendar, 
  PlusCircle, 
  Search, 
  Percent, 
  DollarSign, 
  Info,
  Layers,
  Sparkles,
  ClipboardList,
  Undo,
  Redo
} from 'lucide-react';
import { motion } from 'motion/react';

interface QuotationFormProps {
  initialQuotation?: Quotation | null;
  clients: Client[];
  priceList: PriceMasterItem[];
  history: Quotation[];
  onSave: (quotation: Quotation, isNewClient?: Omit<Client, 'id' | 'createdAt'> | null) => void;
  onCancel: () => void;
}

export default function QuotationForm({
  initialQuotation,
  clients,
  priceList,
  history,
  onSave,
  onCancel,
}: QuotationFormProps) {
  const isEditMode = !!initialQuotation;

  // Selected Client State
  const [selectedClientId, setSelectedClientId] = useState<string>(
    initialQuotation?.client?.id || ''
  );
  
  // New Client on-the-fly State
  const [isCreatingNewClient, setIsCreatingNewClient] = useState(
    initialQuotation ? !clients.some(c => c.id === initialQuotation.client?.id) : true
  );
  const [newClientName, setNewClientName] = useState(initialQuotation?.client?.name || '');
  const [newClientPhone, setNewClientPhone] = useState(initialQuotation?.client?.phone || '');
  const [newClientEmail, setNewClientEmail] = useState(initialQuotation?.client?.email || '');
  const [newClientLocation, setNewClientLocation] = useState(initialQuotation?.client?.projectLocation || '');
  const [newClientAddress, setNewClientAddress] = useState(initialQuotation?.client?.siteAddress || '');

  // Core Quote Details
  const [quotationNumber, setQuotationNumber] = useState('');
  const [date, setDate] = useState(
    initialQuotation?.date || new Date().toISOString().split('T')[0]
  );
  const [siteAddress, setSiteAddress] = useState(initialQuotation?.siteAddress || '');
  const [remarks, setRemarks] = useState(initialQuotation?.remarks || '');

  // Work Categories & Items
  const [categories, setCategories] = useState<WorkCategory[]>(
    initialQuotation?.categories || [
      {
        id: 'cat_default_1',
        name: 'Kitchen Work',
        items: [
          { id: 'item_default_1', name: '', unit: 'sq.ft', quantity: 1, rate: 0, total: 0 }
        ]
      }
    ]
  );

  // Extra Charges, Taxes & Discounts
  const [transportation, setTransportation] = useState<number>(initialQuotation?.transportation || 0);
  const [labour, setLabour] = useState<number>(initialQuotation?.labour || 0);
  const [installation, setInstallation] = useState<number>(initialQuotation?.installation || 0);
  
  const [gstPercentage, setGstPercentage] = useState<number>(initialQuotation?.gstPercentage || 18);
  const [discountType, setDiscountType] = useState<DiscountType>(initialQuotation?.discountType || 'percentage');
  const [discountValue, setDiscountValue] = useState<number>(initialQuotation?.discountValue || 0);
  
  const [advancePaid, setAdvancePaid] = useState<number>(initialQuotation?.advancePaid || 0);
  const [status, setStatus] = useState<Quotation['status']>(initialQuotation?.status || 'Draft');
  const [isDraft, setIsDraft] = useState<boolean>(initialQuotation?.isDraft ?? (initialQuotation?.status === 'Draft' || !initialQuotation));

  // --- UNDO / REDO STATE ENGINE ---
  interface FormStateSnapshot {
    selectedClientId: string;
    isCreatingNewClient: boolean;
    newClientName: string;
    newClientPhone: string;
    newClientEmail: string;
    newClientLocation: string;
    newClientAddress: string;
    date: string;
    siteAddress: string;
    remarks: string;
    categories: WorkCategory[];
    transportation: number;
    labour: number;
    installation: number;
    gstPercentage: number;
    discountType: DiscountType;
    discountValue: number;
    advancePaid: number;
    status: Quotation['status'];
    isDraft: boolean;
  }

  const latestSnapshot = useMemo<FormStateSnapshot>(() => ({
    selectedClientId,
    isCreatingNewClient,
    newClientName,
    newClientPhone,
    newClientEmail,
    newClientLocation,
    newClientAddress,
    date,
    siteAddress,
    remarks,
    categories,
    transportation,
    labour,
    installation,
    gstPercentage,
    discountType,
    discountValue,
    advancePaid,
    status,
    isDraft
  }), [
    selectedClientId,
    isCreatingNewClient,
    newClientName,
    newClientPhone,
    newClientEmail,
    newClientLocation,
    newClientAddress,
    date,
    siteAddress,
    remarks,
    categories,
    transportation,
    labour,
    installation,
    gstPercentage,
    discountType,
    discountValue,
    advancePaid,
    status,
    isDraft
  ]);

  const [historyStack, setHistoryStack] = useState<FormStateSnapshot[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const skipHistoryPushRef = React.useRef(false);

  // Initialize history stack
  useEffect(() => {
    if (historyStack.length === 0) {
      const initialSnap = JSON.parse(JSON.stringify(latestSnapshot));
      setHistoryStack([initialSnap]);
      setCurrentIndex(0);
    }
  }, []);

  // Debounced effect to push changes to history stack
  useEffect(() => {
    if (historyStack.length === 0) return;
    
    if (skipHistoryPushRef.current) {
      skipHistoryPushRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      const currentSnap = historyStack[currentIndex];
      if (!currentSnap) return;

      const snapStr = JSON.stringify(latestSnapshot);
      const currStr = JSON.stringify(currentSnap);

      if (snapStr !== currStr) {
        const truncatedStack = historyStack.slice(0, currentIndex + 1);
        const nextStack = [...truncatedStack, JSON.parse(snapStr)];
        setHistoryStack(nextStack);
        setCurrentIndex(nextStack.length - 1);
      }
    }, 450); // Debounce time to group typing events

    return () => clearTimeout(timer);
  }, [latestSnapshot, historyStack, currentIndex]);

  // Undo Function
  const handleUndo = () => {
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      const prevSnap = historyStack[prevIndex];
      if (prevSnap) {
        skipHistoryPushRef.current = true;
        setCurrentIndex(prevIndex);

        // Restore State Variables
        setSelectedClientId(prevSnap.selectedClientId);
        setIsCreatingNewClient(prevSnap.isCreatingNewClient);
        setNewClientName(prevSnap.newClientName);
        setNewClientPhone(prevSnap.newClientPhone);
        setNewClientEmail(prevSnap.newClientEmail);
        setNewClientLocation(prevSnap.newClientLocation);
        setNewClientAddress(prevSnap.newClientAddress);
        setDate(prevSnap.date);
        setSiteAddress(prevSnap.siteAddress);
        setRemarks(prevSnap.remarks);
        setCategories(JSON.parse(JSON.stringify(prevSnap.categories)));
        setTransportation(prevSnap.transportation);
        setLabour(prevSnap.labour);
        setInstallation(prevSnap.installation);
        setGstPercentage(prevSnap.gstPercentage);
        setDiscountType(prevSnap.discountType);
        setDiscountValue(prevSnap.discountValue);
        setAdvancePaid(prevSnap.advancePaid);
        setStatus(prevSnap.status);
        setIsDraft(prevSnap.isDraft);
      }
    }
  };

  // Redo Function
  const handleRedo = () => {
    if (currentIndex < historyStack.length - 1) {
      const nextIndex = currentIndex + 1;
      const nextSnap = historyStack[nextIndex];
      if (nextSnap) {
        skipHistoryPushRef.current = true;
        setCurrentIndex(nextIndex);

        // Restore State Variables
        setSelectedClientId(nextSnap.selectedClientId);
        setIsCreatingNewClient(nextSnap.isCreatingNewClient);
        setNewClientName(nextSnap.newClientName);
        setNewClientPhone(nextSnap.newClientPhone);
        setNewClientEmail(nextSnap.newClientEmail);
        setNewClientLocation(nextSnap.newClientLocation);
        setNewClientAddress(nextSnap.newClientAddress);
        setDate(nextSnap.date);
        setSiteAddress(nextSnap.siteAddress);
        setRemarks(nextSnap.remarks);
        setCategories(JSON.parse(JSON.stringify(nextSnap.categories)));
        setTransportation(nextSnap.transportation);
        setLabour(nextSnap.labour);
        setInstallation(nextSnap.installation);
        setGstPercentage(nextSnap.gstPercentage);
        setDiscountType(nextSnap.discountType);
        setDiscountValue(nextSnap.discountValue);
        setAdvancePaid(nextSnap.advancePaid);
        setStatus(nextSnap.status);
        setIsDraft(nextSnap.isDraft);
      }
    }
  };

  // Keyboard Shortcuts (Ctrl+Z, Ctrl+Y, Command key equivalents)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modifier = isMac ? e.metaKey : e.ctrlKey;

      if (modifier && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if (modifier && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, historyStack]);

  // Generate or set Quotation Number
  useEffect(() => {
    if (isEditMode && initialQuotation) {
      setQuotationNumber(initialQuotation.quotationNumber);
    } else {
      setQuotationNumber(generateNextQuotationNumber(history));
    }
  }, [isEditMode, initialQuotation, history]);

  // Set default site address when client is selected
  useEffect(() => {
    if (selectedClientId && !isEditMode) {
      const client = clients.find((c) => c.id === selectedClientId);
      if (client) {
        setSiteAddress(client.siteAddress);
      }
    }
  }, [selectedClientId, clients, isEditMode]);

  // Automatically save client on completion if custom client details are added
  const activeClient = useMemo<Client | null>(() => {
    if (isCreatingNewClient) {
      return {
        id: 'temp_new_client',
        name: newClientName,
        phone: newClientPhone,
        email: newClientEmail,
        projectLocation: newClientLocation,
        siteAddress: newClientAddress,
        createdAt: new Date().toISOString(),
      };
    }
    return clients.find((c) => c.id === selectedClientId) || null;
  }, [isCreatingNewClient, selectedClientId, clients, newClientName, newClientPhone, newClientEmail, newClientLocation, newClientAddress]);

  // Math engine outputs in real time
  const totals = useMemo(() => {
    return calculateQuotationTotals({
      categories,
      transportation,
      labour,
      installation,
      gstPercentage,
      discountType,
      discountValue,
      advancePaid,
    });
  }, [categories, transportation, labour, installation, gstPercentage, discountType, discountValue, advancePaid]);

  // Handle adding new custom category
  const handleAddCategory = () => {
    const catName = prompt('Enter Work Category Name (e.g. Master Bedroom, TV Unit, Pooja Room):');
    if (!catName) return;

    const lowerName = catName.toLowerCase();
    const isModular = lowerName.includes('wardrobe') || lowerName.includes('modular');

    const newCat: WorkCategory = {
      id: `cat_${Date.now()}`,
      name: catName,
      isModular,
      items: [{
        id: `item_${Date.now()}`,
        name: '',
        unit: isModular ? 'Running Ft' : 'sq.ft',
        quantity: 1,
        rate: 0,
        total: 0,
        length: isModular ? 0 : undefined,
        width: isModular ? 0 : undefined,
        runningLength: isModular ? 0 : undefined,
      }],
    };
    setCategories((prev) => [...prev, newCat]);
  };

  const handleRemoveCategory = (catId: string) => {
    if (categories.length <= 1) {
      alert('Your quotation must contain at least one work category.');
      return;
    }
    if (window.confirm('Are you sure you want to delete this entire category and all its item rows?')) {
      setCategories((prev) => prev.filter((cat) => cat.id !== catId));
    }
  };

  // Handle category name change
  const handleRenameCategory = (catId: string, newName: string) => {
    setCategories((prev) =>
      prev.map((cat) => {
        if (cat.id === catId) {
          const lowerName = newName.toLowerCase();
          const shouldBeModular = lowerName.includes('wardrobe') || lowerName.includes('modular');
          const wasModular = cat.isModular;
          const isModular = wasModular !== undefined ? wasModular : shouldBeModular;

          return {
            ...cat,
            name: newName,
            isModular,
            items: cat.items.map((item) => {
              if (isModular && !wasModular) {
                const l = item.length ?? 0;
                const w = item.width ?? 0;
                const r = item.rate || 0;
                const q = item.quantity || 1;
                const rl = Math.round(l * w * 100) / 100;
                const tot = rl > 0 ? Math.round(rl * r * q * 100) / 100 : item.total;
                return {
                  ...item,
                  length: l,
                  width: w,
                  runningLength: rl,
                  quantity: q,
                  total: tot,
                };
              }
              return item;
            }),
          };
        }
        return cat;
      })
    );
  };

  // Add work item row to category
  const handleAddItemRow = (catId: string) => {
    setCategories((prev) =>
      prev.map((cat) => {
        if (cat.id === catId) {
          const newItem: WorkItem = {
            id: `item_${Date.now()}`,
            name: '',
            unit: cat.isModular ? 'Running Ft' : 'sq.ft',
            quantity: 1,
            rate: 0,
            total: 0,
            length: cat.isModular ? 0 : undefined,
            width: cat.isModular ? 0 : undefined,
            runningLength: cat.isModular ? 0 : undefined,
          };
          return {
            ...cat,
            items: [...cat.items, newItem],
          };
        }
        return cat;
      })
    );
  };

  const handleRemoveItemRow = (catId: string, itemId: string) => {
    setCategories((prev) =>
      prev.map((cat) => {
        if (cat.id === catId) {
          if (cat.items.length <= 1) {
            alert('A category must contain at least one item row.');
            return cat;
          }
          return {
            ...cat,
            items: cat.items.filter((item) => item.id !== itemId),
          };
        }
        return cat;
      })
    );
  };

  const calculateItemFields = (item: WorkItem, catModular?: boolean): WorkItem => {
    let type = item.pricingType;
    if (!type) {
      if (item.length !== undefined && item.length > 0) {
        type = 'Running Length';
      } else if (catModular) {
        type = 'Running Length';
      } else {
        type = 'Per Piece';
      }
    }

    const updated = { ...item, pricingType: type };

    const l = updated.length ?? 0;
    const w = updated.width ?? 0;
    const r = updated.rate ?? 0;
    const q = updated.quantity ?? 0;

    if (type === 'Running Length') {
      const rl = Math.round(l * w * 100) / 100;
      updated.runningLength = rl;
      if (l === 0 || w === 0 || r === 0 || q === 0) {
        updated.total = 0;
      } else {
        updated.total = Math.round(rl * r * q * 100) / 100;
      }
    } else if (type === 'Per Sq.ft') {
      updated.runningLength = undefined;
      if (l === 0 || w === 0 || r === 0 || q === 0) {
        updated.total = 0;
      } else {
        const area = Math.round(l * w * 100) / 100;
        updated.total = Math.round(area * r * q * 100) / 100;
      }
    } else if (type === 'Per Piece' || type === 'Per Set') {
      updated.runningLength = undefined;
      updated.total = Math.round(q * r * 100) / 100;
    } else if (type === 'Custom') {
      updated.runningLength = undefined;
      if (updated.total === undefined) updated.total = 0;
    }

    return updated;
  };

  // Toggle Wardrobe / Modular Furniture mode for category
  const handleToggleModularMode = (catId: string, isModular: boolean) => {
    setCategories((prev) =>
      prev.map((cat) => {
        if (cat.id === catId) {
          return {
            ...cat,
            isModular,
            items: cat.items.map((item) => {
              // Set pricingType to Running Length when toggling modular mode on
              let updated = { ...item };
              if (isModular) {
                updated.pricingType = 'Running Length';
                if (updated.length === undefined) updated.length = 0;
                if (updated.width === undefined) updated.width = 0;
              }
              updated = calculateItemFields(updated, isModular);
              return updated;
            }),
          };
        }
        return cat;
      })
    );
  };

  // Update item fields
  const handleUpdateItemField = (
    catId: string,
    itemId: string,
    field: keyof WorkItem,
    value: any
  ) => {
    setCategories((prev) =>
      prev.map((cat) => {
        if (cat.id === catId) {
          return {
            ...cat,
            items: cat.items.map((item) => {
              if (item.id === itemId) {
                let updated = { ...item, [field]: value };
                if (field === 'pricingType') {
                  const type = value as PricingType;
                  updated.pricingType = type;
                  if (type === 'Running Length' || type === 'Per Sq.ft') {
                    if (updated.length === undefined) updated.length = 0;
                    if (updated.width === undefined) updated.width = 0;
                  }
                }
                updated = calculateItemFields(updated, cat.isModular);
                return updated;
              }
              return item;
            }),
          };
        }
        return cat;
      })
    );
  };

  // Auto load details from Price Master Selection
  const handlePriceMasterSelect = (catId: string, itemId: string, priceItemId: string) => {
    const priceItem = priceList.find((p) => p.id === priceItemId);
    if (priceItem) {
      setCategories((prev) =>
        prev.map((cat) => {
          if (cat.id === catId) {
            return {
              ...cat,
              items: cat.items.map((item) => {
                if (item.id === itemId) {
                  let updated = {
                    ...item,
                    name: priceItem.name,
                    unit: priceItem.unit,
                    rate: priceItem.rate,
                  };
                  updated = calculateItemFields(updated, cat.isModular);
                  return updated;
                }
                return item;
              }),
            };
          }
          return cat;
        })
      );
    }
  };

  // Submit complete quotation
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!newClientName || !newClientPhone || !newClientLocation) {
      alert('Please fill out all required fields (Client Name, Phone, Location).');
      return;
    }

    // Verify all rows have description
    let hasEmptyRow = false;
    categories.forEach((cat) => {
      cat.items.forEach((item) => {
        if (!item.name.trim()) {
          hasEmptyRow = true;
        }
      });
    });

    if (hasEmptyRow) {
      alert('Please fill in descriptions for all work item rows, or remove empty rows.');
      return;
    }

    const finalClient: Client = activeClient!;

    const quotation: Quotation = {
      id: initialQuotation?.id || `q_${Date.now()}`,
      quotationNumber,
      client: finalClient,
      date,
      siteAddress,
      remarks,
      categories,
      subtotal: totals.subtotal,
      transportation,
      labour,
      installation,
      gstPercentage,
      gstAmount: totals.gstAmount,
      discountType,
      discountValue,
      discountAmount: totals.discountAmount,
      grandTotal: totals.grandTotal,
      advancePaid,
      balanceAmount: totals.balanceAmount,
      status,
      isDraft,
    };

    const newClientPayload = isCreatingNewClient
      ? {
          name: newClientName,
          phone: newClientPhone,
          email: newClientEmail,
          projectLocation: newClientLocation,
          siteAddress: newClientAddress,
        }
      : null;

    onSave(quotation, newClientPayload);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-charcoal-100 pb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 border border-charcoal-200 hover:border-gold-500 rounded-lg text-charcoal-600 hover:text-gold-600 bg-white transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="font-serif text-3xl text-charcoal-900 tracking-tight">
              {isEditMode ? 'Edit Quotation' : 'Create Quotation'}
            </h1>
            <p className="text-charcoal-500 text-sm mt-1">
              Prepare professional Estimates with dynamic item calculations.
            </p>
          </div>
        </div>
        
        {/* Undo/Redo and Status Group */}
        <div className="flex flex-wrap items-center gap-3">
          {/* History Operations */}
          <div className="flex items-center gap-1 bg-charcoal-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={handleUndo}
              disabled={currentIndex <= 0}
              className={`p-1.5 rounded-md flex items-center justify-center transition-colors ${
                currentIndex > 0
                  ? 'bg-white text-charcoal-800 hover:text-gold-600 shadow-xs cursor-pointer'
                  : 'text-charcoal-300 cursor-not-allowed'
              }`}
              title="Undo change (Ctrl+Z)"
            >
              <Undo size={14} />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={currentIndex >= historyStack.length - 1}
              className={`p-1.5 rounded-md flex items-center justify-center transition-colors ${
                currentIndex < historyStack.length - 1
                  ? 'bg-white text-charcoal-800 hover:text-gold-600 shadow-xs cursor-pointer'
                  : 'text-charcoal-300 cursor-not-allowed'
              }`}
              title="Redo change (Ctrl+Y)"
            >
              <Redo size={14} />
            </button>
            {historyStack.length > 1 && (
              <span className="text-[10px] text-charcoal-600 px-2 font-mono font-bold">
                {currentIndex + 1}/{historyStack.length}
              </span>
            )}
          </div>

          {/* Draft Flag Checkbox */}
          <label className="flex items-center gap-2 text-xs font-sans text-charcoal-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isDraft}
              onChange={(e) => setIsDraft(e.target.checked)}
              className="rounded border-charcoal-300 text-gold-500 focus:ring-gold-500 h-4 w-4 cursor-pointer"
            />
            <span className="font-semibold text-charcoal-800">Draft Watermark</span>
          </label>

          <div className="flex items-center gap-2">
            <span className="text-xs text-charcoal-500 font-sans">Status:</span>
            <select
              value={status}
              onChange={(e) => {
                const newStatus = e.target.value as Quotation['status'];
                setStatus(newStatus);
                if (newStatus === 'Draft') {
                  setIsDraft(true);
                }
              }}
              className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-1.5 text-xs font-sans bg-white cursor-pointer"
            >
            <option value="Draft">Draft</option>
            <option value="Sent">Sent / Pending</option>
            <option value="Approved">Approved</option>
            <option value="Declined">Declined</option>
          </select>
        </div>
      </div>
    </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main Form Fields Container (Left 2 columns) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Section 1: Client Selection & Core details */}
          <div className="bg-white border border-charcoal-100 rounded-xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-charcoal-50 pb-2">
              <h2 className="font-serif text-lg text-charcoal-900 flex items-center gap-2">
                <User size={18} className="text-gold-500" />
                Client Details
              </h2>
              
              {/* Toggle between New Client and Existing Client */}
              {clients.length > 0 && (
                <div className="flex gap-1 p-0.5 bg-charcoal-100 rounded-lg max-w-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingNewClient(true);
                      setNewClientName('');
                      setNewClientPhone('');
                      setNewClientEmail('');
                      setNewClientLocation('');
                      setNewClientAddress('');
                      setSelectedClientId('');
                    }}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      isCreatingNewClient ? 'bg-white text-charcoal-800 shadow-xs' : 'text-charcoal-400 hover:text-charcoal-700'
                    }`}
                  >
                    New Client
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingNewClient(false);
                      const firstC = clients[0];
                      if (firstC) {
                        setSelectedClientId(firstC.id);
                        setNewClientName(firstC.name);
                        setNewClientPhone(firstC.phone);
                        setNewClientEmail(firstC.email || '');
                        setNewClientLocation(firstC.projectLocation);
                        setNewClientAddress(firstC.siteAddress);
                      }
                    }}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      !isCreatingNewClient ? 'bg-white text-charcoal-800 shadow-xs' : 'text-charcoal-400 hover:text-charcoal-700'
                    }`}
                  >
                    Select Existing
                  </button>
                </div>
              )}
            </div>

            {!isCreatingNewClient && clients.length > 0 && (
              <div className="flex flex-col gap-1.5 bg-charcoal-50 p-4 rounded-xl border border-charcoal-100">
                <label className="text-[10px] uppercase tracking-wider text-charcoal-500 font-bold block">
                  Choose Existing Client
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setSelectedClientId(cid);
                    const c = clients.find((x) => x.id === cid);
                    if (c) {
                      setNewClientName(c.name);
                      setNewClientPhone(c.phone);
                      setNewClientEmail(c.email || '');
                      setNewClientLocation(c.projectLocation);
                      setNewClientAddress(c.siteAddress);
                    }
                  }}
                  className="w-full border border-charcoal-200 focus:border-gold-500 rounded-lg px-3 py-2 text-sm font-sans bg-white text-charcoal-800 cursor-pointer"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone} - {c.projectLocation})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Direct client input areas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-charcoal-50/30 p-4 rounded-xl border border-charcoal-100">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-charcoal-500 font-semibold">Client Name *</label>
                <input
                  type="text"
                  required
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="border border-charcoal-200 focus:border-gold-500 bg-white rounded-lg px-3 py-2 text-sm outline-hidden font-sans"
                  placeholder="Aditya Vardhan"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-charcoal-500 font-semibold">Contact Phone *</label>
                <input
                  type="text"
                  required
                  value={newClientPhone}
                  onChange={(e) => setNewClientPhone(e.target.value)}
                  className="border border-charcoal-200 focus:border-gold-500 bg-white rounded-lg px-3 py-2 text-sm outline-hidden font-sans"
                  placeholder="9876543210"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-charcoal-500 font-semibold">Project Location *</label>
                <input
                  type="text"
                  required
                  value={newClientLocation}
                  onChange={(e) => setNewClientLocation(e.target.value)}
                  className="border border-charcoal-200 focus:border-gold-500 bg-white rounded-lg px-3 py-2 text-sm outline-hidden font-sans"
                  placeholder="Whitefield, Bengaluru"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-charcoal-500 font-semibold">Email Address</label>
                <input
                  type="email"
                  value={newClientEmail}
                  onChange={(e) => setNewClientEmail(e.target.value)}
                  className="border border-charcoal-200 focus:border-gold-500 bg-white rounded-lg px-3 py-2 text-sm outline-hidden font-sans"
                  placeholder="client@gmail.com"
                />
              </div>

              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-[10px] uppercase tracking-wider text-charcoal-500 font-semibold">Detailed Site Address</label>
                <textarea
                  value={newClientAddress}
                  onChange={(e) => setNewClientAddress(e.target.value)}
                  rows={2}
                  className="border border-charcoal-200 focus:border-gold-500 bg-white rounded-lg px-3 py-2 text-sm outline-hidden font-sans resize-none"
                  placeholder="Villa 24, Prestige Lakeside Habitat..."
                />
              </div>
            </div>

            {/* General quotation fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-charcoal-50 pt-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold flex items-center gap-1">
                  <ClipboardList size={13} /> Quotation ID
                </label>
                <input
                  type="text"
                  readOnly
                  value={quotationNumber}
                  className="border border-charcoal-100 bg-charcoal-50 text-charcoal-500 cursor-not-allowed rounded-lg px-4 py-2.5 text-sm font-sans font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold flex items-center gap-1">
                  <Calendar size={13} /> Estimation Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-4 py-2.5 text-sm outline-hidden font-sans transition-colors bg-white"
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold flex items-center gap-1">
                  <MapPin size={13} /> Project/Site Delivery Address
                </label>
                <input
                  type="text"
                  required
                  value={siteAddress}
                  onChange={(e) => setSiteAddress(e.target.value)}
                  className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-4 py-2.5 text-sm outline-hidden font-sans transition-colors bg-white"
                  placeholder="Address where modular furniture installation will occur"
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">Remarks / Scope of work notes</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-4 py-2.5 text-sm outline-hidden font-sans transition-colors bg-white"
                  placeholder="E.g., Living room interior work focusing on glossy modular furniture"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Unlimited Work Categories */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-charcoal-900 tracking-tight flex items-center gap-2">
                <Layers size={18} className="text-gold-500" />
                Work Details
              </h2>
              <button
                type="button"
                onClick={handleAddCategory}
                className="flex items-center gap-1.5 border border-gold-500 hover:bg-gold-50 text-gold-700 font-sans text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                <PlusCircle size={14} />
                + Add Work Category
              </button>
            </div>

            {categories.map((cat, catIdx) => {
              const catTotal = cat.items.reduce((sum, item) => sum + (item.total || 0), 0);
              return (
                <div 
                  key={cat.id} 
                  className="bg-white border border-charcoal-100 rounded-xl shadow-xs overflow-hidden border-l-4 border-l-gold-500"
                >
                  {/* Category Header */}
                  <div className="flex items-center justify-between px-6 py-4 bg-charcoal-50 border-b border-charcoal-100 flex-wrap gap-4">
                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                      <input
                        type="text"
                        value={cat.name}
                        onChange={(e) => handleRenameCategory(cat.id, e.target.value)}
                        className="font-serif text-base text-charcoal-900 font-semibold bg-transparent focus:bg-white hover:bg-white/50 border border-transparent focus:border-charcoal-200 rounded px-2 py-1 outline-hidden w-full transition-all"
                        placeholder="Category Name"
                      />
                    </div>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 text-xs font-sans text-charcoal-600 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={cat.isModular || false}
                          onChange={(e) => handleToggleModularMode(cat.id, e.target.checked)}
                          className="rounded border-charcoal-300 text-gold-500 focus:ring-gold-500 h-4 w-4 cursor-pointer"
                        />
                        <span className="font-semibold text-charcoal-700">Wardrobe / Modular Mode (Running Length Calc)</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemoveCategory(cat.id)}
                        className="p-1.5 text-charcoal-400 hover:text-red-600 rounded hover:bg-charcoal-100 transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Category Row Table */}
                  <div className="overflow-x-auto border border-charcoal-100 rounded-lg">
                    <table className="w-full text-left border-collapse min-w-[750px]">
                      <thead>
                        <tr className="border-b border-charcoal-100 bg-charcoal-50/20 text-charcoal-400 text-[10px] uppercase font-semibold font-sans tracking-wider">
                          <th className="py-2.5 px-6 w-1/3">Standard Master / Work Description</th>
                          <th className="py-2.5 px-3 w-36 text-center">Dimensions (ft)</th>
                          <th className="py-2.5 px-3 w-24 text-center">Calculated</th>
                          <th className="py-2.5 px-3 w-16 text-center">Qty</th>
                          <th className="py-2.5 px-3 w-28 text-right">Rate (₹)</th>
                          <th className="py-2.5 px-3 text-right w-28">Total (₹)</th>
                          <th className="py-2.5 px-6 text-right w-10"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {cat.items.map((item, itemIdx) => {
                          const itemPricingType = item.pricingType || (item.length && item.length > 0 ? 'Running Length' : (cat.isModular ? 'Running Length' : 'Per Piece'));
                          const isDimensioned = itemPricingType === 'Running Length' || itemPricingType === 'Per Sq.ft';

                          return (
                            <tr key={item.id} className="border-b border-charcoal-50 hover:bg-charcoal-50/20 text-sm">
                              
                              {/* Work Name & Price Master Trigger */}
                              <td className="py-3 px-6">
                                <div className="flex flex-col gap-1.5 w-full">
                                  <input
                                    type="text"
                                    required
                                    value={item.name}
                                    onChange={(e) => handleUpdateItemField(cat.id, item.id, 'name', e.target.value)}
                                    placeholder={itemPricingType === 'Running Length' ? "E.g., 3-Door Wardrobe with Glossy laminate..." : "E.g., Kitchen basket or lock/handle details..."}
                                    className="border border-charcoal-200 focus:border-gold-500 rounded px-2.5 py-1.5 text-xs outline-hidden w-full font-sans transition-colors"
                                  />
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px]">
                                    <div className="flex items-center gap-1">
                                      <span className="text-charcoal-400 font-semibold flex items-center gap-0.5 whitespace-nowrap">
                                        <Search size={9} /> Load:
                                      </span>
                                      <select
                                        value=""
                                        onChange={(e) => {
                                          if (e.target.value) {
                                            handlePriceMasterSelect(cat.id, item.id, e.target.value);
                                          }
                                        }}
                                        className="bg-transparent border-b border-charcoal-200 text-charcoal-500 hover:text-gold-600 hover:border-gold-500 focus:outline-hidden max-w-[120px] py-0.5 cursor-pointer"
                                      >
                                        <option value="">-- Choose Item --</option>
                                        {priceList.map((p) => (
                                          <option key={p.id} value={p.id}>
                                            {p.name} (₹{p.rate}/{p.unit})
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    <span className="text-charcoal-300">|</span>
                                    <div className="flex items-center gap-1">
                                      <span className="text-charcoal-400 font-semibold whitespace-nowrap">Type:</span>
                                      <select
                                        value={itemPricingType}
                                        onChange={(e) => handleUpdateItemField(cat.id, item.id, 'pricingType', e.target.value)}
                                        className="bg-transparent border-b border-charcoal-250 text-charcoal-600 hover:text-gold-600 font-semibold focus:outline-hidden py-0.5 cursor-pointer"
                                      >
                                        <option value="Running Length">Running Length</option>
                                        <option value="Per Sq.ft">Per Sq.ft</option>
                                        <option value="Per Piece">Per Piece</option>
                                        <option value="Per Set">Per Set</option>
                                        <option value="Custom">Custom</option>
                                      </select>
                                    </div>
                                  </div>
                                </div>
                              </td>

                              {/* Dimensions (Length x Width) */}
                              <td className="py-3 px-3">
                                {isDimensioned ? (
                                  <div className="flex flex-col sm:flex-row items-center gap-1 justify-center">
                                    <div className="flex items-center gap-1">
                                      <span className="text-[9px] text-charcoal-450 font-mono sm:hidden">L:</span>
                                      <input
                                        type="number"
                                        required
                                        min={0}
                                        step="any"
                                        value={item.length === 0 ? '' : item.length}
                                        onChange={(e) => {
                                          const val = e.target.value === '' ? 0 : Number(e.target.value);
                                          handleUpdateItemField(cat.id, item.id, 'length', val);
                                        }}
                                        className="border border-charcoal-200 focus:border-gold-500 rounded px-1.5 py-1 text-xs font-mono text-center outline-hidden w-14 block"
                                        placeholder="L"
                                      />
                                    </div>
                                    <span className="text-charcoal-300 text-[10px] hidden sm:inline">×</span>
                                    <div className="flex items-center gap-1">
                                      <span className="text-[9px] text-charcoal-450 font-mono sm:hidden">W:</span>
                                      <input
                                        type="number"
                                        required
                                        min={0}
                                        step="any"
                                        value={item.width === 0 ? '' : item.width}
                                        onChange={(e) => {
                                          const val = e.target.value === '' ? 0 : Number(e.target.value);
                                          handleUpdateItemField(cat.id, item.id, 'width', val);
                                        }}
                                        className="border border-charcoal-200 focus:border-gold-500 rounded px-1.5 py-1 text-xs font-mono text-center outline-hidden w-14 block"
                                        placeholder="W"
                                      />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="text-center text-charcoal-400 text-xs">-</div>
                                )}
                              </td>

                              {/* Calculated Running Length / Area */}
                              <td className="py-3 px-3 text-center">
                                {itemPricingType === 'Running Length' ? (
                                  <span className="text-xs font-mono font-bold text-charcoal-700 bg-charcoal-50 border border-charcoal-100 rounded px-2 py-1 select-none whitespace-nowrap">
                                    {item.runningLength || 0} ft
                                  </span>
                                ) : itemPricingType === 'Per Sq.ft' ? (
                                  <span className="text-xs font-mono font-bold text-charcoal-700 bg-charcoal-50 border border-charcoal-100 rounded px-2 py-1 select-none whitespace-nowrap">
                                    {Math.round((item.length || 0) * (item.width || 0) * 100) / 100} sq
                                  </span>
                                ) : (
                                  <div className="text-center text-charcoal-400 text-xs">-</div>
                                )}
                              </td>

                              {/* Quantity */}
                              <td className="py-3 px-3">
                                {itemPricingType !== 'Custom' ? (
                                  <input
                                    type="number"
                                    required
                                    min={0}
                                    step="any"
                                    value={item.quantity}
                                    onChange={(e) => {
                                      const val = e.target.value === '' ? 0 : Number(e.target.value);
                                      handleUpdateItemField(cat.id, item.id, 'quantity', val);
                                    }}
                                    className="border border-charcoal-200 focus:border-gold-500 rounded px-1 py-1 text-xs font-mono text-center outline-hidden w-12 mx-auto block"
                                  />
                                ) : (
                                  <div className="text-center text-charcoal-400 text-xs">-</div>
                                )}
                              </td>

                              {/* Rate */}
                              <td className="py-3 px-3">
                                {itemPricingType !== 'Custom' ? (
                                  <div className="relative w-24 mx-auto">
                                    <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-charcoal-400 text-[10px]">₹</span>
                                    <input
                                      type="number"
                                      required
                                      min={0}
                                      step="any"
                                      value={item.rate === 0 && item.name === '' ? '' : item.rate}
                                      onChange={(e) => {
                                        const val = e.target.value === '' ? 0 : Number(e.target.value);
                                        handleUpdateItemField(cat.id, item.id, 'rate', val);
                                      }}
                                      className="border border-charcoal-200 focus:border-gold-500 rounded pl-4 pr-1.5 py-1 text-xs font-mono text-right outline-hidden w-full"
                                      placeholder="0"
                                    />
                                  </div>
                                ) : (
                                  <div className="text-center text-charcoal-400 text-xs">-</div>
                                )}
                              </td>

                              {/* Total/Amount (Calculated/Manual) */}
                              <td className="py-3 px-3 text-right">
                                {itemPricingType === 'Custom' ? (
                                  <div className="relative w-28 ml-auto">
                                    <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-charcoal-400 text-[10px]">₹</span>
                                    <input
                                      type="number"
                                      required
                                      min={0}
                                      step="any"
                                      value={item.total || 0}
                                      onChange={(e) => {
                                        const val = e.target.value === '' ? 0 : Number(e.target.value);
                                        handleUpdateItemField(cat.id, item.id, 'total', val);
                                      }}
                                      className="border border-charcoal-200 focus:border-gold-500 rounded pl-4 pr-1.5 py-1 text-xs font-mono text-right outline-hidden w-full font-semibold text-charcoal-900 bg-amber-50/50"
                                      placeholder="0"
                                    />
                                  </div>
                                ) : (
                                  <span className="font-semibold text-charcoal-900 font-mono text-xs">
                                    {formatINR(item.total)}
                                  </span>
                                )}
                              </td>

                              {/* Delete row */}
                              <td className="py-3 px-6 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItemRow(cat.id, item.id)}
                                  className="text-charcoal-400 hover:text-red-600 p-1 rounded hover:bg-charcoal-50"
                                  title="Remove row"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Category Footer */}
                  <div className="flex justify-between items-center px-6 py-4 bg-charcoal-50/40 border-t border-charcoal-100 flex-wrap gap-4">
                    <button
                      type="button"
                      onClick={() => handleAddItemRow(cat.id)}
                      className="flex items-center gap-1 text-xs text-gold-600 hover:text-gold-700 font-sans font-semibold tracking-wide uppercase cursor-pointer"
                    >
                      <Plus size={14} />
                      + Add Item Row
                    </button>

                    {(() => {
                      const catRunningLength = cat.items.reduce((sum, item) => {
                        const type = item.pricingType || (item.length && item.length > 0 ? 'Running Length' : (cat.isModular ? 'Running Length' : 'Per Piece'));
                        return sum + (type === 'Running Length' ? (item.runningLength || 0) : 0);
                      }, 0);
                      const catTotal = cat.items.reduce((sum, item) => sum + (item.total || 0), 0);

                      return (
                        <div className="flex items-center gap-6 text-xs text-right flex-wrap ml-auto">
                          {catRunningLength > 0 && (
                            <div>
                              <span className="text-charcoal-400 uppercase tracking-wider font-semibold mr-2">Total Running Length:</span>
                              <span className="font-bold text-charcoal-900 font-mono text-sm">
                                {catRunningLength.toFixed(2).replace(/\.00$/, '')} ft
                              </span>
                            </div>
                          )}
                          <div>
                            <span className="text-charcoal-400 uppercase tracking-wider font-semibold mr-2">Category Subtotal:</span>
                            <span className="font-bold text-charcoal-900 font-mono text-sm">{formatINR(catTotal)}</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Real-time Summary Panel (Right side - Sticky) */}
        <div className="space-y-6 lg:sticky lg:top-8">
          <div className="bg-white border border-charcoal-100 rounded-xl shadow-md p-6 space-y-6">
            <h2 className="font-serif text-lg text-charcoal-900 border-b border-charcoal-50 pb-2 flex items-center gap-2">
              <ClipboardList size={18} className="text-gold-500" />
              Live Estimation Summary
            </h2>

            {/* Individual Category Breakdown */}
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {categories.map((cat) => {
                const catSum = cat.items.reduce((sum, item) => sum + (item.total || 0), 0);
                return (
                  <div key={cat.id} className="flex justify-between items-center text-xs text-charcoal-600">
                    <span className="truncate max-w-[150px] font-medium">{cat.name || 'Untitled category'}</span>
                    <span className="font-mono">{formatINR(catSum)}</span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-charcoal-100 my-4" />

            {/* Subtotal & Extras */}
            <div className="space-y-4 text-xs font-sans">
              <div className="flex justify-between text-charcoal-800 font-medium">
                <span>Work Subtotal:</span>
                <span className="font-mono">{formatINR(totals.subtotal)}</span>
              </div>

              {/* Transportation */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center text-charcoal-500">
                  <span>Transportation Charges (₹)</span>
                  <input
                    type="number"
                    min={0}
                    value={transportation || ''}
                    onChange={(e) => setTransportation(e.target.value === '' ? 0 : Number(e.target.value))}
                    className="border border-charcoal-200 focus:border-gold-500 rounded px-2 py-1 text-xs font-mono text-right w-24 bg-white"
                  />
                </div>
              </div>

              {/* Labour */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center text-charcoal-500">
                  <span>Labour Charges (₹)</span>
                  <input
                    type="number"
                    min={0}
                    value={labour || ''}
                    onChange={(e) => setLabour(e.target.value === '' ? 0 : Number(e.target.value))}
                    className="border border-charcoal-200 focus:border-gold-500 rounded px-2 py-1 text-xs font-mono text-right w-24 bg-white"
                  />
                </div>
              </div>

              {/* Installation */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center text-charcoal-500">
                  <span>Installation Charges (₹)</span>
                  <input
                    type="number"
                    min={0}
                    value={installation || ''}
                    onChange={(e) => setInstallation(e.target.value === '' ? 0 : Number(e.target.value))}
                    className="border border-charcoal-200 focus:border-gold-500 rounded px-2 py-1 text-xs font-mono text-right w-24 bg-white"
                  />
                </div>
              </div>

              <div className="border-t border-charcoal-100 my-4" />

              {/* Discounts */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-charcoal-600 font-medium">Discount Options</span>
                  <div className="flex gap-1.5 p-0.5 bg-charcoal-50 rounded">
                    <button
                      type="button"
                      onClick={() => {
                        setDiscountType('percentage');
                        setDiscountValue(0);
                      }}
                      className={`px-1.5 py-0.5 text-[10px] font-semibold rounded font-sans transition-all ${
                        discountType === 'percentage' ? 'bg-white text-charcoal-800 shadow-xs' : 'text-charcoal-400'
                      }`}
                    >
                      %
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDiscountType('fixed');
                        setDiscountValue(0);
                      }}
                      className={`px-1.5 py-0.5 text-[10px] font-semibold rounded font-sans transition-all ${
                        discountType === 'fixed' ? 'bg-white text-charcoal-800 shadow-xs' : 'text-charcoal-400'
                      }`}
                    >
                      Flat ₹
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center text-charcoal-500">
                  <span>Discount Value</span>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      value={discountValue || ''}
                      onChange={(e) => setDiscountValue(e.target.value === '' ? 0 : Number(e.target.value))}
                      className="border border-charcoal-200 focus:border-gold-500 rounded pl-2 pr-5 py-1 text-xs font-mono text-right w-24 bg-white"
                      placeholder="0"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-charcoal-400">
                      {discountType === 'percentage' ? '%' : '₹'}
                    </span>
                  </div>
                </div>

                {totals.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 text-[11px] font-semibold">
                    <span>Discount Deducted:</span>
                    <span className="font-mono">-{formatINR(totals.discountAmount)}</span>
                  </div>
                )}
              </div>

              {/* GST configuration */}
              <div className="flex justify-between items-center text-charcoal-500">
                <span>GST Tax Percentage (%)</span>
                <select
                  value={gstPercentage}
                  onChange={(e) => setGstPercentage(Number(e.target.value))}
                  className="border border-charcoal-200 focus:border-gold-500 rounded px-1.5 py-1 text-xs font-sans bg-white text-right"
                >
                  <option value="0">GST (0%)</option>
                  <option value="5">GST (5%)</option>
                  <option value="12">GST (12%)</option>
                  <option value="18">GST (18%)</option>
                  <option value="28">GST (28%)</option>
                </select>
              </div>

              {totals.gstAmount > 0 && (
                <div className="flex justify-between text-charcoal-500">
                  <span>GST Amount Calculated:</span>
                  <span className="font-mono">+{formatINR(totals.gstAmount)}</span>
                </div>
              )}

              <div className="border-t-2 border-dashed border-charcoal-200 my-4" />

              {/* Grand Total */}
              <div className="flex justify-between text-charcoal-900 font-bold text-base">
                <span>Grand Total:</span>
                <span className="font-mono text-gold-600 font-extrabold">{formatINR(totals.grandTotal)}</span>
              </div>


            </div>

            {/* Submission Actions */}
            <div className="pt-4 border-t border-charcoal-100 flex flex-col gap-3">
              <button
                id="btn-submit-quotation-form"
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-charcoal-900 hover:bg-gold-600 text-white font-sans text-xs uppercase tracking-wider py-3 rounded-lg shadow-sm font-semibold transition-all duration-200 cursor-pointer"
              >
                <Save size={15} />
                {isEditMode ? 'Save & Overwrite' : 'Finalize & Store'}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="w-full text-center py-2.5 border border-charcoal-200 text-charcoal-600 hover:text-charcoal-900 hover:border-charcoal-400 bg-white font-sans text-xs uppercase tracking-wider rounded-lg transition-all"
              >
                Discard &amp; Back
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
