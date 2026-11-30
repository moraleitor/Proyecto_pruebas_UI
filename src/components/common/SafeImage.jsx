import { useState } from 'react';
import { Compass } from 'lucide-react';

export default function SafeImage({
  src,
  alt,
  className = '',
  fallbackIcon: FallbackIcon = Compass,
  fallbackTitle,
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle || 'Imagen de viaje'}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-indigo-100 via-violet-50 to-slate-100 text-indigo-400 ${className}`}
      >
        <FallbackIcon className="h-10 w-10" aria-hidden="true" />
        {fallbackTitle && (
          <span className="mt-2 px-3 text-center text-xs font-medium text-indigo-600/80">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
