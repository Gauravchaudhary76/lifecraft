import React from 'react';
import type { ActiveBackgroundConfig, AnimationIntensity } from '../../types/lifecraft';

interface BackgroundStageProps {
  config: ActiveBackgroundConfig;
  isDarkTheme: boolean;
  animationIntensity: AnimationIntensity;
}

export const BackgroundStage: React.FC<BackgroundStageProps> = ({
  config,
  isDarkTheme,
  animationIntensity,
}) => {
  const animateClass = animationIntensity === 'reduced' ? '' : 'animate-aurora-slow';

  const renderLayer = () => {
    if (config.kind === 'preset' || config.kind === 'upload') {
      return (
        <div
          className="absolute inset-0 bg-cover bg-center scale-105 transition-all duration-500"
          style={{
            backgroundImage: `url("${config.value}")`,
            filter: `blur(${config.blur}px) brightness(${config.brightness}%)`,
          }}
        />
      );
    }

    if (config.kind === 'gradient' || config.kind === 'solid') {
      return (
        <div
          className="absolute inset-0 transition-all duration-500"
          style={{
            background: config.value,
            filter: `blur(${config.blur}px) brightness(${config.brightness}%)`,
          }}
        />
      );
    }

    // Animated procedural mesh backgrounds
    const palette =
      config.value === 'cosmic-drift'
        ? {
            base: isDarkTheme ? '#030712' : '#0f172a',
            orb1: 'rgba(139, 92, 246, 0.55)',
            orb2: 'rgba(6, 182, 212, 0.45)',
            orb3: 'rgba(59, 130, 246, 0.4)',
          }
        : config.value === 'ocean-pulse'
          ? {
              base: isDarkTheme ? '#041f2b' : '#0c4a6e',
              orb1: 'rgba(20, 184, 166, 0.55)',
              orb2: 'rgba(56, 189, 248, 0.5)',
              orb3: 'rgba(99, 102, 241, 0.35)',
            }
          : {
              base: isDarkTheme ? '#070b1a' : '#dbeafe',
              orb1: isDarkTheme ? 'rgba(99, 102, 241, 0.52)' : 'rgba(99, 102, 241, 0.38)',
              orb2: isDarkTheme ? 'rgba(6, 182, 212, 0.42)' : 'rgba(14, 165, 233, 0.34)',
              orb3: isDarkTheme ? 'rgba(236, 72, 153, 0.35)' : 'rgba(244, 114, 182, 0.28)',
            };

    return (
      <div
        className="absolute inset-0 overflow-hidden transition-all duration-500"
        style={{
          backgroundColor: palette.base,
          filter: `blur(${Math.max(2, config.blur)}px) brightness(${config.brightness}%)`,
        }}
      >
        <div
          className={`absolute -top-1/4 -left-1/4 w-[75vw] h-[75vw] rounded-full blur-3xl ${animateClass}`}
          style={{ background: `radial-gradient(circle, ${palette.orb1}, transparent 68%)` }}
        />
        <div
          className={`absolute -bottom-1/3 -right-1/4 w-[70vw] h-[70vw] rounded-full blur-3xl ${animateClass}`}
          style={{
            background: `radial-gradient(circle, ${palette.orb2}, transparent 68%)`,
            animationDelay: '-6s',
          }}
        />
        <div
          className={`absolute top-1/4 left-1/3 w-[55vw] h-[55vw] rounded-full blur-3xl ${animateClass}`}
          style={{
            background: `radial-gradient(circle, ${palette.orb3}, transparent 70%)`,
            animationDelay: '-12s',
          }}
        />
      </div>
    );
  };

  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none">
      {renderLayer()}
      {/* User-controlled overlay tint */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          backgroundColor: config.overlayColor || '#050816',
          opacity: Math.max(0, Math.min(0.85, config.overlayOpacity / 100)),
        }}
      />
      {/* Adaptive contrast scrim so UI cards and headings remain crisp */}
      <div
        className="absolute inset-0"
        style={{
          background: isDarkTheme
            ? 'radial-gradient(circle at 50% 0%, rgba(15,23,42,0.22), rgba(2,6,23,0.52))'
            : 'radial-gradient(circle at 50% 0%, rgba(248,250,252,0.52), rgba(226,232,240,0.68))',
        }}
      />
    </div>
  );
};
