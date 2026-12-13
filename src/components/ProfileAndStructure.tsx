import { useState } from 'react';
import { FOUNDATION_PROFILE, FOUNDATION_STRUCTURE, SCHOOL_PRINCIPALS } from '../data/schoolData';
import { YayasanLogo } from './BrandLogos';

type ProfileTab = 'tentang' | 'visi-misi';

export function ProfileAndStructure() {
  const [profileTab, setProfileTab] = useState<ProfileTab>('tentang');

  return (
    <>
      {/* Bagian 1: Profil Yayasan & Sekolah (Simpel & Jelas) */}
      <section id="profil" className="py-12 sm:py-14 lg:py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-[#EA580C] mb-2">
                01. Profil Yayasan &amp; Sekolah
              </p>
              <h2 className="font-[Arial,sans-serif] text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F294A] mb-3 sm:mb-4">
                {FOUNDATION_PROFILE.name}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-5 sm:mb-6">
                {FOUNDATION_PROFILE.address}
              </p>

              <div
                role="tablist"
                aria-label="Pilih informasi profil"
                className="grid grid-cols-2 sm:inline-flex p-1.5 bg-white border border-slate-200/90 shadow-sm rounded-xl w-full sm:w-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={profileTab === 'tentang'}
                  onClick={() => setProfileTab('tentang')}
                  className={`px-4 min-h-[44px] text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center ${
                    profileTab === 'tentang'
                      ? 'bg-[#0F294A] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0F294A]'
                  }`}
                >
                  Tentang Yayasan
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={profileTab === 'visi-misi'}
                  onClick={() => setProfileTab('visi-misi')}
                  className={`px-4 min-h-[44px] text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center ${
                    profileTab === 'visi-misi'
                      ? 'bg-[#0F294A] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0F294A]'
                  }`}
                >
                  Visi &amp; Misi
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-8 shadow-[0_12px_36px_-18px_rgba(15,41,74,0.12)]">
              {profileTab === 'tentang' ? (
                <div>
                  <div className="flex items-center gap-3.5 pb-4 mb-5 border-b border-slate-200/80">
                    <YayasanLogo className="w-14 h-12 sm:w-16 sm:h-13 shrink-0" variant="light" />
                    <div>
                      <h3 className="font-[Arial,sans-serif] text-xl sm:text-2xl font-semibold text-[#0F294A]">
                        Mengenal Cahaya Qolbu
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Lembaga Pendidikan Islam Terpadu · KOBER, TK IT &amp; SDIT
                      </p>
                    </div>
                  </div>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                    {FOUNDATION_PROFILE.aboutText}
                  </p>
                  <div className="pt-4 sm:pt-5 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 text-sm">
                    <div className="py-2.5 sm:py-0 sm:pr-4">
                      <span className="text-xs text-slate-500 block">Jenjang Sekolah</span>
                      <span className="font-semibold text-[#0F294A]">KOBER, TK IT &amp; SDIT</span>
                    </div>
                    <div className="py-2.5 sm:py-0 sm:px-4">
                      <span className="text-xs text-slate-500 block">Kurikulum Inti</span>
                      <span className="font-semibold text-[#0F294A]">Karakter &amp; Cambridge</span>
                    </div>
                    <div className="pt-2.5 sm:pt-0 sm:pl-4">
                      <span className="text-xs text-slate-500 block">Program Belajar</span>
                      <span className="font-semibold text-[#0F294A]">Fullday &amp; Boarding</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-xs font-semibold text-[#EA580C] mb-2">Visi Institusi</p>
                  <blockquote className="p-5 sm:p-6 bg-gradient-to-br from-[#0F294A] to-[#08182E] text-white rounded-2xl font-display text-base sm:text-lg leading-relaxed mb-6 shadow-md shadow-[#0F294A]/15 border border-white/10">
                    “{FOUNDATION_PROFILE.vision}”
                  </blockquote>
                  <p className="text-xs font-semibold text-[#1D4ED8] mb-3">Misi Pendidikan</p>
                  <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
                    {FOUNDATION_PROFILE.missions.map((m) => (
                      <div key={m.index} className="py-3.5 flex gap-3.5 items-start">
                        <span className="font-mono text-xs font-semibold text-[#EA580C] tabular-nums pt-0.5">
                          {m.index}.
                        </span>
                        <div>
                          <h4 className="text-sm font-semibold text-[#0F294A]">{m.title}</h4>
                          <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                            {m.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bagian 2: Struktur Sederhana Yayasan & Sekolah */}
      <section id="struktur" className="py-12 sm:py-14 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8 sm:mb-10">
            <p className="text-xs font-semibold tracking-wider text-[#1D4ED8] mb-2">
              02. Struktur Organisasi
            </p>
            <h2 className="font-[Arial,sans-serif] text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F294A]">
              Pimpinan Yayasan &amp; Kepala Sekolah
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base leading-relaxed">
              Tata kelola yang ringkas dan langsung berfokus pada pendampingan peserta didik di
              setiap jenjang.
            </p>
          </div>

          {/* Struktur Yayasan: Hanya Pembina / Pendiri dan Ketua Yayasan */}
          <div className="mb-9 sm:mb-10">
            <h3 className="text-sm font-semibold text-[#EA580C] mb-3.5 sm:mb-4">Struktur Yayasan</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {FOUNDATION_STRUCTURE.map((node) => (
                <div
                  key={node.id}
                  className="p-5 sm:p-7 rounded-2xl bg-gradient-to-br from-[#0F294A] via-[#0D2340] to-[#08182E] text-white border border-white/10 shadow-[0_14px_34px_-16px_rgba(8,24,46,0.4)]"
                >
                  <p className="text-xs font-semibold text-[#F97316] mb-1">{node.role}</p>
                  <h4 className="font-[Arial,sans-serif] text-lg sm:text-xl font-semibold text-white">
                    {node.person}
                  </h4>
                  <p className="text-xs text-slate-300 mt-0.5 mb-3">{node.unit}</p>
                  <p className="text-sm text-slate-200 leading-relaxed pt-3 border-t border-white/15">
                    {node.mandate}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Struktur Sekolah PAUD, TK, SDIT: Hanya Kepala Sekolah */}
          <div>
            <h3 className="text-sm font-semibold text-[#1D4ED8] mb-3.5 sm:mb-4">
              Struktur Kepala Sekolah Tiap Jenjang
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {SCHOOL_PRINCIPALS.map((principal) => (
                <div
                  key={principal.id}
                  className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-[0_6px_24px_-12px_rgba(15,41,74,0.1)]"
                >
                  <p className="text-xs font-semibold text-[#EA580C] mb-1">{principal.unit}</p>
                  <h4 className="text-base sm:text-lg font-semibold text-[#0F294A]">{principal.role}</h4>
                  <p className="text-sm font-semibold text-[#1D4ED8] mt-1 mb-3">
                    {principal.person}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed pt-3 border-t border-slate-100">
                    {principal.mandate}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
