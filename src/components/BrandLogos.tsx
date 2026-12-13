interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
}

export function YayasanLogo({ className = 'w-12 h-10', variant = 'light' }: LogoProps) {
  return (
    <img
      src="/assets/aistudio/logo_yayasan__1__cd5b511a.png"
      alt="Logo Yayasan Pendidikan Cahaya Qolbu"
      referrerPolicy="no-referrer"
      className={`object-contain select-none ${
        variant === 'dark' ? 'drop-shadow-[0_1px_2px_rgba(255,255,255,0.28)]' : ''
      } ${className}`}
    />
  );
}

export function PhbkLogo({ className = 'w-20 h-11', variant = 'light' }: LogoProps) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-lg ${
        variant === 'dark' ? 'bg-white px-1.5 py-0.5' : 'bg-white border border-slate-200 px-1.5 py-0.5'
      } ${className}`}
    >
      <img
        src="/assets/aistudio/ihf__1__3bb35dd3.png"
        alt="Logo IHF Indonesia Heritage Foundation (PHBK)"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center scale-[1.25] select-none"
      />
    </span>
  );
}

export function CambridgeLogo({ className = 'w-36 h-11', variant = 'light' }: LogoProps) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-lg ${
        variant === 'dark' ? 'bg-white px-2.5 py-1.5' : 'bg-white border border-slate-200 px-2.5 py-1.5'
      } ${className}`}
    >
      <img
        src="/assets/aistudio/cambridge-assesment-english-01_0e82d6e2.png"
        alt="Logo Cambridge Assessment English"
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain select-none"
      />
    </span>
  );
}
