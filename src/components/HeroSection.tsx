import { ArrowRight, ArrowDownRight } from 'lucide-react';
import { CampusImage } from './CampusImage';

interface HeroSectionProps {
  onOpenSpmb: () => void;
}

const HIGHLIGHTS = [
  {
    value: '3 Jenjang',
    label: 'KOBER, TK IT & SDIT',
    detail: 'Usia dini hingga sekolah dasar',
  },
  {
    value: 'PHBK & Cambridge',
    label: 'Kurikulum Terpadu',
    detail: 'Karakter & wawasan global',
  },
  {
    value: 'Fullday & Boarding',
    label: 'Dua Program',
    detail: 'Harian penuh maupun asrama',
  },
  {
    value: 'Tambakdahan',
    label: 'Kabupaten Subang',
    detail: 'Kamalsari, Desa Kertajaya',
  },
];

export function HeroSection({ onOpenSpmb }: HeroSectionProps) {
  return (
    <section
      id="beranda"
      className="bg-gradient-to-b from-white via-[#FAFBFD] to-[#F3F6FA] border-b border-slate-200/90"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-10 sm:pt-10 sm:pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-[#1D4ED8] mb-2.5">
                Yayasan Pendidikan Cahaya Qolbu · Tambakdahan, Subang
              </p>

              <h1 className="font-[Arial,sans-serif] text-[1.85rem] sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight text-[#0F294A] leading-[1.14] mb-4 sm:mb-5">
                Mendidik Generasi Berkarakter Mulia dan Berwawasan Global.
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mb-6 sm:mb-7">
                Menaungi jenjang <strong>KOBER (Kelompok Bermain)</strong>,{' '}
                <strong>TK IT (Taman Kanak-Kanak Islam Terpadu)</strong>,
                dan <strong>Sekolah Dasar Islam Terpadu (SDIT) Cahaya Qolbu</strong> dengan
                kurikulum Pendidikan Holistik Berbasis Karakter &amp; Cambridge melalui program{' '}
                <strong>Fullday</strong> dan <strong>Boarding School</strong>.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenSpmb}
                  className="inline-flex items-center justify-center gap-2 px-5 min-h-[48px] text-sm font-semibold text-white bg-gradient-to-r from-[#EA580C] to-[#D94E08] hover:from-[#C2410C] hover:to-[#C2410C] shadow-lg shadow-[#EA580C]/20 rounded-xl transition-all duration-150 active:scale-[0.99] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] focus-visible:ring-offset-2"
                >
                  <span>Daftar SPMB 2027/2028</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="#kurikulum"
                  className="inline-flex items-center justify-center gap-2 px-4 min-h-[46px] text-sm font-semibold text-[#0F294A] bg-white hover:bg-slate-50 border border-slate-200/90 shadow-sm rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>Kurikulum &amp; Jenjang</span>
                  <ArrowDownRight className="w-4 h-4 text-[#1D4ED8]" />
                </a>
              </div>
            </div>

            <div className="mt-6 sm:mt-8 pt-4 sm:pt-5 border-t border-slate-200/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 leading-relaxed">
              <span>
                SPMB Gelombang I dibuka 26 Oktober – 26 Februari 2027 · SPMB Gelombang II dibuka 27 Februari – 02 Juli 2027
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <a
                href="#spmb"
                className="font-semibold text-[#1D4ED8] hover:text-[#EA580C] transition-colors"
              >
                Lihat Jadwal &amp; Syarat
              </a>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-6">
            <div className="h-[250px] sm:h-80 lg:h-full min-h-[250px] lg:min-h-[340px] rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_20px_50px_-15px_rgba(15,41,74,0.18)]">
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#0F294A]">
                <div className="grid grid-cols-12 gap-1.5 w-full h-full bg-white">
                  <div className="col-span-5 h-full overflow-hidden">
                    <CampusImage
                      src="/src/assets/images/luxury_gate_signage_1796305232684.jpg"
                      alt="Papan nama SDIT Cahaya Qolbu Terakreditasi A di gerbang kampus yang bersih dan asri"
                      className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                      fallbackTitle="SDIT Cahaya Qolbu Terakreditasi A"
                    />
                  </div>
                  <div className="col-span-7 h-full overflow-hidden">
                    <CampusImage
                      src="/src/assets/images/luxury_campus_building_clean_1796305257544.jpg"
                      alt="Gedung utama Yayasan Pendidikan Cahaya Qolbu dengan fasad kayu modern dan pepohonan asri"
                      className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                      fallbackTitle="Gedung Kampus Yayasan Pendidikan Cahaya Qolbu"
                    />
                  </div>
                </div>
                <div className="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-xl pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08182E]/90 via-[#08182E]/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white pointer-events-none">
                  <p className="text-[11px] sm:text-xs font-semibold tracking-wide text-[#F97316] mb-1">
                    Fullday &amp; Boarding School
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-white/95 leading-snug">
                    Lingkungan belajar yang aman, asri, dan kondusif untuk tumbuh kembang anak di
                    Tambakdahan, Subang.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Mobile / 4-Column Desktop Architectural Summary Bar */}
        <div className="mt-8 sm:mt-10 rounded-2xl bg-white border border-slate-200/90 shadow-sm grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-slate-100 overflow-hidden">
          {HIGHLIGHTS.map((item, idx) => (
            <div key={item.label} className="p-4 sm:p-5 flex flex-col">
              <span className="font-sans text-base sm:text-2xl font-bold text-[#0F294A] tracking-tight">
                {item.value}
              </span>
              <span
                className={`text-xs sm:text-sm ${
                  idx === 3 ? 'font-bold' : 'font-semibold'
                } text-slate-900 mt-1`}
              >
                {item.label}
              </span>
              <span className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-snug">
                {item.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
