import React, { useState, useMemo } from 'react';
import { Medicine, MedicineCategory, StockReceivedEntry } from '../types';
import { 
  Search, Calendar, Trash2, Layers, CheckCircle, AlertTriangle, 
  Coins, ArrowLeft, RefreshCw, FileText, ChevronLeft, ChevronRight, Filter
} from 'lucide-react';

interface StockLedgerProps {
  medicines: Medicine[];
  stockReceivedEntries: StockReceivedEntry[];
  onUpdateMedicine: (updatedMed: Medicine) => void;
  setStockReceivedEntries: React.Dispatch<React.SetStateAction<StockReceivedEntry[]>>;
  onAddActivity: (action: string, details: string) => void;
  onNavigate: (tab: string) => void;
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

export default function StockLedger({
  medicines,
  stockReceivedEntries = [],
  onUpdateMedicine,
  setStockReceivedEntries,
  onAddActivity,
  onNavigate
}: StockLedgerProps) {
  
  // State for Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<MedicineCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Made' | 'NotMade'>('All');
  const [dateFilter, setDateFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Rollback function
  const handleDeleteReceivedEntry = (entry: StockReceivedEntry) => {
    if (confirm(`Are you sure you want to delete this received entry? Doing so will subtract ${entry.quantity} packs from "${entry.itemName}" remaining inventory.`)) {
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

  // KPIs Calculations
  const metrics = useMemo(() => {
    // Value entered
    const totalGoodsCostValue = stockReceivedEntries.reduce((acc, curr) => acc + curr.totalCost, 0);
    const totalGoodsRetailValue = stockReceivedEntries.reduce((acc, curr) => acc + (curr.quantity * curr.holdPrice), 0);
    
    // Entries Made vs Not Made in catalog
    const totalCatalogCount = medicines.length;
    const entriesMade = medicines.filter(m => m.quantity > 0).length;
    const entriesNotMade = medicines.filter(m => m.quantity === 0).length;
    
    // Total packs received
    const totalPacks = stockReceivedEntries.reduce((acc, curr) => acc + curr.quantity, 0);

    return {
      totalGoodsCostValue,
      totalGoodsRetailValue,
      totalCatalogCount,
      entriesMade,
      entriesNotMade,
      totalPacks
    };
  }, [medicines, stockReceivedEntries]);

  // Filter criteria logic
  const filteredEntries = useMemo(() => {
    return stockReceivedEntries.filter(entry => {
      // Search term match
      const matchesSearch = 
        entry.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (entry.strength && entry.strength.toLowerCase().includes(searchTerm.toLowerCase()));

      // Category match
      const matchesCategory = categoryFilter === 'All' || entry.category === categoryFilter;

      // Status match (entries made for that item)
      // If we are looking for entry.itemId corresponding items
      const targetMed = medicines.find(m => m.id === entry.itemId);
      let matchesStatus = true;
      if (statusFilter === 'Made') {
        matchesStatus = targetMed ? targetMed.quantity > 0 : false;
      } else if (statusFilter === 'NotMade') {
        matchesStatus = targetMed ? targetMed.quantity === 0 : false;
      }

      // Date match
      const matchesDate = !dateFilter || entry.date === dateFilter;

      return matchesSearch && matchesCategory && matchesStatus && matchesDate;
    });
  }, [stockReceivedEntries, searchTerm, categoryFilter, statusFilter, dateFilter, medicines]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredEntries.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedEntries = useMemo(() => {
    return filteredEntries.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredEntries, startIndex]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('All');
    setStatusFilter('All');
    setDateFilter('');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Block */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-600">
            <button 
              onClick={() => onNavigate('medicines')}
              className="p-1 hover:bg-slate-100 rounded-lg transition-all text-slate-500 hover:text-slate-800 flex items-center mr-1"
              title="Back to Catalogue"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>
            <h1 className="text-xl font-bold font-sans tracking-tight text-slate-800 flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-600" />
              <span>All Stock Entries Ledger</span>
            </h1>
          </div>
          <p className="text-xs text-slate-500 pl-8">
            Complete database audit log of all received stocks, calculated pricing margins, date histories, and delivery trackings.
          </p>
        </div>

        <button
          onClick={() => onNavigate('medicines')}
          className="px-4 py-2 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-all cursor-pointer flex items-center gap-2 self-start md:self-auto"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Catalogue</span>
        </button>
      </div>

      {/* KPI Stats Widgets Bento Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Value of Goods entered */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
            <Coins className="h-5 w-5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Value Cost Entered</span>
            <span className="block text-sm font-bold text-slate-900 font-mono truncate">
              Rs. {metrics.totalGoodsCostValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
            <span className="block text-[9.5px] text-slate-550">
              Retail: Rs. {metrics.totalGoodsRetailValue.toLocaleString(undefined, { minimumFractionDigits: 1 })}
            </span>
          </div>
        </div>

        {/* KPI 2: Entries Made */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600 shrink-0">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stock Entries Made</span>
            <span className="block text-base font-extrabold text-green-700 font-mono">
              {metrics.entriesMade} <span className="text-xs text-slate-400 font-sans font-normal">items</span>
            </span>
            <span className="block text-[9.5px] text-slate-450 truncate">
              Has active physical stock counts
            </span>
          </div>
        </div>

        {/* KPI 3: Entries Not Made */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stock Entries Pending</span>
            <span className="block text-base font-extrabold text-amber-700 font-mono">
              {metrics.entriesNotMade} <span className="text-xs text-slate-400 font-sans font-normal">items</span>
            </span>
            <span className="block text-[9.5px] text-slate-450 truncate">
              Registered products without stock
            </span>
          </div>
        </div>

        {/* KPI 4: Total Catalog & Packs */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
            <Layers className="h-5 w-5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Catalog Size</span>
            <span className="block text-base font-extrabold text-blue-700 font-mono">
              {metrics.totalCatalogCount} <span className="text-xs text-slate-400 font-sans font-normal">Products</span>
            </span>
            <span className="block text-[9.5px] text-slate-450 truncate">
              Logged {metrics.totalPacks.toLocaleString()} total units
            </span>
          </div>
        </div>

      </div>

      {/* Interactive Filters Panel Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-bold text-xs tracking-wider text-slate-750 uppercase flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <span>Search & Filter Specifications</span>
          </h3>
          <button 
            onClick={handleResetFilters}
            className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Reset All Filters</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Filter 1: Search */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase">Search Item</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="h-3.5 w-3.5" />
              </span>
              <input
                type="text"
                placeholder="Search by name, strength..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Filter 2: Category */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase">Category Group</label>
            <select
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value as MedicineCategory | 'All'); setCurrentPage(1); }}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Filter 3: Stock Status */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase">Stock Registration Status</label>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as 'All' | 'Made' | 'NotMade'); setCurrentPage(1); }}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="All">All Catalog Statuses</option>
              <option value="Made">With Active Stock (Entries Made)</option>
              <option value="NotMade">With Zero Stock (Entries Outstanding)</option>
            </select>
          </div>

          {/* Filter 4: Date */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase">Exact Delivery Date</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
                <Calendar className="h-3.5 w-3.5" />
              </span>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => { setDateFilter(e.target.value); setCurrentPage(1); }}
                className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
              />
            </div>
          </div>

        </div>

      </div>

      {/* History Data Table list */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-55 border-b border-slate-150 text-slate-550 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-4 font-mono">Date</th>
                <th className="py-3.5 px-4">Medicine Item</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4 text-center">Batch Quantity</th>
                <th className="py-3.5 px-4 text-right border-l border-slate-100">Hold Retail</th>
                <th className="py-3.5 px-4 text-right">TP Discount</th>
                <th className="py-3.5 px-4 text-right">Extra Discount</th>
                <th className="py-3.5 px-4 text-right">Calculated Cost</th>
                <th className="py-3.5 px-4 text-right font-semibold text-slate-800 border-l border-slate-100">Total Net Cost</th>
                <th className="py-3.5 px-4 text-center">Expiry</th>
                <th className="py-3.5 px-4 text-center font-bold text-red-650">Rollback</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-650">
              {paginatedEntries.length > 0 ? (
                paginatedEntries.map(entry => {
                  const targetMed = medicines.find(m => m.id === entry.itemId);
                  const isCurrentCatalogStockEmpty = targetMed ? targetMed.quantity === 0 : true;
                  return (
                    <tr key={entry.id} className="hover:bg-slate-50/20">
                      
                      {/* Date */}
                      <td className="py-3.5 px-4 font-mono text-[10.5px] font-semibold text-slate-500">
                        {entry.date}
                      </td>

                      {/* Medicine details */}
                      <td className="py-3.5 px-4">
                        <div className="min-w-[130px]">
                          <span className="font-bold text-slate-850 block">{entry.itemName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {entry.strength || <span className="italic">No specified strength</span>}
                          </span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-medium text-slate-600">
                          {entry.category}
                        </span>
                      </td>

                      {/* Batch quantity */}
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-800">
                        {entry.quantity} packs
                      </td>

                      {/* Hold Retail */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-600 border-l border-slate-100">
                        Rs. {entry.holdPrice.toFixed(2)}
                      </td>

                      {/* TP Discount percent */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-600 text-[11px]">
                        {entry.dpPercent}%
                      </td>

                      {/* Extra discount percent */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-600 text-[11px]">
                        {entry.extraDiscountPercent}%
                      </td>

                      {/* Net purchasing cost each */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-600">
                        Rs. {entry.purchasePrice.toFixed(2)}
                      </td>

                      {/* Net Total cost batch value */}
                      <td className="py-3.5 px-4 text-right font-mono font-extrabold text-emerald-700 bg-emerald-50/15 border-l border-slate-100">
                        Rs. {entry.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>

                      {/* Expiry option date */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2 py-0.5 bg-amber-50 border border-amber-200/60 rounded text-amber-805 font-mono text-[10px]">
                          {entry.expiryDate}
                        </span>
                      </td>

                      {/* Rollback button */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteReceivedEntry(entry)}
                          className="p-1.5 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded-lg justify-center mx-auto cursor-pointer transition-colors"
                          title="Rollback Stock Batch Entry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-350 italic font-semibold">
                    No received stock entries match the selected filters or search queries.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar UI */}
        {totalPages > 1 && (
          <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs font-semibold text-slate-650">
            <span>
              Showing <strong className="text-slate-800">{startIndex + 1}</strong> to <strong className="text-slate-800">{Math.min(startIndex + itemsPerPage, filteredEntries.length)}</strong> of <strong className="text-slate-800">{filteredEntries.length}</strong> logged entries
            </span>
            
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded-xl cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-3">Page {currentPage} of {totalPages}</span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-2 border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded-xl cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
