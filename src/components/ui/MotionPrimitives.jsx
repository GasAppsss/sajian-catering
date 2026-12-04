import React from 'react';
import { motion } from 'framer-motion';

/**
 * Air Bubble Elastic Motion Physics
 * Buoyant, organic, low-friction spring presets inspired by floating soap/air bubbles.
 */
export const SPRING_BUBBLE = {
  type: 'spring',
  stiffness: 265,
  damping: 19,
  mass: 0.85,
};

export const SPRING_BUBBLE_FLOAT = {
  type: 'spring',
  stiffness: 175,
  damping: 18,
  mass: 1.05,
};

export const SPRING_BUBBLE_POP = {
  type: 'spring',
  stiffness: 310,
  damping: 18,
  mass: 0.72,
};

// Backwards-compatible aliases mapped to the elastic Air Bubble system
export const SPRING_SNAPPY = SPRING_BUBBLE;
export const SPRING_GENTLE = SPRING_BUBBLE_FLOAT;
export const EASE_SILK = [0.25, 1, 0.35, 1];

/**
 * Zero-blank instant-mount page transition.
 * Never uses AnimatePresence mode="wait" so switching tabs never flashes a blank white screen
 * or deadlocks nested transitions.
 */
export function PageTransitionStage({ viewKey, direction = 1, children, className = '' }) {
  return (
    <motion.div
      key={viewKey}
      initial={{
        opacity: 0.01,
        x: direction * 22,
        y: 12,
        scale: 0.968,
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      }}
      transition={{
        x: SPRING_BUBBLE_FLOAT,
        y: SPRING_BUBBLE_FLOAT,
        scale: SPRING_BUBBLE_FLOAT,
        opacity: { duration: 0.24, ease: EASE_SILK },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Zero-blank panel/sub-tab bubble transition (replaces nested AnimatePresence mode="wait").
 */
export function BubbleSwapStage({ swapKey, direction = 1, children, className = '' }) {
  return (
    <motion.div
      key={swapKey}
      initial={{
        opacity: 0.01,
        x: direction * 14,
        y: 10,
        scale: 0.975,
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      }}
      transition={{
        x: SPRING_BUBBLE,
        y: SPRING_BUBBLE,
        scale: SPRING_BUBBLE,
        opacity: { duration: 0.2, ease: EASE_SILK },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Direct-mount StaggerGrid & StaggerItem (no parent variant propagation trap).
 * Guarantees cards are always visible (never stuck at opacity: 0 on fast filter changes).
 */
export function StaggerGrid({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({ children, index = 0, className = '' }) {
  const delay = Math.min(index * 0.045, 0.28);
  return (
    <motion.div
      initial={{ opacity: 0.01, y: 20, scale: 0.93 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        y: { ...SPRING_BUBBLE_FLOAT, delay },
        scale: { ...SPRING_BUBBLE_FLOAT, delay },
        opacity: { duration: 0.26, delay, ease: EASE_SILK },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const AMBIENT_BUBBLES = [
  {
    id: 'b1',
    size: 'w-44 h-44 sm:w-64 sm:h-64',
    pos: '-top-12 -left-10',
    anim: 'bubble-drift-a',
    tint: 'from-white/80 via-emerald-100/30 to-amber-200/20',
  },
  {
    id: 'b2',
    size: 'w-28 h-28 sm:w-40 sm:h-40',
    pos: 'top-[18%] right-[6%]',
    anim: 'bubble-drift-b',
    tint: 'from-white/85 via-amber-100/35 to-emerald-100/20',
  },
  {
    id: 'b3',
    size: 'w-20 h-20 sm:w-28 sm:h-28',
    pos: 'top-[54%] left-[4%]',
    anim: 'bubble-drift-c',
    tint: 'from-white/80 via-amber-200/25 to-white/10',
  },
  {
    id: 'b4',
    size: 'w-32 h-32 sm:w-48 sm:h-48',
    pos: 'bottom-[8%] right-[16%]',
    anim: 'bubble-drift-a',
    tint: 'from-white/75 via-emerald-100/25 to-amber-100/25',
  },
  {
    id: 'b5',
    size: 'w-14 h-14 sm:w-20 sm:h-20',
    pos: 'top-[32%] left-[42%]',
    anim: 'bubble-drift-b',
    tint: 'from-white/90 via-amber-100/30 to-transparent',
  },
  {
    id: 'b6',
    size: 'w-24 h-24 sm:w-32 sm:h-32',
    pos: 'bottom-[14%] left-[28%]',
    anim: 'bubble-drift-c',
    tint: 'from-white/80 via-emerald-50/35 to-amber-100/20',
  },
];

/**
 * Translucent floating pearl-glass air bubbles rendered subtly behind the stage.
 * Pure CSS transform animations (60 FPS GPU-composited, paused under reduced motion).
 */
export function BubbleAmbientField({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none z-0 ${className}`}
    >
      {/* Ultra-soft warm editorial light washes */}
      <div className="absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full bg-emerald-800/[0.045] blur-3xl" />
      <div className="absolute top-1/3 right-[-12%] w-[380px] h-[380px] rounded-full bg-amber-400/[0.075] blur-3xl" />
      <div className="absolute bottom-[-18%] left-1/3 w-[340px] h-[340px] rounded-full bg-emerald-700/[0.04] blur-3xl" />

      {/* Organic Floating Pearl Air Bubbles */}
      {AMBIENT_BUBBLES.map((b) => (
        <div
          key={b.id}
          className={`air-bubble-orb ${b.size} ${b.pos} ${b.anim} bg-gradient-to-br ${b.tint}`}
        />
      ))}
    </div>
  );
}
