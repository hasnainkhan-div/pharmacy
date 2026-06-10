import React, { useState, useEffect } from 'react';
import { Medicine, Supplier, Sale, StockPurchase, ActivityLog, PharmacySettings, SaleItem, StockReceivedEntry } from './types';
import { 
  SEED_MEDICINES, SEED_SUPPLIERS, SEED_SALES, SEED_LOGS, DEFAULT_SETTINGS 
} from './seedData';

// Subcomponents
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import POS from './components/POS';
import Medicines from './components/Medicines';
import StockLedger from './components/StockLedger';
import LowStockAlerts from './components/LowStockAlerts';
import ExpiryAlerts from './components/ExpiryAlerts';
import Reports from './components/Reports';
import Suppliers from './components/Suppliers';
import Purchases from './components/Purchases';
import Settings from './components/Settings';

// Icons
import { 
  LayoutDashboard, ShoppingCart, Pill, CalendarRange, AlertTriangle, 
  BarChart3, Users, Truck, Settings as ConfigIcon, LogOut, Sun, Moon, 
  Bell, Menu, X, Clock, HelpCircle, ShieldAlert, ClipboardList
} from 'lucide-react';

export default function App() {
  // --- Persistent Authentication State ---
  const [user, setUser] = useState<string | null>(() => {
    return localStorage.getItem('shifa_auth_user');
  });
  const [masterPassword, setMasterPassword] = useState<string>(() => {
    return localStorage.getItem('shifa_master_pass') || 'admin';
  });

  // --- Dynamic Tables Database State ---
  const [medicines, setMedicines] = useState<Medicine[]>(() => {
    const raw = localStorage.getItem('shifa_medicines');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && (parsed.length < 15 || !parsed.some(m => m.name && m.name.toLowerCase().includes('flevogil')))) {
          return SEED_MEDICINES;
        }
        return parsed;
      } catch (e) {
        return SEED_MEDICINES;
      }
    }
    return SEED_MEDICINES;
  });
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const raw = localStorage.getItem('shifa_suppliers');
    return raw ? JSON.parse(raw) : SEED_SUPPLIERS;
  });
  const [sales, setSales] = useState<Sale[]>(() => {
    const raw = localStorage.getItem('shifa_sales');
    return raw ? JSON.parse(raw) : SEED_SALES;
  });
  const [purchases, setPurchases] = useState<StockPurchase[]>(() => {
    const raw = localStorage.getItem('shifa_purchases');
    return raw ? JSON.parse(raw) : [];
  });
  const [logs, setLogs] = useState<ActivityLog[]>(() => {
    const raw = localStorage.getItem('shifa_logs');
    return raw ? JSON.parse(raw) : SEED_LOGS;
  });
  const [settings, setSettings] = useState<PharmacySettings>(() => {
    const raw = localStorage.getItem('shifa_settings');
    return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
  });
  const [stockReceivedEntries, setStockReceivedEntries] = useState<StockReceivedEntry[]>(() => {
    const raw = localStorage.getItem('shifa_stock_received_entries');
    return raw ? JSON.parse(raw) : [];
  });

  // --- UI Layout state engines ---
  const [currentTab, setCurrentTab] = useState<string>(() => {
    return localStorage.getItem('shifa_current_tab') || 'dashboard';
  });
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('shifa_theme_dark') === 'true';
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);

  // --- Local timezone standard clock ---
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // --- LocalStorage Synchronization ---
  useEffect(() => {
    localStorage.setItem('shifa_medicines', JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    localStorage.setItem('shifa_suppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('shifa_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('shifa_purchases', JSON.stringify(purchases));
  }, [purchases]);

  useEffect(() => {
    localStorage.setItem('shifa_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('shifa_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('shifa_stock_received_entries', JSON.stringify(stockReceivedEntries));
  }, [stockReceivedEntries]);

  useEffect(() => {
    localStorage.setItem('shifa_auth_user', user || '');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('shifa_master_pass', masterPassword);
  }, [masterPassword]);

  useEffect(() => {
    localStorage.setItem('shifa_current_tab', currentTab);
  }, [currentTab]);

  useEffect(() => {
    localStorage.setItem('shifa_theme_dark', isDarkMode ? 'true' : 'false');
  }, [isDarkMode]);

  // --- Logging helper ---
  const handleAddLiveLog = (action: string, details: string) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      user: user || 'System',
      action,
      details,
      timestamp: new Date().toISOString()
    };
    setLogs(prev => [...prev, newLog]);
  };

  // --- Handlers & Mutators ---
  const handleLoginSuccess = (username: string) => {
    setUser(username);
    handleAddLiveLog('Authentication', 'Administrator logged in to console successfully.');
  };

  const handleLogout = () => {
    handleAddLiveLog('Authentication', 'Administrator logged out of session.');
    setUser(null);
    setMobileSidebarOpen(false);
  };

  const handleUpdatePassword = (oldPass: string, nextPass: string) => {
    if (oldPass === masterPassword) {
      setMasterPassword(nextPass);
      handleAddLiveLog('Security Gate', 'Administrator edited system master key password.');
      return true;
    }
    return false;
  };

  // Medicine Actions
  const handleAddMedicine = (newMed: Medicine) => {
    setMedicines(prev => [...prev, newMed]);
  };

  const handleUpdateMedicine = (updatedMed: Medicine) => {
    setMedicines(prev => prev.map(m => m.id === updatedMed.id ? updatedMed : m));
  };

  const handleDeleteMedicine = (id: string) => {
    setMedicines(prev => prev.filter(m => m.id !== id));
  };

  // Supplier Actions
  const handleAddSupplier = (newSup: Supplier) => {
    setSuppliers(prev => [...prev, newSup]);
  };

  const handleUpdateSupplier = (updatedSup: Supplier) => {
    setSuppliers(prev => prev.map(s => s.id === updatedSup.id ? updatedSup : s));
  };

  const handleDeleteSupplier = (id: string) => {
    setSuppliers(prev => prev.filter(s => s.id !== id));
  };

  // POS Actions
  const handleAddSale = (newSale: Sale) => {
    setSales(prev => [...prev, newSale]);
  };

  const handleUpdateInventoryAfterSale = (saleCartItems: SaleItem[]) => {
    setMedicines(prev => {
      return prev.map(med => {
        const cartItemMatch = saleCartItems.find(item => item.medicineId === med.id);
        if (cartItemMatch) {
          return {
            ...med,
            quantity: Math.max(0, med.quantity - cartItemMatch.quantity)
          };
        }
        return med;
      });
    });
  };

  // Stock Purchase actions
  const handleAddPurchase = (purchase: StockPurchase) => {
    setPurchases(prev => [...prev, purchase]);
  };

  const handleUpdateMedicineInventoryOnPurchase = (medId: string, addedQty: number, nextCost: number) => {
    setMedicines(prev => {
      return prev.map(med => {
        if (med.id === medId) {
          return {
            ...med,
            quantity: med.quantity + addedQty,
            purchasePrice: nextCost
          };
        }
        return med;
      });
    });
  };

  // Database Backup Actions
  const handleBackupDatabase = () => {
    const dump = {
      medicines,
      suppliers,
      sales,
      purchases,
      logs,
      settings,
      password: masterPassword
    };

    const strJSON = JSON.stringify(dump, null, 2);
    const dataBlob = new Blob([strJSON], { type: 'application/json' });
    const targetUrl = URL.createObjectURL(dataBlob);
    
    const clickTrigger = document.createElement('a');
    clickTrigger.href = targetUrl;
    clickTrigger.download = `Shifa_Pharmacy_System_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(clickTrigger);
    clickTrigger.click();
    
    document.body.removeChild(clickTrigger);
    URL.revokeObjectURL(targetUrl);
    handleAddLiveLog('Backup Downloaded', 'Stored database snapshot as standard local file JSON download.');
  };

  const handleRestoreDatabase = (dbStateStr: string) => {
    try {
      const parsed = JSON.parse(dbStateStr);
      if (parsed.medicines) setMedicines(parsed.medicines);
      if (parsed.suppliers) setSuppliers(parsed.suppliers);
      if (parsed.sales) setSales(parsed.sales);
      if (parsed.purchases) setPurchases(parsed.purchases);
      if (parsed.logs) setLogs(parsed.logs);
      if (parsed.settings) setSettings(parsed.settings);
      if (parsed.password) setMasterPassword(parsed.password);
      return true;
    } catch (e) {
      return false;
    }
  };

  // --- Dynamic Alerts alerts parsing ---
  const currentInstant = new Date('2026-06-10'); // Base matching SIM_CURRENT_DATE

  const isLowStockItem = (m: Medicine) => m.quantity <= m.minStockLimit;

  const isShortExpiryItem = (m: Medicine) => {
    const expDate = new Date(m.expiryDate);
    const diffTime = expDate.getTime() - currentInstant.getTime();
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return days <= 183 && days > 0;
  };

  const criticalLowAlerts = medicines.filter(isLowStockItem);
  const criticalExpiryAlerts = medicines.filter(isShortExpiryItem);
  const aggregateAlertCount = criticalLowAlerts.length + criticalExpiryAlerts.length;

  const handleNotificationClick = (targetTab: string) => {
    setCurrentTab(targetTab);
    setShowNotificationDropdown(false);
    setMobileSidebarOpen(false);
  };

  const formattedPKRClock = currentTime.toLocaleTimeString('en-PK', {
    timeZone: 'Asia/Karachi',
    hour12: true,
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric'
  });

  // Render Login first if unauthenticated
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} settings={settings} />;
  }

  return (
    <div className={`min-h-screen font-sans flex text-slate-800 transition-colors duration-300 selection:bg-emerald-200 ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50'}`}>
      
      {/* Sidebar Navigation */}
      <aside 
        id="navigation-sidebar" 
        className={`fixed inset-y-0 left-0 z-40 w-64 border-r transition-transform duration-300 transform md:translate-x-0 bg-slate-900 border-slate-800 text-slate-300 flex flex-col justify-between ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'} select-none no-print`}
      >
        <div className="flex flex-col">
          {/* Brand header */}
          <div className="bg-slate-950 px-6 py-5 flex items-center justify-between border-b border-slate-800/60 shrink-0">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 bg-emerald-600 rounded-lg flex items-center justify-center font-bold text-white text-sm shrink-0">
                +
              </div>
              <div className="min-w-0">
                <span className="font-bold text-xs tracking-wide text-white block uppercase max-w-[150px] truncate">{settings.pharmacyName}</span>
                <span className="text-[10px] text-emerald-400 block tracking-wider font-semibold font-mono">PK PORT • STABLE</span>
              </div>
            </div>
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="md:hidden text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation link elements */}
          <nav className="p-3.5 space-y-1 overflow-y-auto">
            {/* Dashboard link */}
            <button
              onClick={() => { setCurrentTab('dashboard'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${currentTab === 'dashboard' ? 'bg-emerald-600 text-white shadow-sm font-bold' : 'hover:bg-slate-800/50 hover:text-white'}`}
            >
              <LayoutDashboard className="h-4.5 w-4.5" />
              <span>Operational Dashboard</span>
            </button>

            {/* POS Checkout Terminal */}
            <button
              onClick={() => { setCurrentTab('pos'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${currentTab === 'pos' ? 'bg-emerald-600 text-white shadow-sm font-bold' : 'hover:bg-slate-800/50 hover:text-white'}`}
            >
              <ShoppingCart className="h-4.5 w-4.5" />
              <span>Checkout terminal (POS)</span>
            </button>

            {/* Medicines List */}
            <button
              onClick={() => { setCurrentTab('medicines'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${currentTab === 'medicines' ? 'bg-emerald-600 text-white shadow-sm font-bold font-bold' : 'hover:bg-slate-800/50 hover:text-white'}`}
            >
              <Pill className="h-4.5 w-4.5" />
              <span>Medicines Catalogue</span>
            </button>

            {/* Stock Ledger All Entries */}
            <button
              onClick={() => { setCurrentTab('stock_ledger'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${currentTab === 'stock_ledger' ? 'bg-emerald-600 text-white shadow-sm font-bold font-bold' : 'hover:bg-slate-800/50 hover:text-white'}`}
            >
              <ClipboardList className="h-4.5 w-4.5" />
              <span>All Stock Entries Ledger</span>
            </button>

            {/* Expiry alerts */}
            <button
              onClick={() => { setCurrentTab('expiry'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${currentTab === 'expiry' ? 'bg-emerald-600 text-white shadow-sm font-bold' : 'hover:bg-slate-800/50 hover:text-white'}`}
            >
              <div className="flex items-center gap-3">
                <CalendarRange className="h-4.5 w-4.5" />
                <span>Expiry Alerts (6m)</span>
              </div>
              {criticalExpiryAlerts.length > 0 && (
                <span className="px-2 py-0.5 bg-amber-500 font-bold font-mono text-[9px] text-slate-900 rounded-full shrink-0">
                  {criticalExpiryAlerts.length}
                </span>
              )}
            </button>

            {/* Low stock alerts */}
            <button
              onClick={() => { setCurrentTab('lowstock'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${currentTab === 'lowstock' ? 'bg-emerald-600 text-white shadow-sm font-bold' : 'hover:bg-slate-800/50 hover:text-white'}`}
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-4.5 w-4.5" />
                <span>Low Stock Alerts</span>
              </div>
              {criticalLowAlerts.length > 0 && (
                <span className="px-2 py-0.5 bg-red-500 font-bold font-mono text-[9px] text-white rounded-full shrink-0">
                  {criticalLowAlerts.length}
                </span>
              )}
            </button>

            {/* Sales ledger reports */}
            <button
              onClick={() => { setCurrentTab('reports'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${currentTab === 'reports' ? 'bg-emerald-600 text-white shadow-sm font-bold' : 'hover:bg-slate-800/50 hover:text-white'}`}
            >
              <BarChart3 className="h-4.5 w-4.5" />
              <span>Revenue & Reports Ledger</span>
            </button>

            {/* Supplier register */}
            <button
              onClick={() => { setCurrentTab('suppliers'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${currentTab === 'suppliers' ? 'bg-emerald-600 text-white shadow-sm font-bold' : 'hover:bg-slate-800/50 hover:text-white'}`}
            >
              <Users className="h-4.5 w-4.5" />
              <span>Distributor Register</span>
            </button>

            {/* Stock Refills purchases */}
            <button
              onClick={() => { setCurrentTab('purchases'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${currentTab === 'purchases' ? 'bg-emerald-600 text-white shadow-sm font-bold' : 'hover:bg-slate-800/50 hover:text-white'}`}
            >
              <Truck className="h-4.5 w-4.5" />
              <span>Stock Purchase Refill</span>
            </button>

            {/* Settings */}
            <button
              onClick={() => { setCurrentTab('settings'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${currentTab === 'settings' ? 'bg-emerald-600 text-white shadow-sm font-bold' : 'hover:bg-slate-800/50 hover:text-white'}`}
            >
              <ConfigIcon className="h-4.5 w-4.5" />
              <span>Cabinet Configurations</span>
            </button>
          </nav>
        </div>

        {/* Sidebar bottom logged user */}
        <div className="p-4 bg-slate-950 border-t border-slate-800/70 shrink-0">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <span className="block text-[11px] uppercase tracking-wider font-extrabold text-slate-400">Desk Hand</span>
              <span className="block text-xs font-semibold text-white truncate font-mono">@{user}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 bg-slate-805 hover:bg-red-900 hover:text-white rounded-lg transition-all text-slate-400 cursor-pointer border border-transparent hover:border-slate-800"
              title="Logout Securely"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container Wrapper */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0 selection:bg-emerald-250">
        
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-150/80 px-6 py-3.5 flex items-center justify-between no-print gap-4 shrink-0 dark:bg-slate-900 dark:border-slate-803">
          {/* Left: ham toggle & page indicator */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-2 bg-slate-50 hover:bg-slate-100 rounded-xl hover:text-slate-800 cursor-pointer dark:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-semibold text-xs tracking-tight text-slate-500 uppercase font-mono block hidden sm:block">
              PKT: <span className="font-bold text-emerald-600">{formattedPKRClock}</span>
            </span>
          </div>

          {/* Right utility icons */}
          <div className="flex items-center gap-3">
            
            {/* Dark Mode toggle */}
            <button
              onClick={() => setIsDarkMode(prev => !prev)}
              className="p-2 text-slate-500 hover:text-emerald-600 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer border border-transparent dark:border-slate-700/60"
              title="Toggle System Contrast Theme"
            >
              {isDarkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5 text-slate-600" />}
            </button>

            {/* Quick alert context badging ring */}
            <div className="relative">
              <button
                onClick={() => setShowNotificationDropdown(prev => !prev)}
                className={`p-2 bg-slate-50 hover:text-emerald-600 dark:bg-slate-800 rounded-xl transition-all cursor-pointer relative border border-transparent ${showNotificationDropdown ? 'text-emerald-600 bg-emerald-50' : 'text-slate-500 hover:bg-slate-100'}`}
                title="System Notifications alerts"
              >
                <Bell className="h-4.5 w-4.5" />
                {aggregateAlertCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-[9px] font-bold font-mono rounded-full flex items-center justify-center animate-pulse">
                    {aggregateAlertCount}
                  </span>
                )}
              </button>

              {/* Quick Dropdown listings */}
              {showNotificationDropdown && (
                <div id="alert-notifications-popover" className="absolute right-0 mt-3 w-80 bg-white border border-slate-150 rounded-2xl shadow-xl z-50 p-4 space-y-3 dark:bg-slate-900 border-slate-800 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="font-bold text-slate-800">Critical Alerts Tally</span>
                    <button
                      onClick={() => setShowNotificationDropdown(false)}
                      className="text-[10px] uppercase font-bold text-slate-400 hover:text-slate-800 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {criticalLowAlerts.length > 0 && (
                      <div className="space-y-1 bg-red-50/50 p-2 rounded-xl border border-red-100/50">
                        <span className="text-[9px] font-bold uppercase text-red-700 block tracking-wider">Low Inventories ({criticalLowAlerts.length})</span>
                        {criticalLowAlerts.slice(0, 3).map(med => (
                          <button
                            key={med.id}
                            onClick={() => handleNotificationClick('lowstock')}
                            className="w-full text-left py-0.5 text-[10px] text-red-800 hover:underline block truncate font-medium"
                          >
                            • {med.name} (only {med.quantity} unit left)
                          </button>
                        ))}
                      </div>
                    )}

                    {criticalExpiryAlerts.length > 0 && (
                      <div className="space-y-1 bg-amber-50/50 p-2 rounded-xl border border-amber-100/50">
                        <span className="text-[9px] font-bold uppercase text-amber-900 block tracking-wider">Close Expiries ({criticalExpiryAlerts.length})</span>
                        {criticalExpiryAlerts.slice(0, 3).map(med => (
                          <button
                            key={med.id}
                            onClick={() => handleNotificationClick('expiry')}
                            className="w-full text-left py-0.5 text-[10px] text-amber-900 hover:underline block truncate font-medium"
                          >
                            • {med.name} (expiring {med.expiryDate})
                          </button>
                        ))}
                      </div>
                    )}

                    {aggregateAlertCount === 0 && (
                      <div className="py-6 text-center text-slate-400 font-bold">
                        Zero pending system and inventory warning flags!
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quick profile info desktop */}
            <div className="items-center gap-2 border-l border-slate-150 pl-3 hidden sm:flex">
              <div className="h-8 w-8 bg-emerald-100 hover:bg-emerald-200 border border-emerald-200 text-emerald-800 font-bold rounded-xl flex items-center justify-center font-mono text-xs uppercase cursor-help select-none">
                {user.slice(0,2)}
              </div>
              <div className="text-left font-mono">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 leading-none">ROLE</span>
                <span className="block text-[11px] font-bold text-slate-700 leading-normal">@{user}</span>
              </div>
            </div>

          </div>
        </header>

        {/* Content canvas container */}
        <main className="flex-1 p-6 overflow-y-auto w-full max-w-7xl mx-auto space-y-6">
          
          {currentTab === 'dashboard' && (
            <Dashboard 
              medicines={medicines} 
              sales={sales} 
              suppliers={suppliers} 
              onNavigate={(page) => setCurrentTab(page)} 
            />
          )}

          {currentTab === 'pos' && (
            <POS 
              medicines={medicines} 
              settings={settings} 
              onAddSale={handleAddSale} 
              onUpdateInventoryAfterSale={handleUpdateInventoryAfterSale} 
              onAddActivity={handleAddLiveLog} 
            />
          )}

          {currentTab === 'medicines' && (
            <Medicines 
              medicines={medicines} 
              suppliers={suppliers} 
              onAddMedicine={handleAddMedicine} 
              onUpdateMedicine={handleUpdateMedicine} 
              onDeleteMedicine={handleDeleteMedicine} 
              onAddActivity={handleAddLiveLog} 
              stockReceivedEntries={stockReceivedEntries}
              setStockReceivedEntries={setStockReceivedEntries}
              onNavigate={(page) => setCurrentTab(page)}
            />
          )}

          {currentTab === 'stock_ledger' && (
            <StockLedger
              medicines={medicines}
              stockReceivedEntries={stockReceivedEntries}
              onUpdateMedicine={handleUpdateMedicine}
              setStockReceivedEntries={setStockReceivedEntries}
              onAddActivity={handleAddLiveLog}
              onNavigate={(page) => setCurrentTab(page)}
            />
          )}

          {currentTab === 'lowstock' && (
            <LowStockAlerts
              medicines={medicines}
              suppliers={suppliers}
              onAddActivity={handleAddLiveLog}
              onNavigate={(page) => setCurrentTab(page)}
            />
          )}

          {currentTab === 'expiry' && (
            <ExpiryAlerts
              medicines={medicines}
              suppliers={suppliers}
              onAddActivity={handleAddLiveLog}
            />
          )}

          {currentTab === 'reports' && (
            <Reports
              sales={sales}
              onAddActivity={handleAddLiveLog}
            />
          )}

          {currentTab === 'suppliers' && (
            <Suppliers
              suppliers={suppliers}
              medicines={medicines}
              onAddSupplier={handleAddSupplier}
              onUpdateSupplier={handleUpdateSupplier}
              onDeleteSupplier={handleDeleteSupplier}
              onAddActivity={handleAddLiveLog}
            />
          )}

          {currentTab === 'purchases' && (
            <Purchases
              medicines={medicines}
              suppliers={suppliers}
              purchases={purchases}
              onAddPurchase={handleAddPurchase}
              onUpdateMedicineInventory={handleUpdateMedicineInventoryOnPurchase}
              onAddActivity={handleAddLiveLog}
            />
          )}

          {currentTab === 'settings' && (
            <Settings
              settings={settings}
              logs={logs}
              onSaveSettings={setSettings}
              onUpdatePassword={handleUpdatePassword}
              onBackupDatabase={handleBackupDatabase}
              onRestoreDatabase={handleRestoreDatabase}
              onAddActivity={handleAddLiveLog}
            />
          )}

        </main>
      </div>

    </div>
  );
}
