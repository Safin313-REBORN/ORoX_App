import React from 'react';
import { Link } from 'react-router-dom';
import { useOroxStore } from '../store/useOroxStore';

export const OroxLogo: React.FC = () => {
  const onboardingComplete = useOroxStore((s) => s.onboardingComplete);
  const accountName = useOroxStore((s) => s.accountName);
  const deviceName = useOroxStore((s) => s.deviceName);
  const topBarMode = useOroxStore((s) => s.topBarMode);

  const identityEl = (
    <span className="inline-flex items-center gap-1.5 min-w-0 font-mono text-[11px] leading-none tracking-[0.03em] select-none">
      <span className="text-lux-ivory font-medium truncate">{accountName}</span>
      <span className="text-lux-gold/80 shrink-0" aria-hidden="true">
        |
      </span>
      <span className="text-lux-secondary truncate">{deviceName}</span>
    </span>
  );

  const brandEl = (
    <span className="inline-flex items-center gap-1.5 shrink-0 select-none">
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

  const logoWrapper = !onboardingComplete ? (
    <div aria-label="ORoX" className="inline-flex items-center shrink-0">
      {brandEl}
    </div>
  ) : (
    <Link
      to="/home"
      aria-label="ORoX Home"
      className="inline-flex items-center shrink-0 rounded-full px-1.5 py-0.5 -mr-1.5 opacity-95 hover:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold"
    >
      {brandEl}
    </Link>
  );

  if (topBarMode === 'right') {
    return (
      <div className="w-full px-6 pt-3.5 pb-1 flex items-center justify-end gap-3 shrink-0 relative z-30">
        <div className="inline-flex items-center gap-2.5 min-w-0 max-w-full">
          {identityEl}
          {logoWrapper}
        </div>
      </div>
    );
  }

  if (topBarMode === 'split') {
    return (
      <div className="w-full px-6 pt-3.5 pb-1 flex items-center justify-between gap-6 shrink-0 relative z-30">
        <div className="min-w-0 max-w-[62%] flex items-center">{identityEl}</div>
        {logoWrapper}
      </div>
    );
  }

  return (
    <div className="w-full px-6 pt-3.5 pb-1 flex items-center justify-between md:justify-end gap-4 md:gap-3 shrink-0 relative z-30">
      <div className="min-w-0 max-w-[62%] md:max-w-[250px] flex items-center">{identityEl}</div>
      {logoWrapper}
    </div>
  );
};
