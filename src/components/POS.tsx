import React, { useState, useEffect } from 'react';
import { Medicine, Sale, SaleItem, PharmacySettings } from '../types';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, DollarSign, Receipt, CheckCircle2, AlertCircle, RefreshCw, Layers } from 'lucide-react';

interface POSProps {
  medicines: Medicine[];
  settings: PharmacySettings;
  onAddSale: (newSale: Sale) => void;
  onUpdateInventoryAfterSale: (items: SaleItem[]) => void;
  onAddActivity: (action: string, details: string) => void;
}

export default function POS({ medicines, settings, onAddSale, onUpdateInventoryAfterSale, onAddActivity }: POSProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Medicine[]>([]);
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [discount, setDiscount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'Easypaisa' | 'JazzCash'>('Cash');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  const [errorText, setErrorText] = useState('');
  const [successText, setSuccessText] = useState('');

  // Automatically find medicines match
  useEffect(() => {
    if (searchTerm.trim().length === 0) {
      setSearchResults([]);
      return;
    }

    const term = searchTerm.toLowerCase();
    const matches = medicines.filter(med => 
      med.status === 'Active' && 
      (med.name.toLowerCase().includes(term) || 
       med.genericName.toLowerCase().includes(term) ||
       med.brandName.toLowerCase().includes(term) ||
       med.barcode.includes(term))
    );
    setSearchResults(matches);
  }, [searchTerm, medicines]);

  const handleAddToCart = (med: Medicine) => {
    setErrorText('');
    setSuccessText('');
    
    // Check if item is already in cart
    const existingIndex = cart.findIndex(item => item.medicineId === med.id);
    
    // Determine overall requested qty
    const currentCartQty = existingIndex !== -1 ? cart[existingIndex].quantity : 0;
    const newQty = currentCartQty + 1;

    if (newQty > med.quantity) {
      setErrorText(`Insufficient stock for "${med.name}"! Only ${med.quantity} available on shelf.`);
      return;
    }

    if (existingIndex !== -1) {
      const updated = [...cart];
      updated[existingIndex].quantity = newQty;
      updated[existingIndex].total = newQty * updated[existingIndex].unitPrice;
      setCart(updated);
    } else {
      const newItem: SaleItem = {
        medicineId: med.id,
        name: med.name,
        quantity: 1,
        unitPrice: med.salePrice,
        purchasePrice: med.purchasePrice,
        total: med.salePrice
      };
      setCart([...cart, newItem]);
    }
    
    // Reset search
    setSearchTerm('');
    setSearchResults([]);
  };

  const handleUpdateQty = (itemId: string, newQty: number) => {
    setErrorText('');
    const medicine = medicines.find(m => m.id === itemId);
    if (!medicine) return;

    if (newQty <= 0) {
      handleRemoveItem(itemId);
      return;
    }

    if (newQty > medicine.quantity) {
      setErrorText(`Failed to update. Only ${medicine.quantity} units are present in inventory.`);
      return;
    }

    const updated = cart.map(item => {
      if (item.medicineId === itemId) {
        return {
          ...item,
          quantity: newQty,
          total: newQty * item.unitPrice
        };
      }
      return item;
    });

    setCart(updated);
  };

  const handleRemoveItem = (itemId: string) => {
    setCart(cart.filter(item => item.medicineId !== itemId));
  };

  // Computations
  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const taxAmount = parseFloat(((subtotal * settings.taxRate) / 100).toFixed(2));
  const finalDiscount = isNaN(discount) ? 0 : discount;
  const grandTotalStr = (subtotal + taxAmount - finalDiscount).toFixed(2);
  const grandTotal = parseFloat(grandTotalStr) < 0 ? 0 : parseFloat(grandTotalStr);

  // Profit calculation logic:
  // Profit = Sale Price - Purchase Price. 
  // For custom invoice items: Σ ((item.unitPrice - item.purchasePrice) * item.quantity) - discount
  const calculateProfit = () => {
    const rawProfit = cart.reduce((sum, item) => {
      const margin = item.unitPrice - item.purchasePrice;
      return sum + (margin * item.quantity);
    }, 0);
    const finalProfit = rawProfit - finalDiscount;
    return finalProfit < 0 ? 0 : finalProfit;
  };

  const handleCompleteSale = () => {
    setErrorText('');
    if (cart.length === 0) {
      setErrorText('Cannot complete sale: POS Cart is empty!');
      return;
    }

    // Auto-generate Invoice ID
    const sysDateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const generatedInvoiceNumber = `INV-${sysDateStr}-${randomSuffix}`;
    const calculatedProfitVal = calculateProfit();

    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      invoiceNumber: generatedInvoiceNumber,
      date: new Date().toISOString(), // timezone handled presentation
      customerName: customerName.trim() || 'Walk-In Customer',
      items: [...cart],
      subtotal,
      discount: finalDiscount,
      tax: taxAmount,
      grandTotal,
      paymentMethod,
      profit: calculatedProfitVal
    };

    // Save
    onAddSale(newSale);
    // Adjust quantities
    onUpdateInventoryAfterSale(cart);
    // Logging
    onAddActivity(
      'Sale Created',
      `Invoice ${generatedInvoiceNumber} compiled. Sold ${cart.reduce((s,i) => s + i.quantity, 0)} packages. Total: Rs. ${grandTotal}.`
    );

    // Show modal preview
    setCompletedSale(newSale);
    setShowInvoiceModal(true);

    // Clean up POS box
    setCart([]);
    setCustomerName('');
    setDiscount(0);
    setPaymentMethod('Cash');
    setSuccessText(`Success! Sale completed with Invoice ID: ${generatedInvoiceNumber}`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <h1 className="text-xl font-bold tracking-tight text-slate-800">Pharmacy POS Terminal</h1>
        <p className="text-xs text-slate-500 mt-1">Instant search, auto-inventory checkout, and profit logging.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Search medicines and fast clicks */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
              <Search className="h-4 w-4 text-emerald-600" />
              <span>Medicine Search & Quick-Select</span>
            </h3>

            {/* Input search */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Search className="h-4.5 w-4.5" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Medicine Name, Brand, Generic Formula, or Code Barcode..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            {/* Live Matches List */}
            {searchTerm.trim().length > 0 && (
              <div className="border border-slate-100 rounded-xl divide-y divide-slate-100 overflow-hidden bg-slate-50/50 max-h-72 overflow-y-auto">
                {searchResults.length > 0 ? (
                  searchResults.map((med) => {
                    const isOutOfStock = med.quantity <= 0;
                    return (
                      <button
                        key={med.id}
                        onClick={() => !isOutOfStock && handleAddToCart(med)}
                        disabled={isOutOfStock}
                        className={`w-full text-left p-3 flex justify-between items-center transition-all ${isOutOfStock ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'hover:bg-white cursor-pointer bg-slate-50/25'}`}
                      >
                        <div className="space-y-0.5">
                          <p className="font-semibold text-slate-800 text-xs flex items-center gap-2">
                            <span>{med.name}</span>
                            <span className="font-normal text-[10px] text-slate-400 font-mono bg-slate-200/50 px-1.5 py-0.2 rounded">
                              {med.strength || 'No static/mg'}
                            </span>
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            {med.genericName} • Brand: <strong className="text-slate-500">{med.brandName}</strong>
                          </p>
                          <p className="text-[9px] font-mono text-slate-400">
                            Barcode: {med.barcode} • Rack: {med.rackLocation}
                          </p>
                        </div>
                        
                        <div className="text-right space-y-1">
                          <p className="text-xs font-bold text-slate-800 font-mono">Rs. {med.salePrice.toFixed(2)}</p>
                          <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold font-mono ${isOutOfStock ? 'bg-red-100 text-red-700' : med.quantity <= med.minStockLimit ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                            {isOutOfStock ? 'Out Of Stock' : `${med.quantity} unit left`}
                          </span>
                          <span className="block text-[8px] font-mono text-slate-400">
                            Exp: {med.expiryDate}
                          </span>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="p-4 text-center text-slate-400 text-xs">
                    No active medicines matching your query.
                  </div>
                )}
              </div>
            )}

            {/* Quick Medicine rack lists for visual cashier shortcut */}
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Shelf Favorites (Instant Click)</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {medicines.slice(0, 6).map((med) => {
                  const isLow = med.quantity <= 0;
                  return (
                    <button
                      key={med.id}
                      onClick={() => !isLow && handleAddToCart(med)}
                      disabled={isLow}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between h-20 transition-all ${isLow ? 'bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed' : 'bg-emerald-50/10 hover:bg-emerald-50/45 border-slate-100 hover:border-emerald-300 cursor-pointer'}`}
                    >
                      <div className="w-full">
                        <span className="text-[11px] font-bold text-slate-800 block truncate leading-tight">{med.name}</span>
                        <span className="text-[9px] text-slate-400 block truncate">{med.genericName}</span>
                      </div>
                      <div className="w-full flex items-center justify-between mt-1 pt-1 border-t border-slate-100/50">
                        <span className="text-[11px] font-mono font-bold text-emerald-800">Rs. {med.salePrice}</span>
                        <span className={`text-[9px] font-mono font-medium ${isLow ? 'text-red-500' : 'text-slate-400'}`}>
                          {isLow ? '0' : med.quantity} left
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Current Checkout Basket Basket Cart */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-slate-900 px-5 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-4.5 w-4.5 text-emerald-400" />
                <span className="font-semibold text-sm">Cart Items ({cart.length})</span>
              </div>
              <button
                onClick={() => { setCart([]); setErrorText(''); }}
                className="text-xs text-slate-400 hover:text-white transition-all cursor-pointer font-medium"
              >
                Clear Cart
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Messages info popup */}
              {errorText && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorText}</span>
                </div>
              )}
              {successText && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{successText}</span>
                </div>
              )}

              {/* Items listing */}
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
                {cart.length > 0 ? (
                  cart.map((item) => {
                    const originalMed = medicines.find(m => m.id === item.medicineId);
                    const stockLimit = originalMed ? originalMed.quantity : 999;

                    return (
                      <div key={item.medicineId} className="py-3 flex justify-between items-center gap-3">
                        <div className="space-y-0.5 flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 text-xs truncate">{item.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">
                            Rs. {item.unitPrice.toFixed(2)} / unit
                          </p>
                        </div>

                        {/* Qty incrementors */}
                        <div className="flex items-center gap-1.5 shrink-0 bg-slate-50 border border-slate-200/50 rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(item.medicineId, item.quantity - 1)}
                            className="p-1 text-slate-500 hover:bg-slate-200 rounded-lg transition-all cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-slate-705 font-mono">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(item.medicineId, item.quantity + 1)}
                            className="p-1 text-slate-500 hover:bg-slate-200 rounded-lg transition-all cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Total or remove */}
                        <div className="text-right shrink-0 min-w-[70px]">
                          <p className="text-xs font-bold text-slate-800 font-mono">
                            Rs. {item.total.toFixed(2)}
                          </p>
                          <button
                            onClick={() => handleRemoveItem(item.medicineId)}
                            className="text-[10px] text-red-500 hover:text-red-700 transition-all cursor-pointer mt-0.5 font-medium inline-block"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-12 text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-3">
                    <div className="p-3 bg-slate-50 rounded-full border border-slate-100">
                      <ShoppingCart className="h-6 w-6 text-slate-350" />
                    </div>
                    <span>No medicines added to sale cart. Search left.</span>
                  </div>
                )}
              </div>

              {/* Patient details section */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">
                      Customer Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Muhammad Raza"
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">
                      PKR Discount Amount
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={discount || ''}
                      onChange={(e) => setDiscount(Math.max(0, parseInt(e.target.value) || 0))}
                      placeholder="0"
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-4 gap-1">
                    {(['Cash', 'Card', 'Easypaisa', 'JazzCash'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 text-[10px] font-bold rounded-lg border text-center transition-all cursor-pointer ${paymentMethod === method ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Calculations tally */}
              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Subtotal</span>
                  <span className="font-mono">Rs. {subtotal.toLocaleString()}</span>
                </div>
                {settings.taxRate > 0 && (
                  <div className="flex justify-between text-slate-500 font-medium">
                    <span>GST Tax ({settings.taxRate}%)</span>
                    <span className="font-mono">Rs. {taxAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Discount</span>
                  <span className="font-mono text-red-650">- Rs. {finalDiscount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-800 font-bold text-sm pt-2 border-t border-dashed border-slate-200">
                  <span>Grand Total</span>
                  <span className="font-mono text-emerald-700">Rs. {grandTotal.toLocaleString()}</span>
                </div>
              </div>

              {/* Submission button */}
              <button
                type="button"
                onClick={handleCompleteSale}
                className="w-full bg-emerald-600 hover:bg-emerald-750 text-white font-semibold py-3 rounded-xl text-xs transition-all shadow-md shadow-emerald-600/10 flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <Receipt className="h-4 w-4" />
                <span>Complete Checkout & Generate Receipt</span>
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Invoice Modal for Screen View or instant browser prints */}
      {showInvoiceModal && completedSale && (
        <div id="invoice-modal" className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm no-print">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden text-slate-800 flex flex-col justify-between max-h-[90vh]">
            
            {/* Header bar controls */}
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-150/80 flex items-center justify-between shrink-0">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sale Receipt Preview</span>
              <button
                onClick={() => setShowInvoiceModal(false)}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 bg-slate-250/20 px-2.5 py-1.5 rounded-lg cursor-pointer"
              >
                Close View
              </button>
            </div>

            {/* Bill Body containing printable sections */}
            <div id="bill-printout" className="p-6 overflow-y-auto space-y-6 font-sans text-xs">
              <div className="text-center space-y-1">
                <h2 className="text-base font-bold tracking-tight text-slate-800 uppercase">{settings.pharmacyName}</h2>
                <p className="text-[10px] text-slate-500 uppercase font-medium">Bukhari Commercial, DHA Phase 2 Ext, Karachi</p>
                <p className="text-[10px] font-mono text-slate-405">{settings.phone}</p>
                <div className="border-t border-slate-100 my-2 pt-2 text-[10px] font-bold tracking-wide uppercase text-slate-400 flex items-center justify-center gap-1">
                  <span>*** Retail Drugs Invoice ***</span>
                </div>
              </div>

              {/* Order specifications header */}
              <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[11px] bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div>
                  <span className="text-slate-400 block font-semibold text-[9px] uppercase tracking-wide">Invoice Number</span>
                  <span className="font-mono font-bold text-slate-800">{completedSale.invoiceNumber}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block font-semibold text-[9px] uppercase tracking-wide">Date & Time</span>
                  <span className="font-mono text-slate-800">{new Date(completedSale.date).toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}</span>
                </div>
                <div className="pt-1.5 border-t border-slate-100/60">
                  <span className="text-slate-400 block font-semibold text-[9px] uppercase tracking-wide">Cashier Desk</span>
                  <span className="font-semibold text-slate-700">Administrator</span>
                </div>
                <div className="text-right pt-1.5 border-t border-slate-100/60">
                  <span className="text-slate-400 block font-semibold text-[9px] uppercase tracking-wide">Customer Patient</span>
                  <span className="font-semibold text-slate-700">{completedSale.customerName}</span>
                </div>
              </div>

              {/* Items checklist */}
              <div className="space-y-2">
                <div className="border-b border-dashed border-slate-200 pb-1.5 text-[10px] uppercase font-bold text-slate-450 flex justify-between">
                  <span className="w-1/2">Product Description</span>
                  <span className="w-1/6 text-center">Qty</span>
                  <span className="w-1/6 text-right">Rate</span>
                  <span className="w-1/6 text-right">Amount</span>
                </div>

                <div className="space-y-2 divide-y divide-slate-100/60">
                  {completedSale.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-[11px] pt-1.5 text-slate-700">
                      <span className="w-1/2 truncate font-medium text-slate-800">{item.name}</span>
                      <span className="w-1/6 text-center font-mono">{item.quantity}</span>
                      <span className="w-1/6 text-right font-mono">{item.unitPrice.toFixed(1)}</span>
                      <span className="w-1/6 text-right font-mono font-semibold">{(item.quantity * item.unitPrice).toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary box */}
              <div className="pt-3 border-t border-dashed border-slate-200 space-y-1.5 text-slate-700 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Purchase Value:</span>
                  <span className="font-mono">Rs. {completedSale.subtotal.toFixed(2)}</span>
                </div>
                {completedSale.tax > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">GST Sales Tax Received:</span>
                    <span className="font-mono">Rs. {completedSale.tax.toFixed(2)}</span>
                  </div>
                )}
                {completedSale.discount > 0 && (
                  <div className="flex justify-between text-red-650">
                    <span className="text-slate-400">Promotional Discount Allowed:</span>
                    <span className="font-mono">-Rs. {completedSale.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-slate-100 text-sm font-bold text-slate-850">
                  <span className="uppercase text-xs tracking-wide">Amount Due (PKR):</span>
                  <span className="font-mono text-emerald-700 flex items-center">Rs. {completedSale.grandTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[10px] pt-1">
                  <span className="text-slate-400 uppercase tracking-wide">Paid Via:</span>
                  <span className="font-bold text-slate-600 uppercase">{completedSale.paymentMethod}</span>
                </div>
              </div>

              {/* Footer slogan */}
              <div className="text-center pt-5 border-t border-slate-100 space-y-1 text-slate-400 uppercase text-[9px] tracking-widest leading-relaxed">
                <p>--- Thank You for choosing us ---</p>
                <p className="text-[8px] tracking-normal font-mono normal-case">Medicines once sold cannot be refunded or adjusted without valid bill proof.</p>
              </div>
            </div>

            {/* Receipt submission triggers */}
            <div className="bg-slate-50 p-4 border-t border-slate-150/80 flex gap-2 shrink-0">
              <button
                onClick={handlePrint}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Receipt className="h-4 w-4" />
                <span>Print Physical Bill</span>
              </button>
              <button
                onClick={() => setShowInvoiceModal(false)}
                className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer"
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
