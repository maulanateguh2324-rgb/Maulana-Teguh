import { Facebook, Instagram, Mail, Youtube } from 'lucide-react';
import { FOUNDATION_PROFILE } from '../data/schoolData';
import { CambridgeLogo, PhbkLogo, YayasanLogo } from './BrandLogos';

const SOCIAL_CHANNELS = [
  {
    platform: 'Facebook',
    handle: 'Sdit Cahaya Qolbu',
    href: 'https://www.facebook.com/share/1EU8PB3qw8/?mibextid=wwXIfr',
    external: true,
    icon: 'facebook' as const,
  },
  {
    platform: 'YouTube',
    handle: 'Yayasan Cahaya Qolbu',
    href: 'https://www.youtube.com/@yayasancahayaqolbu',
    external: true,
    icon: 'youtube' as const,
  },
  {
    platform: 'Instagram',
    handle: 'cahayaqolbu_official',
    href: 'https://www.instagram.com/cahayaqolbu_official/',
    external: true,
    icon: 'instagram' as const,
  },
  {
    platform: 'TikTok',
    handle: 'sditcahayaqolbu_',
    href: 'https://www.tiktok.com/@sditcahayaqolbu_',
    external: true,
    icon: 'tiktok' as const,
  },
  {
    platform: 'Email',
    handle: 'sditcahayaqolbu@gmail.com',
    href: 'mailto:sditcahayaqolbu@gmail.com',
    external: false,
    icon: 'email' as const,
  },
];

function SocialIcon({ type }: { type: 'facebook' | 'youtube' | 'instagram' | 'tiktok' | 'email' }) {
  if (type === 'facebook') return <Facebook className="w-4 h-4 text-[#F97316] shrink-0" aria-hidden="true" />;
  if (type === 'youtube') return <Youtube className="w-4 h-4 text-[#F97316] shrink-0" aria-hidden="true" />;
  if (type === 'instagram') return <Instagram className="w-4 h-4 text-[#F97316] shrink-0" aria-hidden="true" />;
  if (type === 'email') return <Mail className="w-4 h-4 text-[#F97316] shrink-0" aria-hidden="true" />;
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-[#F97316] shrink-0" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52V6.8a4.83 4.83 0 0 1-1-.11Z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="bg-[#08182E] text-slate-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-28 md:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-white/15">
          <div className="sm:col-span-2 lg:col-span-4">
            <div className="flex items-center gap-3">
              <YayasanLogo className="w-13 h-10 shrink-0" variant="dark" />
              <p className="font-[Arial,sans-serif] text-lg font-semibold text-white">
                {FOUNDATION_PROFILE.name}
              </p>
            </div>
            <p className="text-sm text-slate-300 mt-3 max-w-md leading-relaxed">
              KOBER (Kelompok Bermain), TK IT (Taman Kanak-Kanak Islam Terpadu), dan SDIT Cahaya
              Qolbu · Kurikulum Pendidikan Holistik Berbasis Karakter &amp; Cambridge · Fullday
              &amp; Boarding School.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-2">
                <PhbkLogo className="w-11 h-6 shrink-0" variant="dark" />
                <span>PHBK Karakter</span>
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-2">
                <CambridgeLogo className="w-24 h-6 shrink-0" variant="dark" />
                <span>Cambridge Curriculum</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-xs font-semibold text-[#F97316] mb-3">Navigasi</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#profil" className="hover:text-white transition-colors">
                  Profil Yayasan
                </a>
              </li>
              <li>
                <a href="#struktur" className="hover:text-white transition-colors">
                  Struktur Pengurus
                </a>
              </li>
              <li>
                <a href="#kurikulum" className="hover:text-white transition-colors">
                  Kurikulum &amp; Jenjang
                </a>
              </li>
              <li>
                <a href="#spmb" className="hover:text-white transition-colors">
                  Portal SPMB
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-xs font-semibold text-[#F97316] mb-3">Alamat Lembaga</h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {FOUNDATION_PROFILE.address}
            </p>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <h4 className="text-xs font-semibold text-[#F97316] mb-3">Media Sosial &amp; Email</h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {SOCIAL_CHANNELS.map((item) => (
                <li key={item.platform}>
                  <a
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="group inline-flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors"
                  >
                    <SocialIcon type={item.icon} />
                    <span>
                      <span className="text-slate-400">{item.platform}:</span>{' '}
                      <span className="font-medium text-white group-hover:text-[#F97316] transition-colors break-all">
                        {item.handle}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p>&copy; 2026 {FOUNDATION_PROFILE.name}. Seluruh hak cipta dilindungi.</p>
          <p>Fullday &amp; Boarding School · Subang</p>
        </div>
      </div>
    </footer>
  );
}
