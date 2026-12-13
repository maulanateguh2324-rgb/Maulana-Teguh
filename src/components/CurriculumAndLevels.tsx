import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CURRICULUM_PILLARS,
  EDUCATION_LEVELS,
  EducationLevelId,
} from '../data/schoolData';
import { CampusImage } from './CampusImage';
import { CambridgeLogo, PhbkLogo, YayasanLogo } from './BrandLogos';

interface CurriculumAndLevelsProps {
  onSelectLevelForSpmb: (level: EducationLevelId) => void;
}

export function CurriculumAndLevels({ onSelectLevelForSpmb }: CurriculumAndLevelsProps) {
  const [selectedLevelId, setSelectedLevelId] = useState<EducationLevelId>('sdit');

  const activeLevel =
    EDUCATION_LEVELS.find((lvl) => lvl.id === selectedLevelId) ?? EDUCATION_LEVELS[2];

  return (
    <section
      id="kurikulum"
      className="py-12 sm:py-14 lg:py-20 bg-gradient-to-b from-[#08182E] via-[#091D37] to-[#08182E] text-white border-b border-[#163B6B]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-7 sm:mb-8">
          <p className="text-xs font-semibold tracking-wider text-[#F97316] mb-2">
            03. Kurikulum &amp; Program Sekolah
          </p>
          <h2 className="font-[Arial,sans-serif] text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Pendidikan Holistik Berbasis Karakter &amp; Cambridge
          </h2>
          <p className="text-slate-300 mt-2.5 text-sm sm:text-base leading-relaxed">
            Pembelajaran memadukan pembentukan adab Islami, kurikulum Cambridge, serta pilihan
            layanan Fullday School dan Boarding School.
          </p>
        </div>

        {/* Penempatan Resmi Logo Yayasan, PHBK & Cambridge */}
        <div className="mb-7 sm:mb-8 bg-[#0F294A]/90 border border-white/15 rounded-2xl shadow-lg shadow-black/20 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/12">
          <div className="p-4 sm:p-5 flex items-center gap-3.5">
            <YayasanLogo className="w-14 h-11 shrink-0" variant="dark" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                Yayasan Cahaya Qolbu
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                Lembaga Penyelenggara KOBER, TK IT &amp; SDIT
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex items-center gap-3.5">
            <PhbkLogo className="w-20 h-11 shrink-0" variant="dark" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                Kurikulum PHBK
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                Pendidikan Holistik Berbasis Karakter
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-row md:flex-col lg:flex-row items-center md:items-start lg:items-center gap-3.5">
            <CambridgeLogo className="w-32 xl:w-36 h-11 shrink-0" variant="dark" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                Kurikulum Cambridge
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                English · Mathematics · Science
              </p>
            </div>
          </div>
        </div>

        {/* Mobile horizontal snap carousel -> 2x2 / 4-col grid on tablet/desktop */}
        <div className="pb-10 sm:pb-12 border-b border-white/15">
          <p className="sm:hidden text-[11px] font-medium text-slate-400 mb-3">
            Geser ke samping untuk melihat 4 pilar kurikulum
          </p>
          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            {CURRICULUM_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="w-[82vw] max-w-[300px] sm:w-auto sm:max-w-none shrink-0 snap-start p-5 rounded-2xl bg-gradient-to-b from-[#123158] to-[#0D2340] border border-white/15 shadow-lg shadow-black/15 flex flex-col"
              >
                <span className="font-mono text-xs font-semibold text-[#F97316] tabular-nums mb-1.5">
                  {pillar.number}.
                </span>
                <h3 className="text-base font-semibold text-white mb-1">{pillar.title}</h3>
                <p className="text-xs text-slate-300 mb-2.5">{pillar.subtitle}</p>
                <p className="text-sm text-slate-200 leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div id="jenjang" className="pt-10 sm:pt-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5 mb-6 sm:mb-7">
            <div>
              <p className="text-xs font-semibold text-[#F97316] mb-1">
                Jenjang Pendidikan Cahaya Qolbu
              </p>
              <h3 className="font-[Arial,sans-serif] text-2xl sm:text-3xl font-semibold text-white">
                KOBER, TK IT &amp; SDIT
              </h3>
            </div>

            <div
              role="tablist"
              aria-label="Pilih jenjang pendidikan"
              className="grid grid-cols-3 sm:inline-flex gap-1.5 p-1.5 bg-[#0F294A] border border-white/15 rounded-xl w-full sm:w-auto shadow-md shadow-black/20"
            >
              {EDUCATION_LEVELS.map((level) => {
                const isActive = level.id === activeLevel.id;
                return (
                  <button
                    key={level.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedLevelId(level.id)}
                    className={`px-2.5 sm:px-4 min-h-[44px] text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center ${
                      isActive
                        ? 'bg-gradient-to-r from-[#EA580C] to-[#D94E08] text-white shadow-sm'
                        : 'text-slate-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {level.id === 'tk' ? 'TK IT' : level.id === 'sdit' ? 'SDIT' : 'KOBER'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white text-slate-900 rounded-2xl overflow-hidden border border-white/15 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] lg:min-h-[390px] bg-[#0F294A] overflow-hidden group">
              <CampusImage
                src={activeLevel.image}
                alt={activeLevel.imageAlt}
                className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                fallbackTitle={activeLevel.name}
              />
              <div className="absolute inset-0 ring-1 ring-inset ring-black/10 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08182E]/90 via-[#08182E]/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-0 inset-x-0 p-4 sm:p-6 text-white pointer-events-none">
                <p className="text-[11px] sm:text-xs font-semibold tracking-wide text-[#F97316] mb-1">
                  {activeLevel.ageRange} · {activeLevel.programType}
                </p>
                <p className="font-[Arial,sans-serif] text-lg sm:text-xl font-semibold leading-snug">
                  {activeLevel.name}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs text-slate-500 mb-2">{activeLevel.schedule}</p>
                <h4 className="font-[Arial,sans-serif] text-xl sm:text-2xl font-semibold text-[#0F294A] mb-3">
                  {activeLevel.tagline}
                </h4>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-5">
                  {activeLevel.description}
                </p>

                <div className="py-4 border-t border-b border-slate-200/80 mb-5">
                  <h5 className="text-xs font-semibold text-[#0F294A] mb-2.5">
                    Fokus Pembelajaran &amp; Pembiasaan
                  </h5>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-700">
                    {activeLevel.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#EA580C] font-bold">·</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 text-sm">
                  <div>
                    <span className="block text-xs text-slate-500 mb-0.5">SPP Bulanan</span>
                    <span className="font-semibold text-[#0F294A] tabular-nums text-xs sm:text-sm leading-snug block">
                      {activeLevel.tuitionMonthly}
                    </span>
                  </div>
                  <div className="pt-2.5 sm:pt-0 border-t sm:border-t-0 sm:border-l border-slate-200/80 sm:pl-5">
                    <span className="block text-xs text-slate-500 mb-0.5">Biaya Pangkal</span>
                    <span className="font-semibold text-[#0F294A] tabular-nums text-xs sm:text-sm leading-snug block">
                      {activeLevel.enrollmentFee}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onSelectLevelForSpmb(activeLevel.id)}
                    className="inline-flex items-center justify-center gap-2 px-5 min-h-[48px] text-sm font-semibold text-white bg-gradient-to-r from-[#EA580C] to-[#D94E08] hover:from-[#C2410C] hover:to-[#C2410C] shadow-md shadow-[#EA580C]/20 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer w-full sm:w-auto"
                  >
                    <span>Daftar {activeLevel.shortLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
