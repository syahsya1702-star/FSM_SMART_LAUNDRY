import React, { useState } from 'react';
import { WashingMachine, Wind } from 'lucide-react';

// Reusable Image component with graceful SVG fallback so zero broken images ever appear
export function SafeLaundryImage({ src, alt, type = 'washer', className = '' }) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#4B0082] to-indigo-900 text-white p-4 ${className}`}
      >
        {type === 'dryer' ? (
          <Wind className="w-10 h-10 text-amber-400 mb-1" />
        ) : (
          <WashingMachine className="w-10 h-10 text-amber-400 mb-1" />
        )}
        <span className="text-xs font-semibold tracking-wider uppercase text-amber-200">
          FSM Smart {type === 'dryer' ? 'Dryer' : 'Washer'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
