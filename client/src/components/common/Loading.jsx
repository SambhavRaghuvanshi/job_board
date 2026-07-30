import React from 'react';
import { motion } from 'framer-motion';

export const Loading = ({ fullPage = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4 p-8">
      <div className="relative h-16 w-16">
        {/* Outer glowing ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
          className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-navy-800 border-t-brand-600 dark:border-t-brand-400"
        />
        {/* Inner reverse spinner */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }}
          className="absolute inset-2 rounded-full border-4 border-slate-200 dark:border-navy-800 border-b-indigo-500"
        />
      </div>
      <p className="font-display font-semibold text-xs tracking-widest text-slate-500 dark:text-slate-400 uppercase animate-pulse">
        Loading CareerHub...
      </p>
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50/70 dark:bg-navy-900/70 backdrop-blur-md">
        {content}
      </div>
    );
  }

  return content;
};

export default Loading;
