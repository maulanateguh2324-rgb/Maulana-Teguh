import { useState, useEffect, FormEvent } from 'react';
import { User } from 'firebase/auth';
import {
  FileSpreadsheet,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Plus,
  Link2,
  X,
} from 'lucide-react';
import {
  initAuth,
  googleSignInForSheets,
  logoutGoogle,
  getSheetsAccessToken,
} from '../lib/firebase';
import {
  ADMIN_EMAIL,
  fetchAllRegistrationsAdmin,
  getSheetConfigAdmin,
  markRegistrationsSyncedAdmin,
  PersistentSpmbRegistration,
  saveSheetConfigAdmin,
  SheetConfigSetting,
  updateRegistrationStatusAdmin,
} from '../lib/spmbService';
import {
  createSpmbSpreadsheet,
  fetchSpreadsheetMetadata,
  readSheetRows,
  syncRegistrationsToSpreadsheet,
} from '../lib/googleSheetsService';

const LEVEL_SHORT: Record<string, string> = {
  paud: 'KOBER',
  tk: 'TK IT',
  sdit: 'SDIT',
};

export function SpmbAdminSheetsPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [registrations, setRegistrations] = useState<PersistentSpmbRegistration[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [sheetConfig, setSheetConfig] = useState<SheetConfigSetting | null>(null);

  const [manualSheetInput, setManualSheetInput] = useState('');
  const [availableTabs, setAvailableTabs] = useState<string[]>([]);
  const [selectedTab, setSelectedTab] = useState('');
  const [googleFormUrl, setGoogleFormUrl] = useState('');

  const [sheetPreviewRows, setSheetPreviewRows] = useState<string[][] | null>(null);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  // Mandatory confirmation dialog state before mutating/overwriting Google Sheets data
  const [confirmSyncOpen, setConfirmSyncOpen] = useState(false);

  // Edit status modal state
  const [editingReg, setEditingReg] = useState<PersistentSpmbRegistration | null>(null);
  const [editStatus, setEditStatus] =
    useState<PersistentSpmbRegistration['status']>('Menunggu Verifikasi Berkas');
  const [editSchedule, setEditSchedule] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const isAuthorizedAdmin =
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    const unsub = initAuth((currentUser, token) => {
      setUser(currentUser);
      setAccessToken(token ?? getSheetsAccessToken());
    });
    return () => unsub();
  }, []);

  const loadAdminData = async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingData(true);
    setActionError('');
    try {
      const [regs, cfg] = await Promise.all([
        fetchAllRegistrationsAdmin(),
        getSheetConfigAdmin(),
      ]);
      setRegistrations(regs);
      if (cfg) {
        setSheetConfig(cfg);
        setSelectedTab(cfg.sheetName);
        setAvailableTabs([cfg.sheetName]);
        setGoogleFormUrl(cfg.googleFormUrl || '');
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Gagal memuat data pendaftar permanen.'
      );
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAuthorizedAdmin) {
      loadAdminData();
    } else {
      setRegistrations([]);
      setSheetConfig(null);
    }
  }, [isAuthorizedAdmin]);

  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    setActionError('');
    setActionMessage('');
    try {
      const res = await googleSignInForSheets();
      if (res) {
        setUser(res.user);
        setAccessToken(res.accessToken);
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logoutGoogle();
    setUser(null);
    setAccessToken(null);
    setSheetPreviewRows(null);
    setActionMessage('');
    setActionError('');
  };

  const requireValidToken = async (): Promise<string | null> => {
    const token = accessToken ?? getSheetsAccessToken();
    if (token) return token;
    const res = await googleSignInForSheets();
    if (res?.accessToken) {
      setAccessToken(res.accessToken);
      return res.accessToken;
    }
    return null;
  };

  const handleCreateNewSpreadsheet = async () => {
    setBusyAction(true);
    setActionError('');
    setActionMessage('');
    try {
      const token = await requireValidToken();
      if (!token) throw new Error('Sesi Google Sheets belum aktif. Silakan masuk ulang.');

      const meta = await createSpmbSpreadsheet(token);
      const tabName = meta.sheetNames[0] || 'Pendaftar SPMB';
      const newCfg: SheetConfigSetting = {
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        spreadsheetUrl: meta.spreadsheetUrl,
        sheetName: tabName,
        googleFormUrl: googleFormUrl.trim(),
        lastSyncedAt: '',
        updatedByEmail: user?.email || ADMIN_EMAIL,
      };
      await saveSheetConfigAdmin(newCfg);
      setSheetConfig(newCfg);
      setAvailableTabs(meta.sheetNames);
      setSelectedTab(tabName);
      setActionMessage(`Google Spreadsheet "${meta.title}" berhasil dibuat dan ditautkan.`);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Gagal membuat Google Spreadsheet baru.'
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleLinkExistingSpreadsheet = async (e: FormEvent) => {
    e.preventDefault();
    if (!manualSheetInput.trim()) return;
    setBusyAction(true);
    setActionError('');
    setActionMessage('');
    try {
      const token = await requireValidToken();
      if (!token) throw new Error('Sesi Google Sheets belum aktif. Silakan masuk ulang.');

      const meta = await fetchSpreadsheetMetadata(token, manualSheetInput);
      const firstTab = meta.sheetNames[0] || 'Sheet1';
      const newCfg: SheetConfigSetting = {
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        spreadsheetUrl: meta.spreadsheetUrl,
        sheetName: firstTab,
        googleFormUrl: googleFormUrl.trim(),
        lastSyncedAt: sheetConfig?.lastSyncedAt || '',
        updatedByEmail: user?.email || ADMIN_EMAIL,
      };
      await saveSheetConfigAdmin(newCfg);
      setSheetConfig(newCfg);
      setAvailableTabs(meta.sheetNames);
      setSelectedTab(firstTab);
      setManualSheetInput('');
      setActionMessage(`Berhasil terhubung ke Spreadsheet "${meta.title}".`);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Gagal menghubungkan Spreadsheet.'
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleTabChange = async (newTab: string) => {
    setSelectedTab(newTab);
    if (!sheetConfig) return;
    const updated = { ...sheetConfig, sheetName: newTab };
    setSheetConfig(updated);
    try {
      await saveSheetConfigAdmin(updated);
    } catch {
      // ignore non-critical save failure
    }
  };

  const handleSaveGoogleFormLink = async () => {
    if (!sheetConfig) {
      setActionError('Hubungkan atau buat Google Spreadsheet terlebih dahulu.');
      return;
    }
    setBusyAction(true);
    setActionError('');
    try {
      const updated = {
        ...sheetConfig,
        googleFormUrl: googleFormUrl.trim(),
        updatedByEmail: user?.email || ADMIN_EMAIL,
      };
      await saveSheetConfigAdmin(updated);
      setSheetConfig(updated);
      setActionMessage('Tautan Google Form & konfigurasi spreadsheet tersimpan permanen.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal menyimpan tautan.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleExecuteSyncToSheet = async () => {
    if (!sheetConfig) return;
    setConfirmSyncOpen(false);
    setBusyAction(true);
    setActionError('');
    setActionMessage('');
    try {
      const token = await requireValidToken();
      if (!token) throw new Error('Sesi Google Sheets belum aktif. Silakan masuk ulang.');

      const targetTab = selectedTab || sheetConfig.sheetName;
      const syncedCount = await syncRegistrationsToSpreadsheet(
        token,
        sheetConfig.spreadsheetId,
        targetTab,
        registrations
      );

      await markRegistrationsSyncedAdmin(
        registrations.filter((r) => !r.syncedToSheet).map((r) => r.registrationNumber)
      );

      const nowStr = new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());

      const updatedCfg: SheetConfigSetting = {
        ...sheetConfig,
        sheetName: targetTab,
        lastSyncedAt: `${nowStr} WIB`,
        updatedByEmail: user?.email || ADMIN_EMAIL,
      };
      await saveSheetConfigAdmin(updatedCfg);
      setSheetConfig(updatedCfg);
      setRegistrations((prev) => prev.map((r) => ({ ...r, syncedToSheet: true })));

      const rows = await readSheetRows(token, sheetConfig.spreadsheetId, targetTab);
      setSheetPreviewRows(rows);
      setActionMessage(
        `${syncedCount} data pendaftar SPMB berhasil disinkronkan ke Google Spreadsheet "${sheetConfig.spreadsheetTitle}".`
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Gagal menyinkronkan data ke Google Sheets.'
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleReadSheetPreview = async () => {
    if (!sheetConfig) return;
    setBusyAction(true);
    setActionError('');
    try {
      const token = await requireValidToken();
      if (!token) throw new Error('Sesi Google Sheets belum aktif. Silakan masuk ulang.');
      const rows = await readSheetRows(
        token,
        sheetConfig.spreadsheetId,
        selectedTab || sheetConfig.sheetName
      );
      setSheetPreviewRows(rows);
      setActionMessage(`Membaca ${Math.max(0, rows.length - 1)} baris data dari Google Sheets.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal membaca Google Sheets.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveStatusEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingReg) return;
    setBusyAction(true);
    setActionError('');
    try {
      await updateRegistrationStatusAdmin(editingReg.registrationNumber, {
        status: editStatus,
        observationSchedule: editSchedule,
        notes: editNotes,
      });
      setRegistrations((prev) =>
        prev.map((item) =>
          item.registrationNumber === editingReg.registrationNumber
            ? {
                ...item,
                status: editStatus,
                observationSchedule: editSchedule,
                notes: editNotes,
              }
            : item
        )
      );
      setActionMessage(
        `Status ${editingReg.studentName} diperbarui permanen di basis data.`
      );
      setEditingReg(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal memperbarui status.');
    } finally {
      setBusyAction(false);
    }
  };

  // Case 1: Not signed in or missing Sheets token -> show Sign in with Google button
  if (!user) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="max-w-xl">
          <p className="text-xs font-semibold text-[#1D4ED8] mb-1.5">
            Panel Panitia SPMB &amp; Integrasi Google Sheets
          </p>
          <h3 className="font-display text-2xl font-semibold text-[#0F294A] mb-3">
            Masuk dengan Akun Google Panitia
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Seluruh data pendaftar yang masuk melalui formulir tersimpan permanen di basis data
            cloud sekolah. Masuk menggunakan akun Google Panitia untuk melihat rekap data
            pendaftar, mengubah status seleksi, dan menyinkronkan data langsung ke{' '}
            <strong>Google Spreadsheet</strong>.
          </p>

          {actionError && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg bg-[#FFF7ED] border border-[#EA580C]/40 flex items-start gap-2 text-sm text-[#9A3412]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EA580C]" />
              <span>{actionError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoggingIn}
            className="gsi-material-button"
          >
            <div className="gsi-material-button-state" />
            <div className="gsi-material-button-content-wrapper">
              <div className="gsi-material-button-icon">
                <svg
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                  style={{ display: 'block' }}
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
              </div>
              <span className="gsi-material-button-contents">
                {isLoggingIn ? 'Menghubungkan...' : 'Sign in with Google'}
              </span>
            </div>
          </button>
        </div>
      </div>
    );
  }

  // Case 2: Signed in, but not the authorized admin account
  if (!isAuthorizedAdmin) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-200">
          <div>
            <p className="text-xs text-slate-500">Masuk sebagai</p>
            <p className="text-sm font-semibold text-[#0F294A]">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Akses rekap data pribadi orang tua dan sinkronisasi Google Spreadsheet hanya tersedia
          untuk akun admin Panitia SPMB terverifikasi. Untuk mendaftar atau mengecek status siswa,
          silakan gunakan tab <strong>Formulir Daftar</strong> atau <strong>Cek Status</strong>.
        </p>
      </div>
    );
  }

  // Case 3: Authorized Admin Panel + Google Sheets Sync
  return (
    <div className="space-y-6">
      {/* Top Admin Status Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8]">
            Admin Panitia SPMB Terverifikasi · Basis Data Cloud Permanen
          </p>
          <p className="text-sm font-semibold text-[#0F294A] mt-0.5">
            {user.displayName || 'Admin Yayasan'} ({user.email})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {!accessToken && (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Aktifkan Izin Google Sheets
            </button>
          )}
          <button
            type="button"
            onClick={loadAdminData}
            disabled={loadingData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F294A] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Muat Ulang Data</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className="p-4 rounded-xl bg-white border border-[#1D4ED8]/30 flex items-start gap-2.5 text-sm text-[#0F294A]">
          <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
          <span>{actionMessage}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-[#FFF7ED] border border-[#EA580C]/40 flex items-start gap-2.5 text-sm text-[#9A3412]"
        >
          <AlertCircle className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Google Sheets & Google Form Integration Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-200">
          <div className="flex items-start gap-3">
            <FileSpreadsheet className="w-6 h-6 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-xl font-semibold text-[#0F294A]">
                Integrasi Google Spreadsheet &amp; Google Form
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Simpan dan sinkronkan seluruh data pendaftar SPMB langsung ke Google Sheets akun
                sekolah.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCreateNewSpreadsheet}
            disabled={busyAction}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Google Spreadsheet Baru</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Connect / Active Sheet */}
          <div className="lg:col-span-7 space-y-4">
            {sheetConfig ? (
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs text-slate-500 block">
                      Spreadsheet Terhubung
                    </span>
                    <p className="text-base font-semibold text-[#0F294A]">
                      {sheetConfig.spreadsheetTitle}
                    </p>
                    <p className="font-mono text-xs text-slate-500 mt-0.5">
                      ID: {sheetConfig.spreadsheetId}
                    </p>
                  </div>
                  <a
                    href={sheetConfig.spreadsheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-white border border-slate-300 hover:border-[#1D4ED8] rounded-lg"
                  >
                    <span>Buka Google Sheets</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200">
                  <div className="flex items-center gap-2 text-xs">
                    <label htmlFor="sheet-tab-select" className="text-slate-600 font-medium">
                      Tab Sheet:
                    </label>
                    <select
                      id="sheet-tab-select"
                      value={selectedTab || sheetConfig.sheetName}
                      onChange={(e) => handleTabChange(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-800"
                    >
                      {(availableTabs.length > 0
                        ? availableTabs
                        : [sheetConfig.sheetName]
                      ).map((tab) => (
                        <option key={tab} value={tab}>
                          {tab}
                        </option>
                      ))}
                    </select>
                  </div>

                  {sheetConfig.lastSyncedAt && (
                    <span className="text-xs text-slate-500 tabular-nums">
                      Sinkron terakhir: {sheetConfig.lastSyncedAt}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setConfirmSyncOpen(true)}
                    disabled={busyAction || registrations.length === 0}
                    className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0F294A] hover:bg-[#163B6B] rounded-lg cursor-pointer disabled:opacity-50"
                  >
                    Sinkronkan {registrations.length} Pendaftar ke Sheets
                  </button>
                  <button
                    type="button"
                    onClick={handleReadSheetPreview}
                    disabled={busyAction}
                    className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#0F294A] bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer disabled:opacity-50"
                  >
                    Baca Isi Google Sheets
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-slate-600">
                Belum ada Google Spreadsheet yang ditautkan. Klik{' '}
                <strong>Buat Google Spreadsheet Baru</strong> atau tempelkan link Spreadsheet
                yang sudah ada di bawah ini.
              </div>
            )}

            <form onSubmit={handleLinkExistingSpreadsheet} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={manualSheetInput}
                onChange={(e) => setManualSheetInput(e.target.value)}
                placeholder="Tempel ID atau URL Google Spreadsheet yang sudah ada..."
                aria-label="ID atau URL Google Spreadsheet"
                className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
              />
              <button
                type="submit"
                disabled={busyAction || !manualSheetInput.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#0F294A] bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Hubungkan</span>
              </button>
            </form>
          </div>

          {/* Right: Companion Google Form URL */}
          <div className="lg:col-span-5 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between">
            <div>
              <label htmlFor="google-form-url" className="block text-sm font-semibold text-[#0F294A] mb-1">
                Tautan Google Form Pendamping (Opsional)
              </label>
              <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                Jika Yayasan juga membagikan formulir Google Form resmi, tempel tautannya di sini
                agar muncul di halaman formulir SPMB.
              </p>
              <input
                id="google-form-url"
                type="url"
                value={googleFormUrl}
                onChange={(e) => setGoogleFormUrl(e.target.value)}
                placeholder="https://docs.google.com/forms/d/e/..."
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveGoogleFormLink}
              disabled={busyAction || !sheetConfig}
              className="mt-3 self-start px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer disabled:opacity-50"
            >
              Simpan Tautan Form
            </button>
          </div>
        </div>

        {/* Live Google Sheets Read Preview */}
        {sheetPreviewRows && (
          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-[#0F294A]">
                Pratinjau Data Langsung dari Google Sheets ({Math.max(0, sheetPreviewRows.length - 1)} baris)
              </p>
              <button
                type="button"
                onClick={() => setSheetPreviewRows(null)}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Tutup Pratinjau
              </button>
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="min-w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    {(sheetPreviewRows[0] || []).slice(0, 7).map((col, idx) => (
                      <th key={idx} className="px-3 py-2 font-semibold whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {sheetPreviewRows.slice(1, 8).map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.slice(0, 7).map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 text-slate-700 whitespace-nowrap tabular-nums">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {sheetPreviewRows.length <= 1 && (
                    <tr>
                      <td colSpan={7} className="px-3 py-4 text-center text-slate-500">
                        Belum ada baris data pendaftar di Google Sheets.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Permanent Firestore Registrations Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#0F294A]">
              Daftar Pendaftar Permanen ({registrations.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Seluruh data formulir yang dikirim orang tua tersimpan permanen di basis data sekolah.
            </p>
          </div>
        </div>

        {loadingData ? (
          <p className="text-sm text-slate-500 py-6">Memuat data pendaftar...</p>
        ) : registrations.length === 0 ? (
          <p className="text-sm text-slate-500 py-6">
            Belum ada pendaftar baru di basis data cloud. Silakan uji kirim formulir pada tab{' '}
            <strong>Formulir Daftar</strong>.
          </p>
        ) : (
          <>
            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              {registrations.map((reg) => (
                <div key={reg.registrationNumber} className="p-4 bg-white space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {reg.registrationNumber}
                      </span>
                      <h4 className="text-base font-semibold text-[#0F294A]">{reg.studentName}</h4>
                    </div>
                    <span className="text-xs font-semibold text-[#EA580C] text-right">
                      {reg.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                    <div>
                      <span className="text-slate-400 block">Jenjang</span>
                      <span className="font-medium text-slate-800">
                        {LEVEL_SHORT[reg.level] || reg.level} · {reg.programMode}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Orang Tua</span>
                      <span className="font-medium text-slate-800 block">{reg.parentName}</span>
                      <span className="tabular-nums block">{reg.parentPhone}</span>
                      <span className="text-slate-500 break-all block">{reg.parentEmail}</span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs">
                    <span className="text-slate-500">
                      Sheets: {reg.syncedToSheet ? 'Tersinkron' : 'Belum sinkron'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingReg(reg);
                        setEditStatus(reg.status);
                        setEditSchedule(reg.observationSchedule);
                        setEditNotes(reg.notes);
                      }}
                      className="min-h-[38px] px-3 font-semibold text-[#1D4ED8] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      Ubah Status
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-lg">
              <table className="min-w-full text-xs sm:text-sm text-left">
                <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold whitespace-nowrap">No. Registrasi</th>
                    <th className="px-3.5 py-2.5 font-semibold whitespace-nowrap">Calon Siswa</th>
                    <th className="px-3.5 py-2.5 font-semibold whitespace-nowrap">Jenjang &amp; Program</th>
                    <th className="px-3.5 py-2.5 font-semibold whitespace-nowrap">Orang Tua / WA</th>
                    <th className="px-3.5 py-2.5 font-semibold whitespace-nowrap">Status</th>
                    <th className="px-3.5 py-2.5 font-semibold whitespace-nowrap">Sheets</th>
                    <th className="px-3.5 py-2.5 font-semibold whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {registrations.map((reg) => (
                    <tr key={reg.registrationNumber} className="hover:bg-slate-50/70">
                      <td className="px-3.5 py-3 font-mono text-xs text-[#0F294A] tabular-nums whitespace-nowrap">
                        {reg.registrationNumber}
                      </td>
                      <td className="px-3.5 py-3">
                        <span className="font-semibold text-[#0F294A] block">{reg.studentName}</span>
                        <span className="text-xs text-slate-500">{reg.submittedAt}</span>
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <span className="font-medium text-slate-800">
                          {LEVEL_SHORT[reg.level] || reg.level}
                        </span>
                        <span className="text-xs text-slate-500 block">{reg.programMode}</span>
                      </td>
                      <td className="px-3.5 py-3">
                        <span className="text-slate-800 block">{reg.parentName}</span>
                        <span className="text-xs text-slate-500 tabular-nums block">{reg.parentPhone}</span>
                        <span className="text-xs text-slate-500 block">{reg.parentEmail}</span>
                      </td>
                      <td className="px-3.5 py-3 text-xs font-semibold text-[#EA580C]">
                        {reg.status}
                      </td>
                      <td className="px-3.5 py-3 text-xs text-slate-600 whitespace-nowrap">
                        {reg.syncedToSheet ? 'Tersinkron' : 'Belum sinkron'}
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingReg(reg);
                            setEditStatus(reg.status);
                            setEditSchedule(reg.observationSchedule);
                            setEditNotes(reg.notes);
                          }}
                          className="text-xs font-semibold text-[#1D4ED8] hover:text-[#EA580C] cursor-pointer"
                        >
                          Ubah Status
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Mandatory Confirmation Dialog for Mutating Google Spreadsheet Data */}
      {confirmSyncOpen && sheetConfig && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#08182E]/70 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="bg-white rounded-t-2xl sm:rounded-xl max-w-md w-full p-6 border border-slate-200 shadow-xl">
            <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto mb-4 sm:hidden" />
            <h4 className="font-display text-xl font-semibold text-[#0F294A] mb-2">
              Konfirmasi Sinkronisasi Google Sheets
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed mb-5">
              Anda akan memperbarui isi tab{' '}
              <strong>{selectedTab || sheetConfig.sheetName}</strong> pada Google Spreadsheet{' '}
              <strong>&ldquo;{sheetConfig.spreadsheetTitle}&rdquo;</strong> dengan{' '}
              <strong>{registrations.length}</strong> data pendaftar SPMB terbaru. Data lama pada
              rentang <span className="font-mono text-xs">A1:N1000</span> akan diperbarui sesuai
              basis data permanen sekolah.
            </p>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmSyncOpen(false)}
                className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleExecuteSyncToSheet}
                className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer"
              >
                Konfirmasi &amp; Sinkronkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Registrant Status Modal */}
      {editingReg && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#08182E]/70 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="bg-white rounded-t-2xl sm:rounded-xl max-w-lg w-full p-6 border border-slate-200 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <div>
                <span className="font-mono text-xs text-slate-500">
                  {editingReg.registrationNumber}
                </span>
                <h4 className="font-display text-xl font-semibold text-[#0F294A]">
                  {editingReg.studentName}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setEditingReg(null)}
                aria-label="Tutup modal"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 hover:text-[#0F294A] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStatusEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                  Status Seleksi
                </label>
                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as PersistentSpmbRegistration['status'])
                  }
                  className="w-full px-3 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg"
                >
                  <option value="Menunggu Verifikasi Berkas">Menunggu Verifikasi Berkas</option>
                  <option value="Jadwal Observasi Siswa">Jadwal Observasi Siswa</option>
                  <option value="Diterima — Daftar Ulang">Diterima — Daftar Ulang</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                  Jadwal Observasi
                </label>
                <input
                  type="text"
                  value={editSchedule}
                  onChange={(e) => setEditSchedule(e.target.value)}
                  className="w-full px-3 min-h-[44px] text-base sm:text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F294A] mb-1">
                  Catatan Panitia untuk Orang Tua
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingReg(null)}
                  className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer disabled:opacity-50"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
