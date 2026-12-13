import { useState, useEffect } from 'react';
import { Building2, BookOpen, ClipboardCheck, Newspaper, PhoneCall } from 'lucide-react';

interface MobileBottomNavProps {
  onOpenSpmb: () => void;
}

type NavId = 'profil' | 'kurikulum' | 'spmb' | 'berita' | 'layanan';

export function MobileBottomNav({ onOpenSpmb }: MobileBottomNavProps) {
  const [activeId, setActiveId] = useState<NavId>('profil');

  useEffect(() => {
    const sections: NavId[] = ['profil', 'kurikulum', 'spmb', 'berita', 'layanan'];
    const handleScroll = () => {
      const scrollY = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= scrollY) {
          setActiveId(sections[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateTo = (id: NavId) => {
    setActiveId(id);
    if (id === 'spmb') {
      onOpenSpmb();
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const items: { id: NavId; label: string; Icon: typeof Building2 }[] = [
    { id: 'profil', label: 'Profil', Icon: Building2 },
    { id: 'kurikulum', label: 'Jenjang', Icon: BookOpen },
    { id: 'spmb', label: 'SPMB', Icon: ClipboardCheck },
    { id: 'berita', label: 'Berita', Icon: Newspaper },
    { id: 'layanan', label: 'Kontak', Icon: PhoneCall },
  ];

  return (
    <div
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pointer-events-none"
      style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}
    >
      <nav
        aria-label="Navigasi cepat seluler"
        className="pointer-events-auto max-w-md mx-auto rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-[0_12px_32px_-8px_rgba(8,24,46,0.22)] px-1.5"
      >
        <div className="grid grid-cols-5 h-[60px] items-center gap-1">
          {items.map(({ id, label, Icon }) => {
            const isActive = activeId === id;
            const isSpmb = id === 'spmb';
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigateTo(id)}
                className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-all duration-150 active:scale-[0.96] cursor-pointer ${
                  isSpmb
                    ? 'bg-[#EA580C] text-white shadow-md shadow-[#EA580C]/25'
                    : isActive
                      ? 'text-[#0F294A] bg-slate-100/80'
                      : 'text-slate-500 hover:text-[#0F294A]'
                }`}
              >
                <Icon
                  className={`w-[19px] h-[19px] ${
                    isActive || isSpmb ? 'stroke-[2.2]' : 'stroke-[1.75]'
                  }`}
                />
                <span className="text-[10px] font-semibold tracking-tight leading-none">
                  {label}
                </span>
                {isActive && !isSpmb && (
                  <span
                    aria-hidden="true"
                    className="w-4 h-[2px] rounded-full bg-[#EA580C] absolute bottom-1"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
