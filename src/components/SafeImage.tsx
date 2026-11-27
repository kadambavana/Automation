import {useState} from 'react';
import {Cpu} from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({src, alt, className = '', fallbackLabel}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#161920] via-[#111318] to-[#0B0C0E] text-[#8E94A0] border border-white/10 ${className}`}
      >
        <Cpu className="w-8 h-8 text-[#E5A93C]/70 mb-2" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide text-[#A1A6B0] px-4 text-center">
          {fallbackLabel || alt}
        </span>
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
