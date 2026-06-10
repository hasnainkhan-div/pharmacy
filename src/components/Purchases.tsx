import React, { useState, useEffect } from 'react';
import { Medicine, Supplier, StockPurchase } from '../types';
import { Truck, Search, PlusCircle, Calendar, DollarSign, Layers, Landmark, HelpCircle, ClipboardCheck, ArrowDownLeft } from 'lucide-react';

interface PurchasesProps {
  medicines: Medicine[];
  suppliers: Supplier[];
  purchases: StockPurchase[];
  onAddPurchase: (purchase: StockPurchase) => void;
  onUpdateMedicineInventory: (medId: string, addedQty: number, nextCost: number) => void;
  onAddActivity: (action: string, details: string) => void;
}

export default function Purchases({ medicines, suppliers, purchases, onAddPurchase, onUpdateMedicineInventory, onAddActivity }: PurchasesProps) {
  // Inputs fields
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [selectedMedicineId, setSelectedMedicineId] = useState('');
  const [purchaseQty, setPurchaseQty] = useState<number>(0);
  const [purchasePriceVal, setPurchasePriceVal] = useState<number>(0);
  const [supInvoiceNumber, setSupInvoiceNumber] = useState('');
  
  // Alerts
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-populated values on selection
  useEffect(() => {
    if (suppliers.length > 0 && !selectedSupplierId) {
      setSelectedSupplierId(suppliers[0].id);
    }
  }, [suppliers]);

  // filter medicines supplied by selected distributor to keep database consistent
  const activeSupplierMedicines = medicines.filter(m => m.supplierId === selectedSupplierId);

  useEffect(() => {
    // Automatically select first medicine
    if (activeSupplierMedicines.length > 0) {
      setSelectedMedicineId(activeSupplierMedicines[0].id);
      setPurchasePriceVal(activeSupplierMedicines[0].purchasePrice);
    } else {
      setSelectedMedicineId('');
      setPurchasePriceVal(0);
    }
  }, [selectedSupplierId, medicines]);

  useEffect(() => {
    // Sync current purchase price
    const currentMed = medicines.find(m => m.id === selectedMedicineId);
    if (currentMed) {
      setPurchasePriceVal(currentMed.purchasePrice);
    }
  }, [selectedMedicineId, medicines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!selectedSupplierId) {
      setErrorMsg('Choose a supplier vendor channel.');
      return;
    }
    if (!selectedMedicineId) {
      setErrorMsg('Select a target drug file. If your current supplier distributes zero products, create/assign the medicine file first in the Medicines tab.');
      return;
    }
    if (purchaseQty <= 0) {
      setErrorMsg('Purchase quantity must be positive.');
      return;
    }
    if (purchasePriceVal <= 0) {
      setErrorMsg('Purchase cost per pack must be positive.');
      return;
    }
    if (!supInvoiceNumber.trim()) {
      setErrorMsg('Distributor Invoice trace number is mandatory.');
      return;
    }

    const selectedMedicine = medicines.find(m => m.id === selectedMedicineId)!;

    const newPurchase: StockPurchase = {
      id: `purch-${Date.now()}`,
      purchaseInvoiceNumber: supInvoiceNumber.trim(),
      supplierId: selectedSupplierId,
      medicineId: selectedMedicineId,
      quantity: purchaseQty,
      purchasePrice: purchasePriceVal,
      date: new Date().toISOString()
    };

    // 1. Submit purchase logs
    onAddPurchase(newPurchase);

    // 2. Increment stock quantities & refresh purchase price
    onUpdateMedicineInventory(selectedMedicineId, purchaseQty, purchasePriceVal);

    // 3. Log
    onAddActivity(
      'Stock Refilled',
      `Procured ${purchaseQty} packs of "${selectedMedicine.name}" from supplier. Cost: Rs. ${purchasePriceVal} each. Invoice: ${supInvoiceNumber}.`
    );

    // Clean fields
    setPurchaseQty(0);
    setSupInvoiceNumber('');
    setSuccessMsg(`Stock Refilled! Added ${purchaseQty} packages of ${selectedMedicine.name} to warehouse shelves.`);
  };

  const getSupplierName = (id: string) => suppliers.find(s => s.id === id)?.name || 'Generic Wholesaler';
  const getMedicineName = (id: string) => medicines.find(m => m.id === id)?.name || 'Removed medication';

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <h1 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
          <Truck className="h-5.5 w-5.5 text-emerald-600" />
          <span>Procurement & Stock Refills</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Record batch purchases from suppliers. Quantities automatically increment active store assets.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Form: Refill Input */}
        <div className="lg:col-span-5">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-100 pb-2">
              <PlusCircle className="h-4.5 w-4.5 text-emerald-600" />
              <span>Record Stock Acquisition</span>
            </h3>

            {successMsg && (
              <div className="p-3.5 bg-green-50 border border-green-200 text-green-800 text-xs rounded-xl">
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
              {/* Select Supplier */}
              <div>
                <label className="block text-slate-530 mb-1.5 uppercase font-bold text-[10px] tracking-wider">
                  Distributor Group (Supplier)
                </label>
                <select
                  value={selectedSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {suppliers.map(sup => (
                    <option key={sup.id} value={sup.id}>{sup.name}</option>
                  ))}
                </select>
              </div>

              {/* Select Medicine */}
              <div>
                <label className="block text-slate-530 mb-1.5 uppercase font-bold text-[10px] tracking-wider flex justify-between">
                  <span>Product Medicine Name</span>
                  <span className="text-slate-400 lowercase italic">Distributed list</span>
                </label>
                {activeSupplierMedicines.length > 0 ? (
                  <select
                    value={selectedMedicineId}
                    onChange={(e) => setSelectedMedicineId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    {activeSupplierMedicines.map(med => (
                      <option key={med.id} value={med.id}>
                        {med.name} (Current Stock: {med.quantity} packs)
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 text-slate-400 bg-slate-50 border border-dashed rounded-xl leading-relaxed">
                    No active medicines cataloged for this supplier!
                  </div>
                )}
              </div>

              {/* Enter Quantity and Price */}
              <div className="grid grid-cols-2 gap-3 pb-1">
                <div>
                  <label className="block text-slate-530 mb-1.5 uppercase font-bold text-[10px] tracking-wider">
                    Procured Quantity (Packs)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={purchaseQty || ''}
                    onChange={(e) => setPurchaseQty(Math.max(0, parseInt(e.target.value) || 0))}
                    placeholder="e.g. 50"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-530 mb-1.5 uppercase font-bold text-[10px] tracking-wider">
                    Purchase Price per Pack
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={purchasePriceVal || ''}
                    onChange={(e) => setPurchasePriceVal(Math.max(0, parseFloat(e.target.value) || 0))}
                    placeholder="e.g. 15.00"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Invoice Trace number */}
              <div>
                <label className="block text-slate-530 mb-1.5 uppercase font-bold text-[10px] tracking-wider">
                  Distributor Bill Invoice Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GSK-INV-9923"
                  value={supInvoiceNumber}
                  onChange={(e) => setSupInvoiceNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={activeSupplierMedicines.length === 0}
                className={`w-full py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 text-xs text-white shadow-md shadow-emerald-600/10 ${activeSupplierMedicines.length === 0 ? 'bg-slate-300 shadow-none cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 cursor-pointer'}`}
              >
                <Truck className="h-4 w-4" />
                <span>Submit Refill Inventory</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Ledger history */}
        <div className="lg:col-span-7">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
              <ClipboardCheck className="h-4.5 w-4.5 text-emerald-600" />
              <span>Acquisition Ledger history (Latest entries)</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-2">Invoice</th>
                    <th className="py-2.5 px-2">Medicine Refilled</th>
                    <th className="py-2.5 px-2 text-center">Refilled Qty</th>
                    <th className="py-2.5 px-3 text-right">Cost (PKR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  {purchases.length > 0 ? (
                    [...purchases].reverse().slice(0, 10).map((purch) => (
                      <tr key={purch.id} className="hover:bg-slate-50/50">
                        <td className="py-3 px-3 font-mono text-[10px] text-slate-400">
                          {new Date(purch.date).toLocaleDateString('en-PK', { timeZone: 'Asia/Karachi' })}
                        </td>
                        <td className="py-3 px-2 font-mono text-[11px] text-slate-900 font-semibold">
                          {purch.purchaseInvoiceNumber}
                        </td>
                        <td className="py-3 px-2">
                          <div>
                            <span className="font-semibold text-slate-800 block truncate max-w-[150px]" title={getMedicineName(purch.medicineId)}>
                              {getMedicineName(purch.medicineId)}
                            </span>
                            <span className="text-[9px] text-slate-400 block truncate max-w-[150px]">{getSupplierName(purch.supplierId)}</span>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-center font-mono font-bold text-emerald-700">
                          +{purch.quantity} packs
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-medium">
                          Rs. {purch.purchasePrice.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400">
                        No purchase records registered yet in database.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
