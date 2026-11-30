import React from 'react';

interface LogoMarkProps {
  compact?: boolean;
  light?: boolean;
}

export const LogoMark: React.FC<LogoMarkProps> = ({ compact = false, light = false }) => {
  return (
    <div className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 select-none">
      <svg
        width={compact ? 32 : 36}
        height={compact ? 32 : 36}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="37"
          height="37"
          rx="8"
          fill={light ? '#143D2B' : '#0D281D'}
          stroke="#B68D40"
          strokeWidth="1.5"
        />
        <path
          d="M20 9C14.5 13 12 18.5 12 23.5C12 27.6 15.6 31 20 31C24.4 31 28 27.6 28 23.5C28 18.5 25.5 13 20 9Z"
          stroke="#F8F9F7"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M20 12.5V29.5"
          stroke="#B68D40"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M20 19.5L24.5 16.5M20 24L15.5 21"
          stroke="#B68D40"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display-serif text-xl sm:text-2xl font-bold tracking-wider whitespace-nowrap shrink-0 ${
          light ? 'text-white' : 'text-[#0D281D]'
        }`}
      >
        ISLAM
      </span>
    </div>
  );
};
