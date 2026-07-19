import React from 'react';

export const Skeleton = ({ className = '', ...props }) => {
  return (
    <div
      className={`animate-pulse rounded bg-slate-200 dark:bg-slate-800 ${className}`}
      {...props}
    />
  );
};

export const CardSkeleton = () => {
  return (
    <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/50 shadow-sm flex flex-col gap-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex gap-4 items-center justify-between">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-10 w-24 rounded-xl" />
      </div>
      <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900/30">
        <div className="p-4 bg-slate-50 dark:bg-slate-900/80 flex gap-4">
          {Array.from({ length: cols }).map((_, idx) => (
            <Skeleton key={idx} className="h-5 flex-1" />
          ))}
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
          {Array.from({ length: rows }).map((_, rIdx) => (
            <div key={rIdx} className="p-4 flex gap-4">
              {Array.from({ length: cols }).map((_, cIdx) => (
                <Skeleton key={cIdx} className="h-4 flex-1" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Skeleton;
