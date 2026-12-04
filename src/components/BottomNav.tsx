import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAppReducedMotion } from '../hooks/useAppReducedMotion';

interface TabItem {
  to: string;
  label: string;
  matchPrefixes: string[];
  icon: React.ReactNode;
}

const TABS: TabItem[] = [
  {
    to: '/home',
    label: 'Home',
    matchPrefixes: ['/home'],
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
      </svg>
    ),
  },
  {
    to: '/speak',
    label: 'Speak',
    matchPrefixes: ['/speak'],
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    to: '/moods',
    label: 'Moods',
    matchPrefixes: ['/moods'],
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M8.5 14.5s1.25 1.75 3.5 1.75 3.5-1.75 3.5-1.75" />
        <line x1="9" y1="9.5" x2="9.01" y2="9.5" />
        <line x1="15" y1="9.5" x2="15.01" y2="9.5" />
      </svg>
    ),
  },
  {
    to: '/routines',
    label: 'Routines',
    matchPrefixes: ['/routines'],
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 7 12 12 15 13.5" />
      </svg>
    ),
  },
  {
    to: '/settings',
    label: 'Settings',
    matchPrefixes: ['/settings'],
    icon: (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="4" y1="7" x2="20" y2="7" />
        <circle cx="9" cy="7" r="2" fill="currentColor" />
        <line x1="4" y1="17" x2="20" y2="17" />
        <circle cx="15" cy="17" r="2" fill="currentColor" />
      </svg>
    ),
  },
];

export const BottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const reduced = useAppReducedMotion();

  return (
    <nav
      aria-label="Primary Navigation"
      className="relative z-30 w-[calc(100%-48px)] max-w-[342px] mx-auto mb-4 mt-1 shrink-0 rounded-full bg-lux-card/85 border-white/[0.08] backdrop-blur-xl border shadow-[0_8px_24px_rgba(0,0,0,0.24)] p-1.5"
    >
      <ul className="flex items-center justify-between gap-1">
        {TABS.map((tab) => {
          const active = tab.matchPrefixes.some((p) => pathname.startsWith(p));
          return (
            <li key={tab.to}>
              <NavLink
                to={tab.to}
                aria-label={tab.label}
                aria-current={active ? 'page' : undefined}
                className={
                  active
                    ? 'relative inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-lux-on-gold font-mono text-lux-label uppercase whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold'
                    : 'inline-flex items-center justify-center w-10 h-10 rounded-full text-lux-secondary hover:text-lux-ivory transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-gold'
                }
              >
                {active && (
                  <motion.span
                    layoutId={reduced ? undefined : 'nav-active-pill'}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-lux-gold -z-10"
                  />
                )}
                {tab.icon}
                {active && <span>{tab.label}</span>}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
