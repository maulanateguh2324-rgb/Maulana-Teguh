import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface CampusImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function CampusImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'Kampus Cendekia Nusantara',
}: CampusImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F294A] via-[#163B6B] to-[#1D4ED8] text-white p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 text-[#F97316] mb-3 opacity-90" />
        <span className="text-sm font-medium tracking-tight text-white/90">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
