import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
  showText?: boolean;
}

export default function Logo({ size = 40, className = '', showText = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Geometric H logo — two overlapping angular shapes in blue and white */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="HAZVAR Projects Logo"
      >
        {/* Background pill */}
        <rect width="48" height="48" rx="12" fill="url(#logoBg)" />

        {/* Left vertical bar of H */}
        <rect x="8" y="10" width="8" height="28" rx="2" fill="white" />

        {/* Right vertical bar of H */}
        <rect x="32" y="10" width="8" height="28" rx="2" fill="#1E90FF" />

        {/* Horizontal crossbar — angular/geometric style */}
        <path
          d="M16 20 L32 20 L34 24 L32 28 L16 28 L14 24 Z"
          fill="url(#crossbarGrad)"
        />

        {/* Glow effect */}
        <rect x="32" y="10" width="8" height="28" rx="2" fill="#2EA8FF" opacity="0.3" />

        <defs>
          <linearGradient id="logoBg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#071428" />
            <stop offset="100%" stopColor="#0A1A4A" />
          </linearGradient>
          <linearGradient id="crossbarGrad" x1="16" y1="24" x2="34" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="white" />
            <stop offset="100%" stopColor="#1E90FF" />
          </linearGradient>
        </defs>
      </svg>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className="font-display font-bold text-white text-lg tracking-wide">HAZVAR</span>
          <span className="text-blue-electric text-xs font-medium tracking-widest uppercase">Projects</span>
        </div>
      )}
    </div>
  );
}
