import React from 'react';
import { motion } from 'framer-motion';
import type { AnimationIntensity } from '../../types/lifecraft';

interface AnimatedAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animationIntensity?: AnimationIntensity;
  alt?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AnimatedAvatarProps['size']>, string> = {
  sm: 'w-8 h-8',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
  xl: 'w-18 h-18',
};

export const AnimatedAvatar: React.FC<AnimatedAvatarProps> = ({
  size = 'md',
  animationIntensity = 'full',
  alt = 'LifeCraft Avatar',
  className = '',
}) => {
  const animate = animationIntensity !== 'reduced';

  return (
    <motion.div
      animate={animate ? { y: [0, -2.5, 0] } : undefined}
      transition={animate ? { duration: 3.6, repeat: Infinity, ease: 'easeInOut' } : undefined}
      whileHover={animate ? { scale: 1.07, rotate: 2 } : undefined}
      className={`relative shrink-0 rounded-2xl p-[2px] ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Rotating glowing aura ring */}
      <motion.span
        aria-hidden="true"
        animate={animate ? { rotate: 360 } : undefined}
        transition={animate ? { duration: 10, repeat: Infinity, ease: 'linear' } : undefined}
        className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-indigo-500 via-cyan-400 to-violet-500 opacity-90"
      />
      <span
        aria-hidden="true"
        className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-indigo-500/35 to-cyan-400/35 blur-md opacity-75 pointer-events-none"
      />
      <div className="relative z-10 w-full h-full rounded-[14px] overflow-hidden bg-slate-950">
        <img
          src="./avatar-brand.png"
          alt={alt}
          className="w-full h-full object-cover select-none"
          draggable={false}
        />
      </div>
    </motion.div>
  );
};
