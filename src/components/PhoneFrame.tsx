import React from 'react';

export const PhoneFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen w-full bg-[#040405] md:py-6 md:flex md:items-center md:justify-center">
      <div
        className="relative w-full h-[100dvh] md:min-h-[844px] md:h-[844px] md:w-[390px] md:max-w-[390px] bg-lux-bg text-lux-ivory md:rounded-[44px] md:border md:border-white/[0.1] md:shadow-[0_32px_90px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col"
        style={{
          paddingTop: 'env(safe-area-inset-top)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {children}
      </div>
    </div>
  );
};
