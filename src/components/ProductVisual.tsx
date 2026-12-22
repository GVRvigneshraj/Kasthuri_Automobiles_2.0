import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductVisualProps {
  src: string;
  alt: string;
  crop?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  fallbackTitle: string;
  className?: string;
}

const CROP_POSITION_CLASS: Record<NonNullable<ProductVisualProps['crop']>, string> = {
  'top-left': 'translate-x-0 translate-y-0',
  'top-right': '-translate-x-1/2 translate-y-0',
  'bottom-left': 'translate-x-0 -translate-y-1/2',
  'bottom-right': '-translate-x-1/2 -translate-y-1/2',
};

export function ProductVisual({
  src,
  alt,
  crop,
  fallbackTitle,
  className = '',
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#131A26] dark:via-[#0C1017] dark:to-[#080B10] px-4 text-center ${className}`}
      >
        <Package className="mb-2 h-7 w-7 text-slate-400 dark:text-slate-500" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  if (crop) {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-slate-900 ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`absolute left-0 top-0 h-[200%] w-[200%] max-w-none object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${CROP_POSITION_CLASS[crop]}`}
        />
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-slate-900 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      />
    </div>
  );
}
