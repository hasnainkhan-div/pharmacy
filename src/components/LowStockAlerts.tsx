import React, { useState } from 'react';
import { Medicine, MedicineCategory, Supplier } from '../types';
import { AlertCircle, Search, Printer, FileDown, Layers, HelpCircle, ChevronRight, Activity } from 'lucide-react';

interface LowStockProps {
  medicines: Medicine[];
  suppliers: Supplier[];
  onAddActivity: (action: string, details: string) => void;
  onNavigate: (page: string) => void;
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

export default function LowStockAlerts({ medicines, suppliers, onAddActivity, onNavigate }: LowStockProps) {
  // Input queries
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<MedicineCategory | 'All'>('All');

  // Pagination parameters (10 per page as per spec!)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Check condition
  const isLowStock = (med: Medicine) => med.quantity <= med.minStockLimit;

  const lowStockMedicines = medicines.filter(med => {
    if (!isLowStock(med)) return false;

    const matchesSearch = 
      med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      med.genericName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      med.brandName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === 'All' || med.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // Pages calculations
  const totalPages = Math.ceil(lowStockMedicines.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMedicines = lowStockMedicines.slice(startIndex, startIndex + itemsPerPage);

  // Helper helper
  const getSupplierName = (supId: string) => {
    return suppliers.find(s => s.id === supId)?.name || 'General Distributor';
  };

  // CSV Exporter (Excel simulation)
  const handleExportCSV = () => {
    if (lowStockMedicines.length === 0) {
      alert('No reorder items to export!');
      return;
    }

    // Assemble CSV content
    const headers = ['Medicine ID', 'Medicine Name', 'Generic Name', 'Brand Partner', 'Category', 'Current Stock', 'Min Stock Limit', 'Supplier Contact'];
    const rows = lowStockMedicines.map(med => [
      med.id,
      med.name,
      med.genericName,
      med.brandName,
      med.category,
      med.quantity,
      med.minStockLimit,
      getSupplierName(med.supplierId)
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Low_Stock_Alerts_Report_PK.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onAddActivity('Excel Export', `Exported low stock alert checklist CSV with ${lowStockMedicines.length} entries.`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm no-print">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <AlertCircle className="h-5.5 w-5.5 text-red-500" />
            <span>Low Stock Alerts</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Medicines that have reached or dropped below their minimum stock limits. Reorder from partners soon.
          </p>
        </div>
        
        {/* Buttons */}
        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print List</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <FileDown className="h-4 w-4" />
            <span>Export CSV / Excel</span>
          </button>
        </div>
      </div>

      {/* Branded print header, invisible on screen */}
      <div className="hidden print-only text-center mb-6">
        <h2 className="text-lg font-bold">SHIFA PHARMACY & WELLNESS STORE</h2>
        <p className="text-xs">Critically Low Stock Inventory Audit Report</p>
        <p className="text-[10px] text-slate-400 mt-1">Generated: June 10, 2026 • Karachi Standard Time</p>
      </div>

      {/* Filtering board */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4 no-print">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          {/* Keyword Search */}
          <div className="md:col-span-8 relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Search className="h-4.5 w-4.5" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              placeholder="Filter reorder items by Name, Formula, Brand..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Category Dropdowns */}
          <div className="md:col-span-4 flex items-center gap-2">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider shrink-0">Category</span>
            <select
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value as MedicineCategory | 'All'); setCurrentPage(1); }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main low stock table lists */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Medicine Name</th>
                <th className="py-3 px-3">Manufacturer Partner</th>
                <th className="py-3 px-2">Generic Formula</th>
                <th className="py-3 px-2 text-center">Batch Number</th>
                <th className="py-3 px-2 text-center">Rack Location</th>
                <th className="py-3 px-2 text-right">Unit Price</th>
                <th className="py-3 px-2 text-center">Current Stock</th>
                <th className="py-3 px-2 text-center">Threshold limit</th>
                <th className="py-3 px-4 text-center">Alert Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {paginatedMedicines.length > 0 ? (
                paginatedMedicines.map((med) => {
                  const criticalLevel = med.quantity === 0;
                  return (
                    <tr key={med.id} className="hover:bg-slate-51/25">
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        {med.name}
                      </td>
                      <td className="py-3.5 px-3">
                        {med.brandName}
                      </td>
                      <td className="py-3.5 px-2 text-slate-400 italic">
                        {med.genericName}
                      </td>
                      <td className="py-3.5 px-2 text-center font-mono text-[11px]">
                        {med.batchNumber}
                      </td>
                      <td className="py-3.5 px-2 text-center font-mono">
                        {med.rackLocation}
                      </td>
                      <td className="py-3.5 px-2 text-right font-mono font-medium text-slate-800">
                        Rs. {med.salePrice.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-2 text-center">
                        <span className={`inline-block px-2.2 py-0.5 rounded text-[10px] font-bold font-mono ${criticalLevel ? 'bg-red-100 text-red-700' : 'bg-red-50 text-red-650'}`}>
                          {med.quantity} unit
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-center font-mono text-slate-500">
                        {med.minStockLimit} unit
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold ${criticalLevel ? 'bg-red-700 text-white font-black' : 'bg-red-100 text-red-700 font-bold uppercase'}`}>
                          {criticalLevel ? 'SOLD OUT' : 'CRITICAL STOCK'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400 text-xs">
                    Amazing! No low stock alert items found. Your pharmacy shelves are fully loaded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginations footer block */}
        {totalPages > 1 && (
          <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-650 bg-slate-50/50 no-print">
            <span>
              Showing <strong className="text-slate-800">{startIndex + 1}</strong> to <strong className="text-slate-800">{Math.min(startIndex + itemsPerPage, lowStockMedicines.length)}</strong> of <strong className="text-slate-800">{lowStockMedicines.length}</strong> alerts
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${currentPage === 1 ? 'border-slate-100 text-slate-300' : 'border-slate-200 text-slate-600 hover:bg-white bg-slate-50'}`}
              >
                Previous
              </button>
              <span className="text-slate-500 font-semibold font-mono">Page {currentPage} of {totalPages}</span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${currentPage === totalPages ? 'border-slate-100 text-slate-300' : 'border-slate-200 text-slate-600 hover:bg-white bg-slate-50'}`}
              >
                Next
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Stock Purchase shortcut help box, only shown when items exist */}
      {lowStockMedicines.length > 0 && (
        <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 shadow-md no-print">
          <div className="space-y-1">
            <h4 className="font-bold text-sm">Need to refill your warehouse stocks?</h4>
            <p className="text-slate-400 text-xs">Directly purchase inventory assets under the Stock Purchase module to reorder from GSK, Searle or Abbott.</p>
          </div>
          <button
            onClick={() => onNavigate('purchases')}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-sm shrink-0"
          >
            Go to Stock Purchase
          </button>
        </div>
      )}

    </div>
  );
}
