import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.78,
};

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 260,
  damping: 26,
  mass: 0.9,
};

export const EASE_SILK = [0.22, 1, 0.36, 1];

export function PageTransitionStage({ viewKey, direction = 1, children, className = '' }) {
  return (
    <AnimatePresence mode="wait" initial={false} custom={direction}>
      <motion.div
        key={viewKey}
        custom={direction}
        initial={{ opacity: 0, x: direction * 26, scale: 0.992 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: direction * -22, scale: 0.992 }}
        transition={{ duration: 0.34, ease: EASE_SILK }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function StaggerGrid({ children, className = '' }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.055,
            delayChildren: 0.04,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18, scale: 0.975 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.42, ease: EASE_SILK },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
