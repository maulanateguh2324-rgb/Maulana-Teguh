import { useState, useEffect, FormEvent } from 'react';
import {
  CheckCircle2,
  Copy,
  Search,
  AlertCircle,
  Calendar,
  FileCheck2,
  Database,
} from 'lucide-react';
import {
  EDUCATION_LEVELS,
  EducationLevelId,
  INITIAL_SPMB_RECORDS,
  SPMB_REQUIREMENTS,
  SPMB_WAVES,
} from '../data/schoolData';
import {
  lookupPublicStatus,
  PersistentSpmbRegistration,
  PublicStatusRecord,
  submitSpmbRegistration,
} from '../lib/spmbService';
import { SpmbAdminSheetsPanel } from './SpmbAdminSheetsPanel';

export type SpmbTab = 'jadwal' | 'daftar' | 'status' | 'admin';

interface SpmbSectionProps {
  activeTab: SpmbTab;
  onTabChange: (tab: SpmbTab) => void;
  preselectedLevel: EducationLevelId;
}

const LEVEL_NAMES: Record<EducationLevelId, string> = {
  paud: 'KOBER (Kelompok Bermain) Cahaya Qolbu',
  tk: 'TK IT (Taman Kanak-Kanak Islam Terpadu) Cahaya Qolbu',
  sdit: 'SDIT Cahaya Qolbu',
};

export function SpmbSection({
  activeTab,
  onTabChange,
  preselectedLevel,
}: SpmbSectionProps) {
  const [studentName, setStudentName] = useState('');
  const [birthInfo, setBirthInfo] = useState('');
  const [level, setLevel] = useState<EducationLevelId>(preselectedLevel);
  const [programMode, setProgramMode] = useState<'Fullday School' | 'Boarding School'>(
    'Fullday School'
  );
  const [previousSchool, setPreviousSchool] = useState('');
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [address, setAddress] = useState('');
  const [agreed, setAgreed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedRecord, setSubmittedRecord] =
    useState<PersistentSpmbRegistration | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupResult, setLookupResult] = useState<PublicStatusRecord | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupSearched, setLookupSearched] = useState(false);

  useEffect(() => {
    setLevel(preselectedLevel);
    if (preselectedLevel !== 'sdit') {
      setProgramMode('Fullday School');
    }
  }, [preselectedLevel]);

  const handleSubmitRegistration = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (studentName.trim().length < 3) {
      setFormError('Mohon isi nama lengkap calon siswa minimal 3 karakter.');
      return;
    }
    if (!birthInfo.trim() || birthInfo.trim().length < 4) {
      setFormError('Mohon isi tempat dan tanggal lahir calon siswa.');
      return;
    }
    if (parentName.trim().length < 3) {
      setFormError('Mohon isi nama lengkap orang tua atau wali.');
      return;
    }
    if (parentPhone.replace(/\D/g, '').length < 9) {
      setFormError('Nomor WhatsApp orang tua minimal terdiri dari 9 digit angka.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmail.trim())) {
      setFormError('Format alamat email belum valid.');
      return;
    }
    if (!agreed) {
      setFormError('Mohon centang pernyataan persetujuan data terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const savedRecord = await submitSpmbRegistration({
        studentName,
        birthInfo,
        level,
        programMode,
        previousSchool,
        parentName,
        parentPhone,
        parentEmail,
        address,
      });

      setSubmittedRecord(savedRecord);
      setLookupQuery(savedRecord.registrationNumber);
      setLookupResult({
        registrationNumber: savedRecord.registrationNumber,
        studentName: savedRecord.studentName,
        level: savedRecord.level,
        programMode: savedRecord.programMode,
        submittedAt: savedRecord.submittedAt,
        status: savedRecord.status,
        observationSchedule: savedRecord.observationSchedule,
        notes: savedRecord.notes,
      });
      setLookupSearched(true);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? 'Gagal menyimpan pendaftaran ke basis data cloud. Silakan coba beberapa saat lagi.'
          : 'Terjadi gangguan jaringan saat mengirim pendaftaran.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSubmittedRecord(null);
    setStudentName('');
    setBirthInfo('');
    setPreviousSchool('');
    setParentName('');
    setParentPhone('');
    setParentEmail('');
    setAddress('');
    setAgreed(false);
    setFormError('');
  };

  const handleCopyRegNumber = async (regNumber: string) => {
    try {
      await navigator.clipboard.writeText(regNumber);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleLookup = async (e?: FormEvent, queryOverride?: string) => {
    if (e) e.preventDefault();
    const target = (queryOverride ?? lookupQuery).trim().toUpperCase();
    setLookupSearched(true);
    setLookupLoading(true);

    try {
      const cloudRecord = await lookupPublicStatus(target);
      if (cloudRecord) {
        setLookupResult(cloudRecord);
      } else {
        const sampleFallback =
          INITIAL_SPMB_RECORDS.find(
            (r) => r.registrationNumber.toUpperCase() === target
          ) ?? null;
        setLookupResult(sampleFallback);
      }
    } catch {
      setLookupResult(null);
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <section id="spmb" className="py-12 sm:py-14 lg:py-20 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-9">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#EA580C] mb-2">
              04. Pendaftaran SPMB / PPDB 2027/2028
            </p>
            <h2 className="font-[Arial,sans-serif] text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F294A]">
              Penerimaan Murid Baru Cahaya Qolbu
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              Formulir tersimpan permanen di basis data cloud sekolah dan terintegrasi dengan
              Google Spreadsheet panitia SPMB.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Menu SPMB"
            className="grid grid-cols-2 sm:inline-flex gap-1 p-1.5 bg-white border border-slate-200/90 shadow-sm rounded-xl w-full sm:w-auto self-start lg:self-auto"
          >
            {[
              { id: 'jadwal', label: 'Jadwal & Syarat' },
              { id: 'daftar', label: 'Formulir Daftar' },
              { id: 'status', label: 'Cek Status' },
              { id: 'admin', label: 'Admin & Sheets' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(tab.id as SpmbTab)}
                  className={`px-3 sm:px-3.5 min-h-[44px] text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center ${
                    active
                      ? 'bg-gradient-to-r from-[#EA580C] to-[#D94E08] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0F294A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: JADWAL & SYARAT */}
        {activeTab === 'jadwal' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
            <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-[0_12px_36px_-18px_rgba(15,41,74,0.12)]">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <h3 className="font-display text-xl font-semibold text-[#0F294A]">
                  Gelombang Pendaftaran
                </h3>
                <button
                  type="button"
                  onClick={() => onTabChange('daftar')}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Daftar Sekarang
                </button>
              </div>

              <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                {SPMB_WAVES.map((wave) => (
                  <div key={wave.id} className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-5">
                      <p className="text-xs font-semibold text-[#1D4ED8]">{wave.status}</p>
                      <h4 className="text-sm sm:text-base font-semibold text-[#0F294A] mt-0.5">
                        {wave.name}
                      </h4>
                      <p className="text-xs font-mono tabular-nums text-slate-600 mt-1">
                        {wave.period}
                      </p>
                    </div>
                    <div className="sm:col-span-4 text-xs sm:text-sm text-slate-600">
                      {wave.benefit}
                    </div>
                    <div className="sm:col-span-3 text-xs text-slate-600">
                      <span className="text-slate-400 block">Observasi:</span>
                      <span className="font-semibold text-slate-800 tabular-nums">
                        {wave.testDate}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-[0_12px_36px_-18px_rgba(15,41,74,0.12)]">
              <h3 className="text-base font-semibold text-[#0F294A] mb-3">Persyaratan Berkas</h3>
              <ul className="space-y-2.5 text-sm text-slate-600 mb-6">
                {SPMB_REQUIREMENTS.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums pt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{req}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-500">Biaya Formulir:</span>
                <span className="font-semibold text-[#0F294A] tabular-nums">Rp 200.000</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FORMULIR PENDAFTARAN PERMANEN */}
        {activeTab === 'daftar' && (
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-8 shadow-[0_12px_36px_-18px_rgba(15,41,74,0.12)]">
            {submittedRecord ? (
              <div className="max-w-xl mx-auto py-3">
                <div className="flex items-start gap-3 mb-5">
                  <CheckCircle2 className="w-6 h-6 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-[#EA580C]">
                      Tersimpan Permanen di Basis Data Sekolah
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[#0F294A]">
                      Bukti Registrasi SPMB
                    </h3>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 mb-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-200">
                    <div>
                      <span className="text-xs text-slate-500 block">Nomor Registrasi Resmi</span>
                      <span className="font-mono text-xl font-semibold text-[#0F294A] tabular-nums">
                        {submittedRecord.registrationNumber}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyRegNumber(submittedRecord.registrationNumber)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedId ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500">Nama Calon Siswa</dt>
                      <dd className="font-semibold text-[#0F294A]">{submittedRecord.studentName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Jenjang &amp; Program</dt>
                      <dd className="font-semibold text-[#0F294A]">
                        {LEVEL_NAMES[submittedRecord.level]} · {submittedRecord.programMode}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Nama Orang Tua / Wali</dt>
                      <dd className="font-semibold text-[#0F294A]">{submittedRecord.parentName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Kontak Terdaftar</dt>
                      <dd className="font-medium text-slate-700 tabular-nums break-all">
                        {submittedRecord.parentPhone} · {submittedRecord.parentEmail}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Tanggal Daftar</dt>
                      <dd className="font-medium text-slate-700 tabular-nums">
                        {submittedRecord.submittedAt}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Status Berkas</dt>
                      <dd className="font-semibold text-[#EA580C]">{submittedRecord.status}</dd>
                    </div>
                  </dl>
                </div>

                <p className="text-xs text-slate-500 mb-5">
                  Simpan nomor registrasi di atas. Anda dapat memeriksa status pendaftaran kapan
                  saja dari perangkat mana pun melalui tab <strong>Cek Status</strong>.
                </p>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      handleLookup(undefined, submittedRecord.registrationNumber);
                      onTabChange('status');
                    }}
                    className="px-4 py-2.5 text-sm font-semibold text-white bg-[#0F294A] hover:bg-[#163B6B] rounded-lg cursor-pointer"
                  >
                    Cek Status Pendaftaran
                  </button>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    Daftar Siswa Lain
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitRegistration} noValidate>
                <div className="pb-5 mb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-[Arial,sans-serif] text-2xl font-semibold text-[#0F294A]">
                      Formulir Pendaftaran Calon Siswa
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      Data langsung tersimpan permanen di basis data sekolah dan siap disinkronkan
                      ke Google Spreadsheet Panitia.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] shrink-0">
                    <Database className="w-3.5 h-3.5" />
                    <span>Penyimpanan Cloud Permanen</span>
                  </span>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="mb-5 p-3.5 rounded-lg bg-[#FFF7ED] border border-[#EA580C]/40 flex items-start gap-2 text-sm text-[#9A3412]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EA580C]" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label htmlFor="spmb-level" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Jenjang Pendidikan
                    </label>
                    <select
                      id="spmb-level"
                      value={level}
                      onChange={(e) => {
                        const next = e.target.value as EducationLevelId;
                        setLevel(next);
                        if (next !== 'sdit') setProgramMode('Fullday School');
                      }}
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    >
                      {EDUCATION_LEVELS.map((lvl) => (
                        <option key={lvl.id} value={lvl.id}>
                          {lvl.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="spmb-program" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Pilihan Program Sekolah
                    </label>
                    <select
                      id="spmb-program"
                      value={programMode}
                      onChange={(e) =>
                        setProgramMode(e.target.value as 'Fullday School' | 'Boarding School')
                      }
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    >
                      <option value="Fullday School">Fullday School</option>
                      <option value="Boarding School" disabled={level !== 'sdit'}>
                        Boarding School (Khusus SDIT)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="spmb-student" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Nama Lengkap Anak
                    </label>
                    <input
                      id="spmb-student"
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Sesuai Akta Kelahiran"
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>

                  <div>
                    <label htmlFor="spmb-birth" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Tempat &amp; Tanggal Lahir
                    </label>
                    <input
                      id="spmb-birth"
                      type="text"
                      required
                      value={birthInfo}
                      onChange={(e) => setBirthInfo(e.target.value)}
                      placeholder="Contoh: Subang, 10 Mei 2020"
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>

                  <div>
                    <label htmlFor="spmb-prev" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Asal Sekolah / TK IT Sebelumnya
                    </label>
                    <input
                      id="spmb-prev"
                      type="text"
                      value={previousSchool}
                      onChange={(e) => setPreviousSchool(e.target.value)}
                      placeholder="Opsional untuk KOBER / pendaftar awal"
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>

                  <div>
                    <label htmlFor="spmb-parent" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Nama Orang Tua / Wali
                    </label>
                    <input
                      id="spmb-parent"
                      type="text"
                      required
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder="Nama Ayah atau Ibu"
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>

                  <div>
                    <label htmlFor="spmb-phone" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Nomor WhatsApp Aktif
                    </label>
                    <input
                      id="spmb-phone"
                      type="tel"
                      required
                      value={parentPhone}
                      onChange={(e) => setParentPhone(e.target.value)}
                      placeholder="08xx-xxxx-xxxx"
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>

                  <div>
                    <label htmlFor="spmb-email" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Alamat Email
                    </label>
                    <input
                      id="spmb-email"
                      type="email"
                      required
                      value={parentEmail}
                      onChange={(e) => setParentEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="spmb-address" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Alamat Rumah
                    </label>
                    <input
                      id="spmb-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Dusun, Desa, Kecamatan, Kabupaten"
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <label className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 cursor-pointer min-h-[44px] py-1">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#EA580C] focus:ring-[#EA580C]"
                    />
                    <span>Data yang saya isikan di atas adalah benar dan siap diverifikasi.</span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-6 min-h-[48px] text-sm font-semibold text-white bg-gradient-to-r from-[#EA580C] to-[#D94E08] hover:from-[#C2410C] hover:to-[#C2410C] shadow-md shadow-[#EA580C]/20 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? 'Menyimpan...' : 'Kirim Pendaftaran'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: CEK STATUS PERMANEN */}
        {activeTab === 'status' && (
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-8 shadow-[0_12px_36px_-18px_rgba(15,41,74,0.12)]">
            <div className="max-w-2xl">
              <h3 className="font-display text-2xl font-semibold text-[#0F294A]">
                Cek Status Pendaftaran
              </h3>
              <p className="text-sm text-slate-600 mt-1 mb-5">
                Masukkan nomor registrasi resmi untuk memantau status berkas dan jadwal observasi
                langsung dari basis data sekolah.
              </p>

              <form onSubmit={(e) => handleLookup(e)} className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    placeholder="Contoh: SPMB-2027-12345"
                    aria-label="Nomor registrasi"
                    className="w-full pl-10 pr-4 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F294A] hover:bg-[#163B6B] rounded-lg whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {lookupLoading ? 'Mencari...' : 'Cek Status'}
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-6">
                <span>Contoh format nomor:</span>
                {INITIAL_SPMB_RECORDS.map((rec) => (
                  <button
                    key={rec.registrationNumber}
                    type="button"
                    onClick={() => {
                      setLookupQuery(rec.registrationNumber);
                      handleLookup(undefined, rec.registrationNumber);
                    }}
                    className="font-mono text-[#1D4ED8] hover:text-[#EA580C] underline cursor-pointer"
                  >
                    {rec.registrationNumber}
                  </button>
                ))}
              </div>

              {lookupSearched && lookupResult && (
                <div className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 mb-4 border-b border-slate-200">
                    <div>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {lookupResult.registrationNumber} · {lookupResult.submittedAt}
                      </span>
                      <h4 className="font-display text-xl font-semibold text-[#0F294A]">
                        {lookupResult.studentName}
                      </h4>
                      <p className="text-sm text-slate-600">
                        {LEVEL_NAMES[lookupResult.level]} · {lookupResult.programMode}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EA580C]">
                      <FileCheck2 className="w-4 h-4" />
                      <span>{lookupResult.status}</span>
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-slate-700">
                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                      <span>{lookupResult.observationSchedule}</span>
                    </div>
                    <p className="text-slate-600 pt-2 border-t border-slate-200">
                      {lookupResult.notes}
                    </p>
                  </div>
                </div>
              )}

              {lookupSearched && !lookupResult && !lookupLoading && (
                <div className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-slate-600">
                  Nomor registrasi <span className="font-mono font-semibold">{lookupQuery}</span>{' '}
                  tidak ditemukan di basis data. Pastikan penulisan kode sesuai bukti pendaftaran.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: ADMIN & GOOGLE SHEETS */}
        {activeTab === 'admin' && <SpmbAdminSheetsPanel />}
      </div>
    </section>
  );
}
