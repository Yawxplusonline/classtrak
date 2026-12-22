import React from 'react';

interface ClassTrakLogoProps {
  size?: number;
  accent?: string;
}

export function ClassTrakLogo({ size = 38, accent = '#FFC72C' }: ClassTrakLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="ClassTraK Logo"
    >
      {/* Shield Base */}
      <path
        d="M32 4L8 14V30C8 45.5 18.2 58.6 32 62C45.8 58.6 56 45.5 56 30V14L32 4Z"
        fill="rgba(255,255,255,0.14)"
        stroke={accent}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Graduation Cap */}
      <path d="M32 15L18 22L32 29L46 22L32 15Z" fill={accent} />
      <path
        d="M23 26V33C23 36 27 38.5 32 38.5C37 38.5 41 36 41 33V26"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Rising Progress Bars (Track CA & Success) */}
      <rect x="21" y="45" width="5" height="7" rx="1.5" fill="#FFFFFF" />
      <rect x="29.5" y="41" width="5" height="11" rx="1.5" fill={accent} />
      <rect x="38" y="37" width="5" height="15" rx="1.5" fill="#FFFFFF" />
    </svg>
  );
}
