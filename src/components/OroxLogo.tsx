import React from 'react';
import { Link } from 'react-router-dom';
import { useOroxStore } from '../store/useOroxStore';

export const OroxLogo: React.FC = () => {
  const onboardingComplete = useOroxStore((s) => s.onboardingComplete);

  const content = (
    <span className="inline-flex items-center gap-1.5 select-none">
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="3"
          width="20"
          height="18"
          rx="5.5"
          fill="#0B0B0D"
          stroke="#C9A96A"
          strokeWidth="1.5"
        />
        <rect x="6.75" y="8.5" width="3.2" height="5" rx="1.6" fill="#F6EFD9" />
        <rect x="14.05" y="8.5" width="3.2" height="5" rx="1.6" fill="#F6EFD9" />
      </svg>
      <span className="font-sans text-[12px] font-semibold tracking-[0.14em] leading-none text-lux-ivory">
        OR<span className="text-lux-gold">o</span>X
      </span>
    </span>
  );

  return (
    <div className="w-full px-6 pt-3.5 pb-1 flex items-center justify-start shrink-0 relative z-30">
      {!onboardingComplete ? (
        <div aria-label="ORoX" className="inline-flex items-center">
          {content}
        </div>
      ) : (
        <Link
          to="/home"
          aria-label="ORoX Home"
          className="inline-flex items-center rounded-full px-1.5 py-0.5 -ml-1.5 opacity-95 hover:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
        >
          {content}
        </Link>
      )}
    </div>
  );
};
