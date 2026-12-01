import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { EASE_SILK, SPRING_BUBBLE_POP } from './MotionPrimitives.jsx';

export function Modal({ isOpen, onClose, children, maxWidth = 'max-w-lg', className = '' }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      initial={{ opacity: 0.01 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, ease: EASE_SILK }}
      className={`fixed inset-0 z-50 bg-black/55 backdrop-blur-md flex items-center justify-center p-4 ${className}`}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0.01, scale: 0.88, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={SPRING_BUBBLE_POP}
        className={`w-full ${maxWidth}`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
