/**
 * Shared Type Definitions for the Pharmacy Management System
 */

export type MedicineCategory =
  | 'Tablets'
  | 'Capsules'
  | 'Syrups'
  | 'Injections'
  | 'Drops'
  | 'Creams'
  | 'Ointments'
  | 'Sachets'
  | 'Medical Devices'
  | 'Other';

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  brandName: string;
  category: MedicineCategory;
  strength?: string;
  description?: string;
  batchNumber: string;
  quantity: number;
  minStockLimit: number;
  purchasePrice: number;
  salePrice: number;
  mfgDate: string;
  expiryDate: string;
  barcode: string;
  supplierId: string;
  rackLocation: string;
  status: 'Active' | 'Inactive';
  tpPercent?: number;
  extraDiscountPercent?: number;
}

export interface Supplier {
  id: string;
  name: string;
  contactNumber: string;
  email: string;
  address: string;
}

export interface SaleItem {
  medicineId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  purchasePrice: number; // for backend profit tracking
  total: number;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  date: string; // ISO date string
  customerName?: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  tax: number;
  grandTotal: number;
  paymentMethod: 'Cash' | 'Card' | 'Easypaisa' | 'JazzCash';
  profit: number;
}

export interface StockPurchase {
  id: string;
  purchaseInvoiceNumber: string;
  supplierId: string;
  medicineId: string;
  quantity: number;
  purchasePrice: number;
  date: string;
}

export interface ActivityLog {
  id: string;
  user: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface PharmacySettings {
  pharmacyName: string;
  address: string;
  phone: string;
  email: string;
  taxRate: number; // e.g. 15 for 15% (default 0 or 2 for professional feel)
}

export interface StockReceivedEntry {
  id: string;
  itemId: string;
  itemName: string;
  category: string;
  strength?: string;
  quantity: number;
  minStockLimit: number;
  holdPrice: number; // Sale price
  dpPercent: number; // TP %
  extraDiscountPercent: number;
  expiryDate: string;
  purchasePrice: number;
  totalCost: number;
  date: string; // YYYY-MM-DD
}

