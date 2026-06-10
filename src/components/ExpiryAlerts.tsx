import React, { useState } from 'react';
import { Medicine, Supplier } from '../types';
import { CalendarRange, Search, Printer, FileDown, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';

interface ExpiryProps {
  medicines: Medicine[];
  suppliers: Supplier[];
  onAddActivity: (action: string, details: string) => void;
}

export default function ExpiryAlerts({ medicines, suppliers, onAddActivity }: ExpiryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Base simulation timestamp: June 10, 2026
  const SIM_CURRENT_DATE = new Date('2026-06-10');

  // Calculates days remaining
  const getDaysRemaining = (expiryStr: string) => {
    const expDate = new Date(expiryStr);
    const diffTime = expDate.getTime() - SIM_CURRENT_DATE.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Check if expiring in <= 183 days and not already expired
  const isExpiringSoon = (med: Medicine) => {
    const days = getDaysRemaining(med.expiryDate);
    return days <= 183 && days > 0;
  };

  const filteredMedicines = medicines.filter(med => {
    if (!isExpiringSoon(med)) return false;

    return (
      med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      med.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      med.genericName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  // Pages
  const totalPages = Math.ceil(filteredMedicines.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMedicines = filteredMedicines.slice(startIndex, startIndex + itemsPerPage);

  const getDaysRemainingText = (days: number) => {
    if (days <= 0) return 'Expired';
    const months = Math.floor(days / 30.4);
    const remainingDays = Math.ceil(days % 30.4);
    if (months > 0) {
      return `${months}m ${remainingDays}d (${days} days)`;
    }
    return `${days} days`;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (filteredMedicines.length === 0) {
      alert('No expiry items currently listed to export!');
      return;
    }

    const headers = ['Medicine Name', 'Formula', 'Batch Number', 'Rack Location', 'Expiry Date', 'Days Left'];
    const rows = filteredMedicines.map(med => {
      const days = getDaysRemaining(med.expiryDate);
      return [
        med.name,
        med.genericName,
        med.batchNumber,
        med.rackLocation,
        med.expiryDate,
        days
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');

    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'Pharmacy_Expiry_Alerts_Report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onAddActivity('Excel Export', `Exported short expiry reports containing ${filteredMedicines.length} entries.`);
  };

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm no-print">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <CalendarRange className="h-5.5 w-5.5 text-amber-500" />
            <span>Expiry Alerts</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Stocks with remaining shelf-life of less than 6 months (180 days). Offer discounts or trigger returns.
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
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Hidden print header */}
      <div className="hidden print-only text-center mb-6">
        <h2 className="text-lg font-bold">SHIFA PHARMACY & WELLNESS STORE</h2>
        <p className="text-xs">Pharmacy Stock Shelf-Life Expiry Audit Report</p>
        <p className="text-[10px] text-slate-400 mt-1">Simulation Date Basis: June 10, 2026 • Karachi, Pakistan</p>
      </div>

      {/* Control Search bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative no-print">
        <span className="absolute inset-y-0 left-0 flex items-center pl-8 text-slate-400">
          <Search className="h-4.5 w-4.5" />
        </span>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          placeholder="Filter expiration register by Medicine Name, Generic Formula or Batch..."
          className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Medicine Name</th>
                <th className="py-3 px-3">Sub-Category</th>
                <th className="py-3 px-2">Generic Formula</th>
                <th className="py-3 px-2 text-center">Batch Number</th>
                <th className="py-3 px-2 text-center">Rack Shelf</th>
                <th className="py-3 px-2 text-right">Stock Quantity</th>
                <th className="py-3 px-2 text-center">Expiry Date</th>
                <th className="py-3 px-4 text-right">Days Remaining</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {paginatedMedicines.length > 0 ? (
                paginatedMedicines.map((med) => {
                  const days = getDaysRemaining(med.expiryDate);
                  const isUltraCritical = days <= 30; // less than 1 month left!

                  return (
                    <tr key={med.id} className="hover:bg-slate-50/25">
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        {med.name}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-605 rounded text-[10px]">
                          {med.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-slate-400 italic">
                        {med.genericName}
                      </td>
                      <td className="py-3.5 px-2 text-center font-mono text-[11px] font-medium">
                        {med.batchNumber}
                      </td>
                      <td className="py-3.5 text-center font-mono text-slate-500">
                        {med.rackLocation}
                      </td>
                      <td className="py-3.5 px-2 text-right font-mono font-medium">
                        {med.quantity} packs
                      </td>
                      <td className="py-3.5 px-2 text-center font-mono text-[11px] font-bold text-amber-700">
                        {med.expiryDate}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className={`inline-block px-2.2 py-0.5 rounded text-[10px] font-mono font-bold ${isUltraCritical ? 'bg-red-100 text-red-700 font-extrabold animate-pulse' : 'bg-amber-100 text-amber-700'}`}>
                          {getDaysRemainingText(days)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                    Amazing! No close expiration alerts found in stock database inside 6 months.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginator footer */}
        {totalPages > 1 && (
          <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-650 bg-slate-50/50 no-print">
            <span>
              Showing <strong className="text-slate-800">{startIndex + 1}</strong> to <strong className="text-slate-800">{Math.min(startIndex + itemsPerPage, filteredMedicines.length)}</strong> of <strong className="text-slate-800">{filteredMedicines.length}</strong> alerts
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${currentPage === 1 ? 'border-slate-100 text-slate-300 bg-slate-50/20' : 'border-slate-200 text-slate-600 hover:bg-white bg-slate-50'}`}
              >
                Previous
              </button>
              <span className="text-slate-500 font-semibold font-mono">Page {currentPage} of {totalPages}</span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${currentPage === totalPages ? 'border-slate-105 text-slate-300' : 'border-slate-200 text-slate-600 hover:bg-white bg-slate-50'}`}
              >
                Next
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Operational advice */}
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-150/40 text-slate-500 text-xs leading-relaxed space-y-2 no-print">
        <h4 className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Audits & Clearance Recommendation</h4>
        <p>In accordance with Drug Regulatory guidelines, store clerks should regularly inspect sub-30-day items and move them to isolated disposal chests if expired. Under-6-month medical assets can be assigned localized custom promotional discounts in the checkout terminal POS to expedite sales clearing.</p>
      </div>

    </div>
  );
}
