import React, { useState } from 'react';
import { Supplier, Medicine } from '../types';
import { Plus, Search, Mail, Phone, MapPin, Edit3, Trash2, X, Landmark, Activity, HelpCircle } from 'lucide-react';

interface SuppliersProps {
  suppliers: Supplier[];
  medicines: Medicine[];
  onAddSupplier: (newSup: Supplier) => void;
  onUpdateSupplier: (updatedSup: Supplier) => void;
  onDeleteSupplier: (id: string) => void;
  onAddActivity: (action: string, details: string) => void;
}

export default function Suppliers({ suppliers, medicines, onAddSupplier, onUpdateSupplier, onDeleteSupplier, onAddActivity }: SuppliersProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  // Form Fields
  const [sName, setSName] = useState('');
  const [sContact, setSContact] = useState('');
  const [sEmail, setSEmail] = useState('');
  const [sAddress, setSAddress] = useState('');
  const [formError, setFormError] = useState('');

  const filteredSuppliers = suppliers.filter(sup => 
    sup.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sup.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sup.contactNumber.includes(searchTerm)
  );

  const resetForm = () => {
    setSName('');
    setSContact('');
    setSEmail('');
    setSAddress('');
    setFormError('');
  };

  const handleOpenAdd = () => {
    setEditingSupplier(null);
    resetForm();
    setShowFormModal(true);
  };

  const handleOpenEdit = (sup: Supplier) => {
    setEditingSupplier(sup);
    setSName(sup.name);
    setSContact(sup.contactNumber);
    setSEmail(sup.email);
    setSAddress(sup.address);
    setFormError('');
    setShowFormModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!sName.trim()) {
      setFormError('Supplier Name represents a mandatory field.');
      return;
    }

    const payload: Supplier = {
      id: editingSupplier ? editingSupplier.id : `sup-${Date.now()}`,
      name: sName.trim(),
      contactNumber: sContact.trim() || 'No active voice-line',
      email: sEmail.trim() || 'distribution@general-pharma.pk',
      address: sAddress.trim() || 'Karachi, Pakistan'
    };

    if (editingSupplier) {
      onUpdateSupplier(payload);
      onAddActivity('Supplier Updated', `Edited distributor profile for: "${sName}"`);
    } else {
      onAddSupplier(payload);
      onAddActivity('Supplier Added', `Registered brand new raw distributor channel: "${sName}"`);
    }

    setShowFormModal(false);
    resetForm();
  };

  const handleDelete = (id: string, name: string) => {
    // Check if supplier distributes any current medicines (safety lookup!)
    const activeProducts = medicines.filter(m => m.supplierId === id);
    if (activeProducts.length > 0) {
      alert(`Safety constraint validation failed! Supplier "${name}" cannot be deleted because they currently distribute ${activeProducts.length} medicines in your stock. Reassign those products to another supplier first.`);
      return;
    }

    if (confirm(`Are you sure you want to delete supplier "${name}" from your register?`)) {
      onDeleteSupplier(id);
      onAddActivity('Supplier Deleted', `Completely deleted supplier registration file: "${name}"`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">Distributors & Suppliers</h1>
          <p className="text-xs text-slate-500 mt-1">
            Maintain contact journals for pharmaceutical supply channels GSK, Searle, Getz, and local wholesales.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4.5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-sm shadow-emerald-600/10 transition-all cursor-pointer inline-flex shrink-0 self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Supplier</span>
        </button>
      </div>

      {/* Control board Search bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-8 text-slate-400">
          <Search className="h-4.5 w-4.5" />
        </span>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter supplier register by Distributor Name, Email, or Voice contact..."
          className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
      </div>

      {/* Suppliers Grid cards list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredSuppliers.length > 0 ? (
          filteredSuppliers.map((sup) => {
            const supplierProductsCount = medicines.filter(m => m.supplierId === sup.id).length;
            return (
              <div key={sup.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 relative flex flex-col justify-between hover:border-emerald-200 transition-all">
                <div className="space-y-4">
                  {/* Card head branding */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 p-1 bg-emerald-50 text-emerald-800 rounded-lg inline-flex text-[10px] font-bold uppercase tracking-wider border border-emerald-100/50">
                        <Landmark className="h-3 w-3" />
                        <span>Registered Channel</span>
                      </div>
                      <h3 className="font-bold text-slate-800 text-base mt-2">{sup.name}</h3>
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => handleOpenEdit(sup)}
                        title="Edit specifications"
                        className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-slate-50 rounded-lg transition-all cursor-pointer border border-transparent hover:border-slate-100 bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(sup.id, sup.name)}
                        title="Delete record"
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer border border-transparent hover:border-slate-100 bg-slate-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Body Contacts */}
                  <div className="space-y-2.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2.5">
                      <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="font-mono text-slate-700">{sup.contactNumber}</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="truncate text-slate-700 font-mono">{sup.email}</span>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{sup.address}</span>
                    </div>
                  </div>
                </div>

                {/* Footer specs counts */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-400">
                  <span>Assigned Catalog:</span>
                  <span className="text-emerald-700 bg-emerald-50 font-mono px-2 py-0.5 rounded-lg border border-emerald-100/40 text-[11px]">
                    {supplierProductsCount} medications online
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-2 py-16 text-center text-slate-400 text-xs">
            No registered suppliers directory found.
          </div>
        )}
      </div>

      {/* Modal dialog format */}
      {showFormModal && (
        <div id="supplier-modal-dialog" className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-150 overflow-hidden text-slate-800">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">{editingSupplier ? 'Modify Supplier Record' : 'Register Distributor Vendor'}</h3>
                <span className="text-[10px] text-emerald-100">Ensure fields match the distributed drug invoice receipts.</span>
              </div>
              <button
                onClick={() => setShowFormModal(false)}
                className="p-1 hover:bg-white/10 rounded-lg text-emerald-100 hover:text-white transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-150 text-red-700 text-xs rounded-xl flex items-start gap-2">
                  <X className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-530 mb-1.5">
                  Supplier / Company Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Abbott Laboratories Pakistan"
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-530 mb-1.5">
                  Voice Contact Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. 021-111-222-688"
                  value={sContact}
                  onChange={(e) => setSContact(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-530 mb-1.5">
                  Distribution Email
                </label>
                <input
                  type="email"
                  placeholder="e.g. order-sales@abbott.pk"
                  value={sEmail}
                  onChange={(e) => setSEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-530 mb-1.5">
                  Corporate Physical Address
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Plot No. 13, Landhi Industrial Area, Karachi."
                  value={sAddress}
                  onChange={(e) => setSAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Modal footer submit */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-xs transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl text-xs shadow-sm cursor-pointer"
                >
                  {editingSupplier ? 'Save modifications' : 'Register Supplier'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
