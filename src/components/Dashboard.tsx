import React from 'react';
import { Medicine, Sale, Supplier } from '../types';
import { TrendingUp, Calendar, AlertTriangle, ChevronRight, Activity, ArrowUpRight, DollarSign, Pill, ShoppingBag, ShieldAlert } from 'lucide-react';

interface DashboardProps {
  medicines: Medicine[];
  sales: Sale[];
  suppliers: Supplier[];
  onNavigate: (page: string) => void;
}

export default function Dashboard({ medicines, sales, suppliers, onNavigate }: DashboardProps) {
  // Today's Date base is June 10, 2026
  const CURRENT_DATE_STR = '2026-06-10';
  const currentInstant = new Date(CURRENT_DATE_STR);

  // Helper: check if a medicine is under minimum stock limit
  const isLowStock = (med: Medicine) => med.quantity <= med.minStockLimit;

  // Helper: check if a medicine expires in less than 6 months (180 days)
  const getDaysRemaining = (expiryStr: string) => {
    const expDate = new Date(expiryStr);
    const diffTime = expDate.getTime() - currentInstant.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const isShortExpiry = (med: Medicine) => {
    const days = getDaysRemaining(med.expiryDate);
    return days <= 183 && days > 0; // expires in <= 6 months, not yet expired
  };

  // 1. Calculations for Cards:
  // Today's Sales
  const todaySalesList = sales.filter(s => s.date.startsWith(CURRENT_DATE_STR));
  const todaySalesTotal = todaySalesList.reduce((sum, s) => sum + s.grandTotal, 0);
  const todayProfitTotal = todaySalesList.reduce((sum, s) => sum + s.profit, 0);
  const todayItemsSold = todaySalesList.reduce((sum, s) => {
    return sum + s.items.reduce((totalQty, item) => totalQty + item.quantity, 0);
  }, 0);

  // Short Expiry Count
  const shortExpiryCount = medicines.filter(isShortExpiry).length;

  // Low Stock Count
  const lowStockCount = medicines.filter(isLowStock).length;

  // 2. Display Tables:
  // Latest Short Expiry (max 5)
  const shortExpiryMedicines = medicines
    .filter(isShortExpiry)
    .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime())
    .slice(0, 5);

  // Latest Low Stock (max 5)
  const lowStockMedicines = medicines
    .filter(isLowStock)
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 5);

  const getRemainingMonthsText = (expiryStr: string) => {
    const days = getDaysRemaining(expiryStr);
    if (days <= 0) return 'Expired';
    const months = Math.floor(days / 30);
    const extraDays = days % 30;
    if (months > 0) {
      return `${months}m ${extraDays}d (${days} days)`;
    }
    return `${days} days`;
  };

  return (
    <div className="space-y-6">
      {/* Visual greeting line in Pakistan standard Time context */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">Operational Dashboard</h1>
          <p className="text-xs text-slate-500 mt-1">
            Realtime metrics for Shifa Pharmacy • Local Timezone: <span className="font-semibold text-emerald-600">Asia/Karachi</span>
          </p>
        </div>
        <div className="flex items-center gap-3 bg-emerald-50 text-emerald-800 px-4 py-2 rounded-xl text-xs font-medium border border-emerald-100 shrink-0">
          <Calendar className="h-4 w-4" />
          <span>June 10, 2026 (PKT Standard)</span>
        </div>
      </div>

      {/* Analytics Cards Grid */}
      <div id="analytics-cards" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Today's Sales */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-full -mr-6 -mt-6 transition-all" />
          
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Today's Revenue</span>
              <div className="p-2 bg-emerald-50 rounded-xl">
                <TrendingUp className="h-5 w-5 text-emerald-600" />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-3xl font-bold text-slate-800 tracking-tight font-mono">
                  Rs. {todaySalesTotal.toLocaleString()}
                </span>
                <span className="block text-xs text-slate-400 mt-0.5">Total Sales Today</span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <div>
                  <span className="text-sm font-semibold text-emerald-600 font-mono">
                    Rs. {todayProfitTotal.toLocaleString()}
                  </span>
                  <p className="text-[10px] text-slate-400">Net Profit</p>
                </div>
                <div>
                  <span className="text-sm font-semibold text-slate-700 font-mono">
                    {todayItemsSold} Items
                  </span>
                  <p className="text-[10px] text-slate-400">Medicines Sold</p>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('reports')}
            className="mt-5 w-full flex items-center justify-center gap-1.5 py-1.5 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-xs font-semibold text-slate-600 rounded-xl transition-all cursor-pointer"
          >
            <span>View All Sales Report</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Card 2: Short Expiry alert */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full -mr-6 -mt-6 transition-all" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Short Expiry (6M)</span>
              <div className={`p-2 rounded-xl ${shortExpiryCount > 0 ? 'bg-amber-50' : 'bg-slate-50'}`}>
                <Calendar className={`h-5 w-5 ${shortExpiryCount > 0 ? 'text-amber-600' : 'text-slate-400'}`} />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <span className={`text-3xl font-bold tracking-tight font-mono ${shortExpiryCount > 0 ? 'text-amber-600' : 'text-slate-700'}`}>
                  {shortExpiryCount}
                </span>
                <span className="block text-xs text-slate-400 mt-0.5">Medicines expiring in next 6 Months</span>
              </div>
              
              <div className="bg-amber-50/50 border border-amber-100/50 rounded-xl p-2.5 text-[11px] text-amber-800 leading-relaxed">
                {shortExpiryCount > 0 
                  ? `${shortExpiryCount} active medicines require promotional sales or return-to-supplier stock audits.`
                  : 'All medicines in stock have secure shelf-life durations beyond 6 months.'
                }
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('expiry')}
            className="mt-5 w-full flex items-center justify-center gap-1.5 py-1.5 bg-slate-50 hover:bg-amber-50 hover:text-amber-700 text-xs font-semibold text-slate-600 rounded-xl transition-all cursor-pointer"
          >
            <span>Audit Shelf Life Alerts</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Card 3: Low Stock alert */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full -mr-6 -mt-6 transition-all" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Low Stock Alerts</span>
              <div className={`p-2 rounded-xl ${lowStockCount > 0 ? 'bg-red-50' : 'bg-slate-50'}`}>
                <AlertTriangle className={`h-5 w-5 ${lowStockCount > 0 ? 'text-red-500' : 'text-slate-400'}`} />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <span className={`text-3xl font-bold tracking-tight font-mono ${lowStockCount > 0 ? 'text-red-600' : 'text-slate-700'}`}>
                  {lowStockCount}
                </span>
                <span className="block text-xs text-slate-400 mt-0.5">Items reached threshold limit</span>
              </div>

              <div className="bg-red-50/50 border border-red-100/50 rounded-xl p-2.5 text-[11px] text-red-800 leading-relaxed">
                {lowStockCount > 0
                  ? `${lowStockCount} products are running critically low. Purchase inventory immediately.`
                  : 'Inventory levels are robust. Zero medicines under the safety minimum threshold.'
                }
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('lowstock')}
            className="mt-5 w-full flex items-center justify-center gap-1.5 py-1.5 bg-slate-50 hover:bg-red-50 hover:text-red-700 text-xs font-semibold text-slate-600 rounded-xl transition-all cursor-pointer"
          >
            <span>Review Reorder List</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Two Grid Layout for Latest Activities */}
      <div id="latest-activities" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Latest Short Expiry Table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-amber-500" />
              <h3 className="font-bold text-slate-800 text-sm">Critical Short Expiry</h3>
              <span className="px-2 py-0.5 bg-amber-50 rounded-full text-[10px] font-bold text-amber-700">
                Top 5 soonest
              </span>
            </div>
            <button
              onClick={() => onNavigate('expiry')}
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5 cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Medicine Name</th>
                  <th className="py-2.5 px-2">Batch No</th>
                  <th className="py-2.5 px-2 text-right">Expiry Date</th>
                  <th className="py-2.5 px-3 text-right">Remaining time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {shortExpiryMedicines.length > 0 ? (
                  shortExpiryMedicines.map((med) => (
                    <tr key={med.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3 font-medium text-slate-800 max-w-[150px] truncate" title={med.name}>
                        {med.name}
                      </td>
                      <td className="py-3 px-2 font-mono text-[11px]">
                        {med.batchNumber}
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-[11px] text-amber-700">
                        {med.expiryDate}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="px-2 py-0.5 bg-amber-55 text-amber-700 rounded text-[10px] font-medium border border-amber-100">
                          {getRemainingMonthsText(med.expiryDate)}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      Great! No short expiry medicines found in stock.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Latest Low Stock Table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <h3 className="font-bold text-slate-800 text-sm">Critical Stock Alert</h3>
              <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-[10px] font-bold">
                Reorder list
              </span>
            </div>
            <button
              onClick={() => onNavigate('lowstock')}
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5 cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Medicine Name</th>
                  <th className="py-2.5 px-2">Brand Location</th>
                  <th className="py-2.5 px-2 text-center">Safety Target</th>
                  <th className="py-2.5 px-3 text-right">Current Available</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {lowStockMedicines.length > 0 ? (
                  lowStockMedicines.map((med) => (
                    <tr key={med.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3 font-medium text-slate-800 max-w-[150px] truncate" title={med.name}>
                        {med.name}
                      </td>
                      <td className="py-3 px-2 text-[11px] text-slate-400">
                        {med.brandName} • <span className="font-mono text-slate-500">{med.rackLocation}</span>
                      </td>
                      <td className="py-3 px-2 text-center font-mono">
                        {med.minStockLimit} units
                      </td>
                      <td className="py-3 px-3 text-right font-semibold font-mono text-red-600">
                        {med.quantity} left
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      Great! All inventories have healthy stock levels.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
