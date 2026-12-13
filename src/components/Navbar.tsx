import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { YayasanLogo } from './BrandLogos';

interface NavbarProps {
  onOpenSpmb: () => void;
}

const NAV_LINKS = [
  { label: 'Profil', href: '#profil' },
  { label: 'Struktur', href: '#struktur' },
  { label: 'Kurikulum', href: '#kurikulum' },
  { label: 'Berita', href: '#berita' },
  { label: 'Kontak', href: '#layanan' },
];

export function Navbar({ onOpenSpmb }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="md:sticky md:top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_16px_-6px_rgba(15,41,74,0.08)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 md:h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-line brand lockup with Yayasan crest */}
        <a
          href="#beranda"
          className="inline-flex items-center gap-2.5 font-sans text-[20px] sm:text-[30px] font-bold tracking-tight text-[#0F294A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-sm"
        >
          <YayasanLogo className="w-9 h-8 sm:w-12 sm:h-10 shrink-0" variant="light" />
          <span>Cahaya Qolbu</span>
        </a>

        {/* Zone 2: 5 concise single-line nav links (Desktop) */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#0F294A] transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-[#EA580C] hover:after:w-full after:transition-all after:duration-150"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile drawer trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSpmb}
            className="px-3.5 sm:px-4 min-h-[40px] md:min-h-[38px] text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#EA580C] to-[#D94E08] hover:from-[#C2410C] hover:to-[#C2410C] shadow-sm shadow-[#EA580C]/20 rounded-xl md:rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] focus-visible:ring-offset-2"
          >
            Daftar SPMB
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-[#0F294A] rounded-xl bg-slate-100/80 hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#0F294A] text-white border-t border-white/10 px-4 py-4 shadow-xl">
          <nav aria-label="Navigasi seluler" className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="min-h-[46px] flex items-center justify-between px-4 text-sm font-semibold text-white/95 hover:text-white bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl transition-colors"
              >
                <span>{link.label}</span>
                <span className="text-[#F97316] text-xs" aria-hidden="true">→</span>
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
