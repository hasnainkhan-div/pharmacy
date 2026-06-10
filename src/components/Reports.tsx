import React, { useState } from 'react';
import { Sale } from '../types';
import { Calendar, DollarSign, Printer, FileDown, ArrowUpRight, Filter, TrendingUp, RefreshCw } from 'lucide-react';

interface ReportsProps {
  sales: Sale[];
  onAddActivity: (action: string, details: string) => void;
}

export default function Reports({ sales, onAddActivity }: ReportsProps) {
  const [activeTab, setActiveTab] = useState<'daily' | 'monthly' | 'yearly'>('daily');
  const [startDateStr, setStartDateStr] = useState('');
  const [endDateStr, setEndDateStr] = useState('');

  // 1. Filter Sales by selected raw dates if daily tab is chosen
  const getFilteredSales = () => {
    return sales.filter(sale => {
      const saleDateString = sale.date.slice(0, 10); // 'YYYY-MM-DD'
      if (startDateStr && saleDateString < startDateStr) return false;
      if (endDateStr && saleDateString > endDateStr) return false;
      return true;
    });
  };

  const workingSales = getFilteredSales();

  // Cumulative Metrics Box
  const totalRevenue = workingSales.reduce((sum, s) => sum + s.grandTotal, 0);
  const totalProfit = workingSales.reduce((sum, s) => sum + s.profit, 0);
  const totalQuantity = workingSales.reduce((sum, s) => {
    return sum + s.items.reduce((acc, item) => acc + item.quantity, 0);
  }, 0);

  // Group by Days (Daily Aggregations)
  const getDailyReport = () => {
    const dailyMap: { [date: string]: { sales: number; profit: number; qty: number } } = {};
    
    workingSales.forEach(s => {
      const d = s.date.slice(0, 10);
      const itemsCount = s.items.reduce((acc, item) => acc + item.quantity, 0);
      if (!dailyMap[d]) {
        dailyMap[d] = { sales: 0, profit: 0, qty: 0 };
      }
      dailyMap[d].sales += s.grandTotal;
      dailyMap[d].profit += s.profit;
      dailyMap[d].qty += itemsCount;
    });

    return Object.keys(dailyMap)
      .sort((a, b) => b.localeCompare(a)) // show newest first
      .map(date => ({
        date,
        totalSales: dailyMap[date].sales,
        totalProfit: dailyMap[date].profit,
        totalQty: dailyMap[date].qty
      }));
  };

  // Group by Months (Monthly Aggregations)
  const getMonthlyReport = () => {
    const monthlyMap: { [month: string]: { sales: number; profit: number } } = {};
    
    sales.forEach(s => {
      const m = s.date.slice(0, 7); // 'YYYY-MM'
      if (!monthlyMap[m]) {
        monthlyMap[m] = { sales: 0, profit: 0 };
      }
      monthlyMap[m].sales += s.grandTotal;
      monthlyMap[m].profit += s.profit;
    });

    return Object.keys(monthlyMap)
      .sort((a, b) => b.localeCompare(a))
      .map(month => ({
        month,
        totalSales: monthlyMap[month].sales,
        totalProfit: monthlyMap[month].profit
      }));
  };

  // Group by Years (Yearly Aggregations)
  const getYearlyReport = () => {
    const yearlyMap: { [year: string]: { sales: number; profit: number } } = {};
    
    sales.forEach(s => {
      const y = s.date.slice(0, 4); // 'YYYY'
      if (!yearlyMap[y]) {
        yearlyMap[y] = { sales: 0, profit: 0 };
      }
      yearlyMap[y].sales += s.grandTotal;
      yearlyMap[y].profit += s.profit;
    });

    return Object.keys(yearlyMap)
      .sort((a, b) => b.localeCompare(a))
      .map(year => ({
        year,
        totalSales: yearlyMap[year].sales,
        totalProfit: yearlyMap[year].profit
      }));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    let filename = "";

    if (activeTab === 'daily') {
      const data = getDailyReport();
      const headers = ['Date', 'Total Sales (PKR)', 'Total Profit (PKR)', 'Medicines SoldUnits'];
      const rows = data.map(r => [r.date, r.totalSales, r.totalProfit, r.totalQty]);
      csvContent += [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      filename = "Daily_Sales_Revenue_Report.csv";
    } else if (activeTab === 'monthly') {
      const data = getMonthlyReport();
      const headers = ['Month', 'Total Sales (PKR)', 'Total Profit (PKR)'];
      const rows = data.map(r => [r.month, r.totalSales, r.totalProfit]);
      csvContent += [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      filename = "Monthly_Sales_Revenue_Report.csv";
    } else {
      const data = getYearlyReport();
      const headers = ['Year', 'Total Sales (PKR)', 'Total Profit (PKR)'];
      const rows = data.map(r => [r.year, r.totalSales, r.totalProfit]);
      csvContent += [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      filename = "Yearly_Sales_Revenue_Report.csv";
    }

    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onAddActivity('Excel Export', `Downloaded financial report spreadsheet: "${filename}"`);
  };

  const handleResetFilters = () => {
    setStartDateStr('');
    setEndDateStr('');
  };

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm no-print">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">Financial Reports & Profits</h1>
          <p className="text-xs text-slate-500 mt-1">
            Analyze daily cash draws, monthly profit margins and tax tallies in PKR currency.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print Report</span>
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

      {/* Print only header */}
      <div className="hidden print-only text-center mb-6">
        <h2 className="text-lg font-bold">SHIFA PHARMACY - INCOME LEDGER REPORT</h2>
        <p className="text-xs uppercase tracking-wide">Category Tab: {activeTab} Records</p>
        <p className="text-[10px] text-slate-400 mt-1">Printed on: June 10, 2026</p>
      </div>

      {/* Date Filters block, only useful in Daily view */}
      {activeTab === 'daily' && (
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3.5 no-print">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-emerald-600" />
            <span>Date Range Filtering</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">Start Date</label>
              <input
                type="date"
                value={startDateStr}
                onChange={(e) => setStartDateStr(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">End Date</label>
              <input
                type="date"
                value={endDateStr}
                onChange={(e) => setEndDateStr(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            {/* Reset buttons */}
            <button
              onClick={handleResetFilters}
              disabled={!startDateStr && !endDateStr}
              className={`py-1.5 text-xs font-semibold rounded-lg border text-center transition-all cursor-pointer ${startDateStr || endDateStr ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200' : 'bg-slate-50 hover:bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed'}`}
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}

      {/* Consolidated Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-50 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 shrink-0">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Period Sales</span>
            <span className="text-xl font-bold font-mono tracking-tight text-slate-800">
              Rs. {totalRevenue.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Aggregate values collected</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-50 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-teal-50 rounded-xl text-teal-600 shrink-0">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Period Margin/Profit</span>
            <span className="text-xl font-bold font-mono tracking-tight text-emerald-600">
              Rs. {totalProfit.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Sale markup minus custom discount</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-50 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-slate-55 rounded-xl text-slate-600 shrink-0 bg-slate-100">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Unit drugs dispersed</span>
            <span className="text-xl font-bold font-mono tracking-tight text-slate-800">
              {totalQuantity.toLocaleString()} packs
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Overall sold units</span>
          </div>
        </div>
      </div>

      {/* Reports Display Section */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden space-y-4">
        {/* Toggle tabs */}
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-100 flex items-center justify-between no-print">
          <div className="flex bg-slate-200/50 p-1 rounded-xl">
            {(['daily', 'monthly', 'yearly'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer uppercase tracking-wider ${activeTab === tab ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                {tab} Reports
              </button>
            ))}
          </div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            {workingSales.length} Invoices Found
          </span>
        </div>

        {/* Dynamic Table Body */}
        <div className="overflow-x-auto p-2 pt-0">
          {activeTab === 'daily' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Sales Date</th>
                  <th className="py-3 px-3 text-right">Gross Total Revenue</th>
                  <th className="py-3 px-3 text-right">Net Extracted Profits</th>
                  <th className="py-3 px-3 text-center">Medicines Dispensed Units</th>
                  <th className="py-3 px-4 text-center">Efficiency KPI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {getDailyReport().length > 0 ? (
                  getDailyReport().map((row) => {
                    const marginPercent = ((row.totalProfit / row.totalSales) * 100).toFixed(1);
                    return (
                      <tr key={row.date} className="hover:bg-slate-50/20">
                        <td className="py-3.5 px-4 font-bold font-mono text-slate-800">
                          {row.date}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-800">
                          Rs. {row.totalSales.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-emerald-600">
                          Rs. {row.totalProfit.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono">
                          {row.totalQty} units
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded font-bold text-[10px] border border-emerald-100">
                            {marginPercent}% Margin
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No matching sales activities captured inside this date range.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'monthly' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Consolidated Month</th>
                  <th className="py-3 px-3 text-right">Gross Total Revenue</th>
                  <th className="py-3 px-3 text-right">Net Extracted Profits</th>
                  <th className="py-3 px-4 text-center font-mono">Profit Margin Yield</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-605">
                {getMonthlyReport().length > 0 ? (
                  getMonthlyReport().map((row) => {
                    const yieldPercent = ((row.totalProfit / row.totalSales) * 100).toFixed(1);
                    return (
                      <tr key={row.month} className="hover:bg-slate-50/20">
                        <td className="py-3.5 px-4 font-bold font-mono text-slate-800">
                          {row.month}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono font-bold text-slate-808">
                          Rs. {row.totalSales.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono font-bold text-emerald-600">
                          Rs. {row.totalProfit.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2 py-0.5 bg-teal-50 text-teal-800 border border-teal-100 rounded font-bold">
                            {yieldPercent}% Profit Yield
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400">
                      No sales recorded yet. Save invoices at checkout POS.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'yearly' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Fiscal Year</th>
                  <th className="py-3 px-3 text-right">Gross Total Capital Receipts</th>
                  <th className="py-3 px-3 text-right">Calculated Profit Margins</th>
                  <th className="py-3 px-4 text-center">Gross Markup Ratio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-605">
                {getYearlyReport().length > 0 ? (
                  getYearlyReport().map((row) => {
                    const yieldRatio = ((row.totalProfit / row.totalSales) * 100).toFixed(1);
                    return (
                      <tr key={row.year} className="hover:bg-slate-50/15">
                        <td className="py-3.5 px-4 font-black font-mono text-slate-800">
                          {row.year}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-800">
                          Rs. {row.totalSales.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-emerald-700">
                          Rs. {row.totalProfit.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded font-semibold border border-emerald-100 text-[10px]">
                            Ratio: {yieldRatio}%
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400">
                      No reports generated.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
}
