import React from 'react';

export const Skeleton = ({ variant = 'card', count = 1 }) => {
  const renderSkeleton = (index) => {
    if (variant === 'card') {
      return (
        <div key={index} className="glass-card p-6 rounded-2xl animate-pulse space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-navy-700" />
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-slate-200 dark:bg-navy-700 rounded w-1/3" />
              <div className="h-3 bg-slate-200 dark:bg-navy-700 rounded w-1/4" />
            </div>
          </div>
          <div className="h-3 bg-slate-200 dark:bg-navy-700 rounded w-full" />
          <div className="h-3 bg-slate-200 dark:bg-navy-700 rounded w-5/6" />
          <div className="flex items-center justify-between pt-2">
            <div className="h-4 bg-slate-200 dark:bg-navy-700 rounded w-1/5" />
            <div className="h-6 bg-slate-200 dark:bg-navy-700 rounded w-1/4" />
          </div>
        </div>
      );
    }

    if (variant === 'list') {
      return (
        <div key={index} className="flex items-center justify-between p-4 bg-white/40 dark:bg-navy-800/10 border border-slate-100 dark:border-white/5 rounded-xl animate-pulse">
          <div className="flex items-center gap-4 flex-1">
            <div className="h-10 w-10 rounded-lg bg-slate-200 dark:bg-navy-700" />
            <div className="space-y-1.5 flex-1">
              <div className="h-3 bg-slate-200 dark:bg-navy-700 rounded w-1/4" />
              <div className="h-2.5 bg-slate-200 dark:bg-navy-700 rounded w-1/6" />
            </div>
          </div>
          <div className="h-6 w-20 bg-slate-200 dark:bg-navy-700 rounded-lg" />
        </div>
      );
    }

    if (variant === 'details') {
      return (
        <div key={index} className="glass-panel p-8 rounded-3xl animate-pulse space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-white/5 pb-6">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-slate-200 dark:bg-navy-700" />
              <div className="space-y-2">
                <div className="h-6 bg-slate-200 dark:bg-navy-700 rounded w-48" />
                <div className="h-4 bg-slate-200 dark:bg-navy-700 rounded w-32" />
              </div>
            </div>
            <div className="h-10 bg-slate-200 dark:bg-navy-700 rounded w-32" />
          </div>
          <div className="space-y-4">
            <div className="h-3 bg-slate-200 dark:bg-navy-700 rounded w-full" />
            <div className="h-3 bg-slate-200 dark:bg-navy-700 rounded w-5/6" />
            <div className="h-3 bg-slate-200 dark:bg-navy-700 rounded w-4/5" />
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => renderSkeleton(i))}
    </div>
  );
};

export default Skeleton;
