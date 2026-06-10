import React, { useState, useMemo } from 'react';
import { Medicine, MedicineCategory, Supplier, StockReceivedEntry } from '../types';
import { 
  Plus, Search, Edit3, Trash2, Eye, X, AlertTriangle, Layers, Calendar, 
  Landmark, Package, CheckCircle, ChevronDown, ChevronUp, FileText, 
  DollarSign, Hash, ArrowRight, Activity, Percent
} from 'lucide-react';

interface MedicinesProps {
  medicines: Medicine[];
  suppliers: Supplier[];
  onAddMedicine: (newMed: Medicine) => void;
  onUpdateMedicine: (updatedMed: Medicine) => void;
  onDeleteMedicine: (id: string) => void;
  onAddActivity: (action: string, details: string) => void;
  stockReceivedEntries: StockReceivedEntry[];
  setStockReceivedEntries: React.Dispatch<React.SetStateAction<StockReceivedEntry[]>>;
  onNavigate?: (tab: string) => void;
}

const CATEGORIES: MedicineCategory[] = [
  'Tablets',
  'Capsules',
  'Syrups',
  'Injections',
  'Drops',
  'Creams',
  'Ointments',
  'Sachets',
  'Medical Devices',
  'Other'
];

export default function Medicines({ 
  medicines, 
  suppliers, 
  onAddMedicine, 
  onUpdateMedicine, 
  onDeleteMedicine, 
  onAddActivity,
  stockReceivedEntries = [],
  setStockReceivedEntries,
  onNavigate
}: MedicinesProps) {
  
  // Tab controller: 'catalog' for registering/viewing items, 'inventory' for stock entries & day calculations
  const [activeTab, setActiveTab] = useState<'catalog' | 'inventory'>('catalog');

  // --- TAB 1: ADD MEDICINE / REGISTER ITEM STATE ---
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Medicine | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState<MedicineCategory>('Tablets');
  const [itemStrength, setItemStrength] = useState('');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<MedicineCategory | 'All'>('All');
  const [catalogError, setCatalogError] = useState('');

  // --- TAB 2: INVENTORY / STOCK ENTRY STATE ---
  const [inventorySearch, setInventorySearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<Medicine | null>(null);
  
  // Stock entry fields
  const [entryQty, setEntryQty] = useState<number>(0);
  const [entryMinStock, setEntryMinStock] = useState<number>(10);
  const [entryHoldPrice, setEntryHoldPrice] = useState<number>(0);
  const [entryDpPercent, setEntryDpPercent] = useState<number>(15);
  const [entryExtraDiscount, setEntryExtraDiscount] = useState<number>(0);
  const [entryExpiry, setEntryExpiry] = useState<string>('');
  const [entryDate, setEntryDate] = useState<string>(() => {
    return new Date('2026-06-10').toISOString().split('T')[0]; // Pre-filled with base simulated date
  });
  const [entryError, setEntryError] = useState('');

  // Expanded day card state
  const [expandedDates, setExpandedDates] = useState<Record<string, boolean>>({
    '2026-06-10': true // expand current date by default
  });

  // Detailed single item view modal
  const [viewingMed, setViewingMed] = useState<Medicine | null>(null);

  // --- PAGINATION FOR CATALOG ---
  const [catalogPage, setCatalogPage] = useState(1);
  const itemsPerPage = 8;

  // --- HANDLERS: CATALOG ---
  const handleOpenAddModal = () => {
    setEditingItem(null);
    setItemName('');
    setItemCategory('Tablets');
    setItemStrength('');
    setCatalogError('');
    setShowAddModal(true);
  };

  const handleOpenEditItemModal = (item: Medicine) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemCategory(item.category);
    setItemStrength(item.strength || '');
    setCatalogError('');
    setShowAddModal(true);
  };

  const handleSaveCatalogItem = (e: React.FormEvent) => {
    e.preventDefault();
    setCatalogError('');

    if (!itemName.trim()) {
      setCatalogError('Item name is required.');
      return;
    }

    if (editingItem) {
      // Modify item metadata
      const updated: Medicine = {
        ...editingItem,
        name: itemName.trim(),
        category: itemCategory,
        strength: itemStrength.trim()
      };
      onUpdateMedicine(updated);
      onAddActivity('Item Updated', `Updated base product specifications for "${itemName.trim()}"`);
    } else {
      // Register brand new item
      const newItem: Medicine = {
        id: `med-${Date.now()}`,
        name: itemName.trim(),
        genericName: 'Formula spec',
        brandName: 'Generic Brand',
        category: itemCategory,
        strength: itemStrength.trim(),
        description: 'Store registered base product specifications',
        batchNumber: '', // Removed batch number necessity
        quantity: 0, // Starts at 0, filled in during stock entry
        minStockLimit: 10,
        purchasePrice: 0,
        salePrice: 0,
        mfgDate: new Date().toISOString().split('T')[0],
        expiryDate: '', // Will be entered during stock entry
        barcode: Math.floor(1000000000000 + Math.random() * 900000000000).toString(),
        supplierId: suppliers[0]?.id || 'sup-generic',
        rackLocation: 'G-01',
        status: 'Active',
        tpPercent: 15,
        extraDiscountPercent: 0
      };
      onAddMedicine(newItem);
      onAddActivity('Item Registered', `Registered base product "${itemName.trim()}" in catalog.`);
    }

    setShowAddModal(false);
    setItemName('');
    setItemStrength('');
  };

  const handleDeleteCatalogItem = (item: Medicine) => {
    if (confirm(`Are you sure you want to permanently delete "${item.name}"? This deletes both catalog and existing database instances.`)) {
      onDeleteMedicine(item.id);
      onAddActivity('Item Deleted', `Deleted item record: "${item.name}"`);
    }
  };

  // Filter and paginated list for Catalog Tab
  const filteredCatalogMedicines = useMemo(() => {
    return medicines.filter(med => {
      const matchesSearch = 
        med.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
        (med.strength && med.strength.toLowerCase().includes(catalogSearch.toLowerCase())) ||
        med.category.toLowerCase().includes(catalogSearch.toLowerCase());
      
      const matchesCategory = catalogCategoryFilter === 'All' || med.category === catalogCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [medicines, catalogSearch, catalogCategoryFilter]);

  const totalCatalogPages = Math.ceil(filteredCatalogMedicines.length / itemsPerPage);
  const catalogStartIndex = (catalogPage - 1) * itemsPerPage;
  const paginatedCatalogMedicines = filteredCatalogMedicines.slice(catalogStartIndex, catalogStartIndex + itemsPerPage);


  // --- HANDLERS: INVENTORY STOCK SUBMISSIONS ---
  const handleSelectItem = (item: Medicine) => {
    setSelectedItem(item);
    
    // Autofill with existing inventory pricing settings of the medicine if any exists
    setEntryQty(0); // quantity to receive is added anew
    setEntryMinStock(item.minStockLimit || 10);
    setEntryHoldPrice(item.salePrice || 0);
    setEntryDpPercent(item.tpPercent !== undefined ? item.tpPercent : 15);
    setEntryExtraDiscount(item.extraDiscountPercent !== undefined ? item.extraDiscountPercent : 0);
    setEntryExpiry(item.expiryDate || '');
    setEntryError('');
  };

  // Live calculated values of current active form parameters
  const calculatedLiveValues = useMemo(() => {
    if (!selectedItem || entryHoldPrice <= 0) {
      return { costPrice: 0, totalLineCost: 0, margin: 0 };
    }
    const priceAfterDp = entryHoldPrice * (1 - (entryDpPercent / 100));
    const costPrice = parseFloat((priceAfterDp * (1 - (entryExtraDiscount / 100))).toFixed(2));
    const totalLineCost = parseFloat((costPrice * entryQty).toFixed(2));
    const margin = parseFloat((entryHoldPrice - costPrice).toFixed(2));

    return { costPrice, totalLineCost, margin };
  }, [selectedItem, entryHoldPrice, entryDpPercent, entryExtraDiscount, entryQty]);

  const handleSaveStockEntry = (e: React.FormEvent) => {
    e.preventDefault();
    setEntryError('');

    if (!selectedItem) {
      setEntryError('Please select a registered item from the search results first.');
      return;
    }
    if (entryQty <= 0) {
      setEntryError('Please specify a positive pack quantity to receive.');
      return;
    }
    if (entryHoldPrice <= 0) {
      setEntryError('Please specify a valid hold retail price.');
      return;
    }
    if (!entryExpiry) {
      setEntryError('Please specify a valid Expiry Option date.');
      return;
    }

    const { costPrice, totalLineCost } = calculatedLiveValues;

    if (entryHoldPrice < costPrice) {
      setEntryError('Margin Warning: Retail Price cannot be smaller than purchase cost price.');
      return;
    }

    // 1. Update the Medicine catalog/master store
    const updatedMasterItem: Medicine = {
      ...selectedItem,
      quantity: selectedItem.quantity + entryQty, // Cumulative aggregation
      minStockLimit: Math.max(1, entryMinStock),
      salePrice: entryHoldPrice, // sets Hold Price
      tpPercent: entryDpPercent, // sets DP %
      extraDiscountPercent: entryExtraDiscount, // sets Extra discount %
      expiryDate: entryExpiry, // sets Expiry date
      purchasePrice: costPrice // sets calculated purchase price based on DP % and discount %
    };
    onUpdateMedicine(updatedMasterItem);

    // 2. Save receiving entry into daily logs
    const newEntry: StockReceivedEntry = {
      id: `rcv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      category: selectedItem.category,
      strength: selectedItem.strength,
      quantity: entryQty,
      minStockLimit: entryMinStock,
      holdPrice: entryHoldPrice,
      dpPercent: entryDpPercent,
      extraDiscountPercent: entryExtraDiscount,
      expiryDate: entryExpiry,
      purchasePrice: costPrice,
      totalCost: totalLineCost,
      date: entryDate // exact receiving date
    };

    setStockReceivedEntries(prev => [newEntry, ...prev]);
    onAddActivity(
      'Inventory Added', 
      `Logged receipt of ${entryQty} packs of "${selectedItem.name}" on ${entryDate} (Total Cost: Rs. ${totalLineCost.toLocaleString()})`
    );

    // Reset entry panel and confirm
    alert(`Successfully registered ${entryQty} units of "${selectedItem.name}" to inventory received ledger!`);
    setSelectedItem(null);
    setEntryQty(0);
    setInventorySearch('');
  };

  // Rollback a logged stock receipt entry
  const handleDeleteReceivedEntry = (entry: StockReceivedEntry) => {
    if (confirm(`Are you sure you want to delete this received entry? Doing so will subtract ${entry.quantity} packs from "${entry.itemName}" remaining inventory.`)) {
      // Find the associated medicine
      const associatedMed = medicines.find(m => m.id === entry.itemId);
      if (associatedMed) {
        const nextQty = Math.max(0, associatedMed.quantity - entry.quantity);
        onUpdateMedicine({
          ...associatedMed,
          quantity: nextQty
        });
      }

      setStockReceivedEntries(prev => prev.filter(e => e.id !== entry.id));
      onAddActivity('Inventory Rollback', `Deleted stock received record of ${entry.quantity} packs of "${entry.itemName}" on date ${entry.date}`);
    }
  };

  // --- DAY CALCULATIONS AND GROUPINGS ---
  // Group entries by date
  const groupedDatesWithValuations = useMemo(() => {
    const dates: Record<string, { 
      entries: StockReceivedEntry[]; 
      totalPacks: number; 
      totalCostValue: number; 
      totalRetailValue: number; 
    }> = {};

    stockReceivedEntries.forEach(entry => {
      const d = entry.date;
      if (!dates[d]) {
        dates[d] = {
          entries: [],
          totalPacks: 0,
          totalCostValue: 0,
          totalRetailValue: 0
        };
      }
      dates[d].entries.push(entry);
      dates[d].totalPacks += entry.quantity;
      dates[d].totalCostValue += entry.totalCost;
      dates[d].totalRetailValue += (entry.quantity * entry.holdPrice);
    });

    // Sort dates descending
    return Object.keys(dates)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .map(dateKey => ({
        date: dateKey,
        ...dates[dateKey]
      }));
  }, [stockReceivedEntries]);

  const toggleDateAccordion = (dateStr: string) => {
    setExpandedDates(prev => ({
      ...prev,
      [dateStr]: !prev[dateStr]
    }));
  };

  // Filter items in the inventory selection list
  const filteredInventorySelectionList = useMemo(() => {
    if (!inventorySearch.trim()) return [];
    return medicines.filter(med => 
      med.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
      (med.strength && med.strength.toLowerCase().includes(inventorySearch.toLowerCase())) ||
      med.category.toLowerCase().includes(inventorySearch.toLowerCase())
    ).slice(0, 5); // top 5 quick match results
  }, [medicines, inventorySearch]);

  return (
    <div className="space-y-6">
      
      {/* Dynamic Header Block with Subtitle */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-sans tracking-tight text-slate-800 flex items-center gap-2">
            <Layers className="h-5 w-5 text-emerald-600" />
            <span>Store Products & Inventories</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Define basic items, log clean daily stock entry batches with strict TP calculations, and audit day-wise receiving values.
          </p>
        </div>

        {/* Customized Sub-Tabs Navigation Toggle */}
        <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200 gap-1 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-4.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'catalog' 
                ? 'bg-emerald-600 text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Medicine (Catalog)</span>
          </button>
          
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-4.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'inventory' 
                ? 'bg-emerald-600 text-white shadow-sm' 
                : 'text-slate-650 hover:text-slate-900'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            <span>Inventory / Stock Entry & Day Logs</span>
          </button>
        </div>
      </div>

      {/* --- TAB 1: ADD MEDICINE / CATALOG VIEW --- */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Catalog Controls */}
            <div className="flex flex-1 gap-3 w-full">
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="Search registered items by name or category..."
                  value={catalogSearch}
                  onChange={(e) => { setCatalogSearch(e.target.value); setCatalogPage(1); }}
                  className="w-full text-xs pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              {/* Category selector pill */}
              <select
                value={catalogCategoryFilter}
                onChange={(e) => { setCatalogCategoryFilter(e.target.value as MedicineCategory | 'All'); setCatalogPage(1); }}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-600 focus:outline-none"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Quick action button */}
            <button
              onClick={handleOpenAddModal}
              className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm shadow-emerald-600/15"
            >
              <Plus className="h-4 w-4" />
              <span>Register New Item</span>
            </button>
          </div>

          {/* Catalog Data Grid list */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-550 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Sr No</th>
                    <th className="py-3 px-4">Item Name</th>
                    <th className="py-3 px-4">Subcategory</th>
                    <th className="py-3 px-4">Strength Option</th>
                    <th className="py-3 px-4 text-center">Remaining Stock</th>
                    <th className="py-3 px-4 text-right">Hold Price (Retail)</th>
                    <th className="py-3 px-4 text-center">Barcode</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  {paginatedCatalogMedicines.length > 0 ? (
                    paginatedCatalogMedicines.map((item, index) => {
                      const globalIndex = catalogStartIndex + index + 1;
                      const hasStock = item.quantity > 0;
                      return (
                        <tr key={item.id} className="hover:bg-slate-50/20">
                          <td className="py-3.5 px-4 font-mono text-slate-400 font-bold text-[10.5px]">
                            #{String(globalIndex).padStart(3, '0')}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-800">
                            {item.name}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-bold text-[10px]">
                              {item.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-500">
                            {item.strength || <span className="text-slate-300 font-normal italic">None</span>}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded font-mono font-bold text-[10.5px] ${
                              hasStock 
                                ? item.quantity <= item.minStockLimit 
                                  ? 'bg-amber-100/75 text-amber-805 border border-amber-200' 
                                  : 'bg-green-100/75 text-green-800 border border-green-200'
                                : 'bg-slate-100 text-slate-400 border border-slate-200'
                            }`}>
                              {item.quantity} packs
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-800">
                            Rs. {item.salePrice ? item.salePrice.toFixed(2) : '0.00'}
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono text-slate-400 text-[10px]">
                            {item.barcode}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setViewingMed(item)}
                                title="Quick Specification view"
                                className="p-1 cursor-pointer text-slate-500 hover:text-emerald-600 rounded hover:bg-slate-50"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleOpenEditItemModal(item)}
                                title="Edit properties"
                                className="p-1 cursor-pointer text-slate-500 hover:text-emerald-700 rounded hover:bg-slate-50"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteCatalogItem(item)}
                                title="Delete item permanently"
                                className="p-1 cursor-pointer text-slate-500 hover:text-red-655 rounded hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400 font-semibold italic">
                        No registered items match the chosen search options.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination widgets */}
            {totalCatalogPages > 1 && (
              <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs font-semibold text-slate-650">
                <span>
                  Showing <strong className="text-slate-800">{catalogStartIndex + 1}</strong> to <strong className="text-slate-800">{Math.min(catalogStartIndex + itemsPerPage, filteredCatalogMedicines.length)}</strong> of <strong className="text-slate-800">{filteredCatalogMedicines.length}</strong> items
                </span>
                
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCatalogPage(prev => Math.max(1, prev - 1))}
                    disabled={catalogPage === 1}
                    className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                  >
                    Previous
                  </button>
                  <span className="px-2">Page {catalogPage} of {totalCatalogPages}</span>
                  <button
                    onClick={() => setCatalogPage(prev => Math.min(totalCatalogPages, prev + 1))}
                    disabled={catalogPage === totalCatalogPages}
                    className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TAB 2: INVENTORY STOCK REGISTER & DAY WISE CALCULATIONS --- */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          
          {/* Main layout divided into Stock Entry Form panel (left/top) and Day Logs reports table (right/bottom) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            {/* COLUMN 1 & 2: Search & Stock Entry Panel */}
            <div className="lg:col-span-2 space-y-6">
              
              <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="font-bold text-xs tracking-widest text-emerald-800 uppercase flex items-center gap-2">
                    <Package className="h-4.5 w-4.5" />
                    <span>Receive Inventory Entry</span>
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">Search for an item, click &quot;Select Item&quot;, then complete the remaining options.</p>
                </div>

                {/* Immediate lookup search input */}
                <div className="space-y-2">
                  <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase tracking-wider">Search for Registered Base Product</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                      <Search className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="Type component name (e.g. Panadol, Augmentin, Brufen)..."
                      value={inventorySearch}
                      onChange={(e) => setInventorySearch(e.target.value)}
                      className="w-full text-xs pl-10 pr-4 py-2 bg-slate-55 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Quick results lookup container */}
                {inventorySearch.trim().length > 0 && (
                  <div className="bg-slate-50 rounded-2xl border border-slate-200/65 overflow-hidden divide-y divide-slate-150 p-1.5 space-y-1">
                    <p className="px-3 py-1 text-[9.5px] text-slate-400 font-extrabold uppercase tracking-wide">Select Item matching results:</p>
                    {filteredInventorySelectionList.length > 0 ? (
                      filteredInventorySelectionList.map(med => (
                        <div key={med.id} className="flex items-center justify-between p-2.5 hover:bg-emerald-50/50 rounded-lg transition-colors">
                          <div>
                            <p className="font-extrabold text-xs text-slate-800">{med.name}</p>
                            <span className="text-[10px] text-slate-400">{med.category} • Strength: {med.strength || 'N/A'}</span>
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => handleSelectItem(med)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-[11px] flex items-center gap-1 transition-all cursor-pointer shadow-sm"
                          >
                            <span>Select Item</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="p-3 text-xs text-slate-400 font-medium text-center">No matching base products found. You must register the item first on Tab 1.</p>
                    )}
                  </div>
                )}

                {/* Selected Item Stock Entry form */}
                {selectedItem ? (
                  <form onSubmit={handleSaveStockEntry} className="pt-4 border-t border-slate-100 space-y-5">
                    
                    {/* Active Selected Item Header Tag */}
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-extrabold text-emerald-800 uppercase tracking-widest block font-mono">ACTIVE TARGET SELECTION</span>
                        <h4 className="font-bold text-sm text-slate-900">{selectedItem.name}</h4>
                        <p className="text-[10.5px] text-slate-500">{selectedItem.category} • Base Strength: {selectedItem.strength || 'N/A'}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedItem(null)}
                        className="p-1 px-2.5 bg-white border border-slate-150 hover:bg-slate-150 rounded-lg text-slate-500 font-bold text-[10px] transition-all cursor-pointer"
                      >
                        Cancel Clear
                      </button>
                    </div>

                    {entryError && (
                      <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{entryError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Entry Date */}
                      <div>
                        <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                          Delivery Dates / Day of Entry *
                        </label>
                        <input
                          type="date"
                          required
                          value={entryDate}
                          onChange={(e) => setEntryDate(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                        />
                      </div>

                      {/* 1. Pack Quantity */}
                      <div>
                        <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                          Pack Quantity to Enter *
                        </label>
                        <input
                          type="number"
                          required
                          min="1"
                          placeholder="e.g. 100"
                          value={entryQty || ''}
                          onChange={(e) => setEntryQty(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                        />
                      </div>

                      {/* 2. Minimum Stock Threshold */}
                      <div>
                        <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                          Minimum Stock Level *
                        </label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={entryMinStock}
                          onChange={(e) => setEntryMinStock(parseInt(e.target.value) || 10)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                        />
                      </div>

                      {/* 3. Hold Price */}
                      <div>
                        <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                          Hold Price / Retail (Per Unit)*
                        </label>
                        <input
                          type="number"
                          required
                          step="0.01"
                          min="0.01"
                          placeholder="e.g. 350.00"
                          value={entryHoldPrice || ''}
                          onChange={(e) => setEntryHoldPrice(parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                        />
                      </div>

                      {/* 4. TP (Trader Price Discount %) */}
                      <div>
                        <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                          TP (Trader Price Discount %)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          value={entryDpPercent}
                          onChange={(e) => setEntryDpPercent(parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                        />
                      </div>

                      {/* 5. Extra Discount % */}
                      <div>
                        <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                          Extra Discount %
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          value={entryExtraDiscount}
                          onChange={(e) => setEntryExtraDiscount(parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                        />
                      </div>

                      {/* 6. Expiry Option */}
                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                          Expiry Option *
                        </label>
                        <input
                          type="date"
                          required
                          value={entryExpiry}
                          onChange={(e) => setEntryExpiry(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-amber-705"
                        />
                      </div>
                    </div>

                    {/* Live Procurement Calculations breakdown display */}
                    {entryHoldPrice > 0 && entryQty > 0 && (
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 space-y-2 text-slate-700 text-xs shadow-inner">
                        <p className="font-extrabold text-emerald-800 text-[10px] uppercase tracking-wider flex items-center gap-1.5">
                          <Landmark className="h-4.5 w-4.5" />
                          <span>Live Procurement Calculation:</span>
                        </p>
                        
                        <div className="grid grid-cols-2 gap-y-1.5 gap-x-6 text-xs font-mono font-medium">
                          <div className="flex justify-between">
                            <span className="text-slate-450 text-[10px]">Packs entering:</span>
                            <span className="font-bold">{entryQty} packs</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-450 text-[10px]">Retail Price Each:</span>
                            <span className="font-bold">Rs. {entryHoldPrice.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-450 text-[10px]">TP Discount ({entryDpPercent}%):</span>
                            <span>- Rs. {(entryHoldPrice * (entryDpPercent / 100)).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-450 text-[10px]">Extra Discount ({entryExtraDiscount}%):</span>
                            <span>- Rs. {((entryHoldPrice * (1 - (entryDpPercent / 100))) * (entryExtraDiscount / 100)).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between border-t border-slate-200 pt-1">
                            <span className="text-slate-450 text-[10px]">Net Purchase Cost Each:</span>
                            <span className="font-bold text-emerald-600">Rs. {calculatedLiveValues.costPrice.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between border-t border-slate-200 pt-1">
                            <span className="text-amber-805 text-[10px] font-bold">Line Profit Margin:</span>
                            <span className="font-bold text-amber-700">+ Rs. {calculatedLiveValues.margin.toFixed(2)}</span>
                          </div>
                        </div>

                        <div className="mt-3 p-3 bg-emerald-600 rounded-xl text-white flex items-center justify-between font-mono">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Total Received Cost Value:</span>
                          <span className="font-extrabold text-sm">Rs. {calculatedLiveValues.totalLineCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                      </div>
                    )}

                    {/* Action buttons row */}
                    <div className="pt-2 flex items-center justify-end gap-2 text-right">
                      <button
                        type="submit"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                      >
                        <CheckCircle className="h-4 w-4" />
                        <span>Confirm & Enter to Inventory</span>
                      </button>
                    </div>

                  </form>
                ) : (
                  <div className="py-12 text-center text-slate-305 font-medium italic border border-dashed border-slate-200 rounded-2xl">
                    Use search lookup above to select a registered item and start stock ledger entry.
                  </div>
                )}
              </div>
            </div>

            {/* COLUMN 3: Day calculations Accordions log list (value-at-date calculations) */}
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-xs tracking-widest text-emerald-800 uppercase flex items-center gap-2">
                      <FileText className="h-4.5 w-4.5" />
                      <span>Day-wise Valuation Summary</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1">Calculates total monetary value of medicines entered and logged per day.</p>
                  </div>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('stock_ledger')}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 font-bold text-[10.5px] rounded-xl transition-all cursor-pointer border border-emerald-150 flex items-center gap-1 shrink-0 shadow-sm"
                    >
                      <span>View All</span>
                    </button>
                  )}
                </div>

                {/* Received database dates calculations log */}
                <div className="space-y-3.5 max-h-[70vh] overflow-y-auto pr-1">
                  {groupedDatesWithValuations.length > 0 ? (
                    groupedDatesWithValuations.map(dayObj => {
                      const expanded = expandedDates[dayObj.date];
                      return (
                        <div key={dayObj.date} className="border border-slate-150 rounded-2xl overflow-hidden">
                          
                          {/* Accordion date header block */}
                          <div 
                            onClick={() => toggleDateAccordion(dayObj.date)}
                            className="bg-slate-55 hover:bg-slate-100 px-4 py-3.5 flex items-center justify-between cursor-pointer select-none transition-colors"
                          >
                            <div className="space-y-1">
                              <span className="font-extrabold text-xs text-slate-850 block font-mono">
                                {new Date(dayObj.date).toLocaleDateString('en-US', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </span>
                              
                              <div className="flex items-center gap-2">
                                <span className="px-1.5 py-0.5 bg-emerald-100 rounded text-[9px] font-mono font-bold text-emerald-850">
                                  {dayObj.totalPacks} Packs
                                </span>
                                <span className="px-1.5 py-0.5 bg-slate-200 rounded text-[9px] font-mono font-bold text-slate-800">
                                  {dayObj.entries.length} items
                                </span>
                              </div>
                            </div>

                            <div className="text-right flex items-center gap-2">
                              <div>
                                <span className="block text-[10px] text-slate-400 leading-none">Net Value Entered</span>
                                <span className="font-mono font-extrabold text-xs text-emerald-700 block mt-1">
                                  Rs. {dayObj.totalCostValue.toLocaleString(undefined, { minimumFractionDigits: 1 })}
                                </span>
                              </div>
                              {expanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                            </div>
                          </div>

                          {/* Accordion items details */}
                          {expanded && (
                            <div className="p-3.5 bg-white border-t border-slate-150 divide-y divide-slate-100 space-y-2">
                              
                              <div className="flex items-center justify-between text-[10px] uppercase font-bold text-slate-400 pb-2">
                                <span>Item Specifications</span>
                                <span className="text-right">Specs & Value</span>
                              </div>

                              {dayObj.entries.map(entry => (
                                <div key={entry.id} className="pt-2.5 flex items-start justify-between gap-2.5">
                                  <div className="space-y-0.5 max-w-[65%]">
                                    <p className="font-bold text-slate-805 text-xs truncate">{entry.itemName}</p>
                                    <span className="text-[10px] text-slate-450 block truncate">{entry.category} {entry.strength && `• ${entry.strength}`}</span>
                                    <span className="text-[9.5px] text-slate-400 font-mono block">
                                      Qty: <strong>{entry.quantity} packs</strong> @ cost Rs.{entry.purchasePrice}
                                    </span>
                                  </div>

                                  <div className="text-right">
                                    <p className="font-mono font-bold text-slate-800 text-[11px]">
                                      Rs. {entry.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </p>
                                    
                                    <div className="flex items-center justify-end gap-1.5 mt-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteReceivedEntry(entry)}
                                        title="Rollback stock entry"
                                        className="p-1 cursor-pointer text-slate-400 hover:text-red-650 hover:bg-red-50 rounded"
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}

                              {/* Summary tally totals block in accordion */}
                              <div className="pt-2.5 border-t border-slate-100 font-sans text-[11px] space-y-1">
                                <div className="flex justify-between">
                                  <span className="text-slate-450 font-medium">Retail Shelf Price Value:</span>
                                  <span className="font-mono text-slate-700">Rs. {dayObj.totalRetailValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between font-bold">
                                  <span className="text-emerald-800">Net Stock Cost Value:</span>
                                  <span className="font-mono text-emerald-700">Rs. {dayObj.totalCostValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                              </div>

                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-12 text-center text-slate-300 font-semibold italic border border-dashed border-slate-200 rounded-2xl">
                      Empty ledger. Register items on date to update calculations.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
          {/* --- POPUP DIALOG: REGISTER BRAND NEW ITEM OR EDIT MASTER PROPERTIES --- */}
      {showAddModal && (
        <div id="item-modal" className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-150 overflow-hidden text-slate-800">
            
            {/* Header section (White Type Modal) */}
            <div className="bg-slate-50 border-b border-slate-150 px-5 py-4 flex items-center justify-between">
              <div className="space-y-0.5">
                <h3 className="font-bold text-xs tracking-wider text-slate-800 uppercase">{editingItem ? 'Edit Product Specifications' : 'Register Base Catalog Item'}</h3>
                <p className="text-[10px] text-slate-500">Specify exactly the item name, category, and standard strength.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSaveCatalogItem} className="p-5 space-y-4">
              
              {catalogError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{catalogError}</span>
                </div>
              )}

              {/* 1. Item Name */}
              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Augmentin 375mg, Panadol, Brufen"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-55 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>

              {/* 2. Category selection list */}
              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5">
                  Category Option *
                </label>
                <select
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value as MedicineCategory)}
                  className="w-full px-3 py-2 text-xs bg-slate-55 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* 3. Strength Option */}
              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5">
                  Item Strength (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 500mg, 120ml, 375mg, 10g"
                  value={itemStrength}
                  onChange={(e) => setItemStrength(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-55 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>

              {/* Actions list */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-150 hover:bg-slate-200 text-slate-655 font-bold rounded-xl text-xs transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl text-xs shadow-sm cursor-pointer"
                >
                  {editingItem ? 'Save Updates' : 'Add Item Specifications'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* --- POPUP DIALOG: DETAILED VIEW SPECIFICATION --- */}
      {viewingMed && (
        <div id="view-spec-modal" className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl border border-slate-150 overflow-hidden text-slate-800">
            
            {/* Header section (White Type Modal) */}
            <div className="bg-slate-50 border-b border-slate-150 px-5 py-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 font-mono">SPECIFICATION PROFILE</span>
                <h3 className="font-bold text-sm text-slate-800">{viewingMed.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingMed(null)}
                className="p-1.5 text-slate-400 hover:text-slate-705 transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-y-3 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-slate-400 font-bold block text-[9px] uppercase tracking-wide">Category Option</span>
                  <span className="text-slate-805 font-semibold">{viewingMed.category}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block text-[9px] uppercase tracking-wide">Recorded Strength</span>
                  <span className="text-slate-805 font-semibold">{viewingMed.strength || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block text-[9px] uppercase tracking-wide">Current Qty</span>
                  <span className="text-emerald-700 font-mono font-bold">{viewingMed.quantity} units</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block text-[9px] uppercase tracking-wide">Min Stock Alarm</span>
                  <span className="text-slate-805 font-semibold font-mono">{viewingMed.minStockLimit} units</span>
                </div>
              </div>

              {/* Pricing overview card */}
              <div className="p-4 bg-slate-55 pb-3.5 rounded-2xl border border-slate-100 space-y-2">
                <span className="text-slate-400 font-bold block text-[9px] uppercase tracking-wide">Stored Procurement pricing</span>
                <div className="space-y-1.5 font-mono text-[11px] text-slate-705">
                  <div className="flex justify-between">
                    <span>Retail Hold Price:</span>
                    <span className="font-bold">Rs. {viewingMed.salePrice ? viewingMed.salePrice.toFixed(2) : '0.00'}</span>
                  </div>
                  <div className="flex justify-between text-slate-455 text-[10px]">
                    <span>Standard TP discount:</span>
                    <span>-{viewingMed.tpPercent || 15}%</span>
                  </div>
                  <div className="flex justify-between text-slate-455 text-[10px]">
                    <span>Recorded Extra discount:</span>
                    <span>-{viewingMed.extraDiscountPercent || 0}%</span>
                  </div>
                  <hr className="border-slate-200/80" />
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>Calculated Cost:</span>
                    <span>Rs. {viewingMed.purchasePrice ? viewingMed.purchasePrice.toFixed(2) : '0.00'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-4 border-t border-slate-100 text-right">
              <button
                onClick={() => setViewingMed(null)}
                className="px-4 py-2 bg-slate-900 border border-slate-900 hover:bg-slate-800 hover:border-slate-800 text-white font-bold rounded-xl text-xs transition-all cursor-pointer"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
