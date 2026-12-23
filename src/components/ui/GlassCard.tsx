import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { AnimationIntensity } from '../../types/lifecraft';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  strong?: boolean;
  animationIntensity?: AnimationIntensity;
  onClick?: () => void;
  delay?: number;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  interactive = false,
  strong = false,
  animationIntensity = 'full',
  onClick,
  delay = 0,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const enable3D = interactive && animationIntensity === 'full';
  const enableMotion = animationIntensity !== 'reduced';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enable3D || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 9;
    const rx = (0.5 - py) * 9;
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    if (!enable3D) return;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <motion.div
      ref={cardRef}
      initial={enableMotion ? { opacity: 0, y: 12, scale: 0.985 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: enableMotion ? 0.35 : 0, delay: enableMotion ? delay : 0, ease: 'easeOut' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transform: enable3D
          ? `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.active ? 8 : 0}px)`
          : undefined,
        transition: tilt.active
          ? 'transform 120ms ease-out, box-shadow 200ms ease'
          : 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 250ms ease',
      }}
      className={`relative rounded-3xl ${strong ? 'glass-surface-strong' : 'glass-surface'} ${
        interactive ? 'cursor-pointer hover:border-white/35' : ''
      } ${className}`}
    >
      {enable3D && tilt.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl opacity-55 transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22), transparent 55%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
};
