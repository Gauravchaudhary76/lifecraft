import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface CelebrationBurstProps {
  triggerKey: number;
  color?: string;
}

const PARTICLES = [
  { angle: 0, dist: 38 },
  { angle: 45, dist: 44 },
  { angle: 90, dist: 36 },
  { angle: 135, dist: 42 },
  { angle: 180, dist: 38 },
  { angle: 225, dist: 44 },
  { angle: 270, dist: 36 },
  { angle: 315, dist: 42 },
];

export const CelebrationBurst: React.FC<CelebrationBurstProps> = ({
  triggerKey,
  color = '#10b981',
}) => {
  if (triggerKey === 0) return null;

  return (
    <AnimatePresence>
      <div key={triggerKey} className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible z-30">
        <motion.div
          initial={{ scale: 0.4, opacity: 0.85 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="absolute w-10 h-10 rounded-full border-2"
          style={{ borderColor: color }}
        />
        {PARTICLES.map((p, idx) => {
          const rad = (p.angle * Math.PI) / 180;
          const x = Math.cos(rad) * p.dist;
          const y = Math.sin(rad) * p.dist;
          return (
            <motion.span
              key={idx}
              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
              animate={{ x, y, scale: 0, opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="absolute w-2 h-2 rounded-full"
              style={{ backgroundColor: idx % 2 === 0 ? color : '#38bdf8' }}
            />
          );
        })}
      </div>
    </AnimatePresence>
  );
};
