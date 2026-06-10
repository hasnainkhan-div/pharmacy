import React, { useState } from 'react';
import { PharmacySettings, ActivityLog } from '../types';
import { Settings as Gear, HelpCircle, HardDriveDownload, HardDriveUpload, Key, Save, AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface SettingsProps {
  settings: PharmacySettings;
  logs: ActivityLog[];
  onSaveSettings: (nextSettings: PharmacySettings) => void;
  onUpdatePassword: (old: string, next: string) => boolean;
  onBackupDatabase: () => void;
  onRestoreDatabase: (dbStateStr: string) => boolean;
  onAddActivity: (action: string, details: string) => void;
}

export default function Settings({ settings, logs, onSaveSettings, onUpdatePassword, onBackupDatabase, onRestoreDatabase, onAddActivity }: SettingsProps) {
  // 1. Settings Setup Fields
  const [pharmacyName, setPharmacyName] = useState(settings.pharmacyName);
  const [address, setAddress] = useState(settings.address);
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [taxRate, setTaxRate] = useState<number>(settings.taxRate);

  // Alerts Settings
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // 2. Change password fields
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  // 3. Backup states
  const [restoreFileError, setRestoreFileError] = useState('');
  const [restoreFileSuccess, setRestoreFileSuccess] = useState('');

  const handleSaveSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSuccess(false);
    onSaveSettings({
      pharmacyName: pharmacyName.trim(),
      address: address.trim(),
      phone: phone.trim(),
      email: email.trim(),
      taxRate: Math.max(0, taxRate)
    });
    setSettingsSuccess(true);
    onAddActivity('Settings Modified', 'Adjusted corporate address, phone contacts or GST tax values.');
    setTimeout(() => setSettingsSuccess(false), 4000);
  };

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (!currentPass || !newPass || !confirmPass) {
      setPassError('All password inputs are required.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('New passwords match mismatch error.');
      return;
    }

    const success = onUpdatePassword(currentPass, newPass);
    if (success) {
      setPassSuccess('Success! Administrator password modified safely.');
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
    } else {
      setPassError('Failed. Old verify password is incorrect.');
    }
  };

  const handleRestoreFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRestoreFileError('');
    setRestoreFileSuccess('');
    const fileReader = new FileReader();
    const targetFile = e.target.files?.[0];

    if (!targetFile) return;

    fileReader.onload = (event) => {
      try {
        const textStr = event.target?.result as string;
        const parsed = JSON.parse(textStr);
        
        // basic check to prevent arbitrary JSON execution
        if (parsed.medicines && parsed.sales && parsed.suppliers && parsed.settings) {
          const ok = onRestoreDatabase(textStr);
          if (ok) {
            setRestoreFileSuccess('Database successfully restored! Overwritten all local shelf caches.');
            onAddActivity('Backup Restored', 'Restored previous database schema backup file.');
          } else {
            setRestoreFileError('Validation Error inside backup file.');
          }
        } else {
          setRestoreFileError('Invalid backup schema format. Underlay records missing.');
        }
      } catch (err) {
        setRestoreFileError('Invalid file parsing layout. Ensure you upload a valid backup JSON format.');
      }
    };

    fileReader.readAsText(targetFile);
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <h1 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
          <Gear className="h-5.5 w-5.5 text-emerald-600" />
          <span>Cabinet Configurations & settings</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Adjust pharmacy metadata standard rates, process disaster migrations, change terminal codes and view log traces.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left configurations: settings and password */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Pharmacy Info form */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="p-1 px-2.5 bg-emerald-50 text-emerald-800 rounded">1</span>
              <span>General Pharmacy Information Settings</span>
            </h3>

            {settingsSuccess && (
              <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>Success! Pharmacy details written safely to storage disk.</span>
              </div>
            )}

            <form onSubmit={handleSaveSettingsSubmit} className="space-y-3.5 text-xs font-semibold">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-530 mb-1.5 uppercase font-bold text-[10px] tracking-wider">
                    Pharmacy Store Legal Name
                  </label>
                  <input
                    type="text"
                    required
                    value={pharmacyName}
                    onChange={(e) => setPharmacyName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-530 mb-1.5 uppercase font-bold text-[10px] tracking-wider">
                    Assigned GST Tax Percentage (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={taxRate}
                    onChange={(e) => setTaxRate(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-530 mb-1.5 uppercase font-bold text-[10px] tracking-wider">
                    Store Voice Hotline Contact
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-530 mb-1.5 uppercase font-bold text-[10px] tracking-wider">
                    Corporate Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-530 mb-1.5 uppercase font-bold text-[10px] tracking-wider">
                  Pharmacy Physical Address location
                </label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-sm ml-auto"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save and Apply Settings</span>
              </button>
            </form>
          </div>

          {/* Change Password Portal */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="p-1 px-2.5 bg-emerald-50 text-emerald-800 rounded">2</span>
              <span>Change Security Authentication Credentials</span>
            </h3>

            {passError && (
              <div className="p-3 bg-red-50 border border-red-150 text-red-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{passError}</span>
              </div>
            )}
            {passSuccess && (
              <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{passSuccess}</span>
              </div>
            )}

            <form onSubmit={handleChangePasswordSubmit} className="space-y-3.5 text-xs font-semibold">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 text-[10px] uppercase font-bold tracking-wider">Current Password</label>
                  <input
                    type="password"
                    required
                    value={currentPass}
                    onChange={(e) => setCurrentPass(e.target.value)}
                    placeholder="verify admin"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-405 mb-1 text-[10px] uppercase font-bold tracking-wider">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="New code"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-405 mb-1 text-[10px] uppercase font-bold tracking-wider">Confirm New Pass</label>
                  <input
                    type="password"
                    required
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Retype new code"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="text-right">
                <button
                  type="submit"
                  className="bg-slate-900 border border-slate-900 hover:bg-slate-800 hover:border-slate-800 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer inline-flex"
                >
                  <Key className="h-3.5 w-3.5 text-slate-300" />
                  <span>Update Master Key</span>
                </button>
              </div>
            </form>
          </div>

        </div>

        {/* Right configurations: Audit and migration */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Disaster Data backup / restore */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="p-1 px-2.5 bg-emerald-50 text-emerald-800 rounded">3</span>
              <span>Disaster database Backup & Restore</span>
            </h3>

            {restoreFileError && (
              <div className="p-3 bg-red-50 border border-red-150 text-red-700 text-xs rounded-xl">
                {restoreFileError}
              </div>
            )}
            {restoreFileSuccess && (
              <div className="p-3 bg-green-50 border border-green-250 text-green-800 text-xs rounded-xl">
                {restoreFileSuccess}
              </div>
            )}

            <div className="space-y-4">
              {/* Backup triggers */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <p className="text-xs font-bold text-slate-700">Backup State file (.json)</p>
                <p className="text-[10px] text-slate-500 leading-relaxed">Save medicines catalog, purchase registers, logs, and financial records safely to a localized client file storage disk.</p>
                
                <button
                  type="button"
                  onClick={onBackupDatabase}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <HardDriveDownload className="h-4 w-4" />
                  <span>Download Backup Dump File</span>
                </button>
              </div>

              {/* Restore triggers */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <p className="text-xs font-bold text-slate-700">Restore State file (.json)</p>
                <p className="text-[10px] text-slate-500 leading-relaxed">Choose previous backup exports to override this browser's active cache. WARNING: Current local shelf settings will be over-written immediately.</p>
                
                <label className="w-full py-2 bg-slate-600 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer text-center select-none shadow-sm pb-2 pt-2 block">
                  <HardDriveUpload className="h-4 w-4" />
                  <span>Upload Backup (.json)</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleRestoreFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Activity Log traces */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-100 pb-2">
              <Clock className="h-4 w-4 text-emerald-600" />
              <span>Realtime Audit Logs trace</span>
            </h3>

            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {logs.length > 0 ? (
                [...logs].reverse().map((log) => (
                  <div key={log.id} className="p-2.5 bg-slate-50 border border-slate-100/60 rounded-xl leading-relaxed text-[11px] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-750 text-emerald-800">{log.action}</span>
                      <span className="font-mono text-[9px] text-slate-400 font-semibold uppercase">
                        {new Date(log.timestamp).toLocaleTimeString('en-PK', { timeZone: 'Asia/Karachi' })}
                      </span>
                    </div>
                    <p className="text-slate-500">{log.details}</p>
                    <span className="block text-[9px] text-slate-400">User: {log.user}</span>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-slate-400 text-xs">
                  Zero recent activity logs traced.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
