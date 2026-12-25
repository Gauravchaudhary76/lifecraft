import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface CircularProgressProps {
  value: number; // 0..100
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  centerText?: string;
  centerTextClassName?: string;
  accentFrom?: string;
  accentTo?: string;
  showPercent?: boolean;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  value,
  size = 160,
  strokeWidth = 12,
  label,
  sublabel,
  centerText,
  centerTextClassName = 'text-5xl sm:text-6xl font-extrabold tracking-tight tabular-nums',
  accentFrom = '#6366f1',
  accentTo = '#06b6d4',
  showPercent = true,
}) => {
  const gradId = useId();
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 drop-shadow-[0_0_16px_rgba(99,102,241,0.35)]">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={accentFrom} />
            <stop offset="100%" stopColor={accentTo} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-400/20"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        {centerText ? (
          <span className={centerTextClassName} style={{ color: 'var(--text-primary)' }}>
            {centerText}
          </span>
        ) : (
          showPercent && (
            <span className="text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {clamped}%
            </span>
          )
        )}
        {label && (
          <span className="text-xs font-semibold uppercase tracking-wider mt-1" style={{ color: 'var(--text-secondary)' }}>
            {label}
          </span>
        )}
        {sublabel && (
          <span className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
};
