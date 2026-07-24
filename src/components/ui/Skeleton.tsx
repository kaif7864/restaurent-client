import React from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Skeleton = ({ className = '', ...props }: SkeletonProps) => {
  return (
    <div
      className={`animate-pulse bg-surface-input rounded-md ${className}`}
      {...props}
    />
  );
};

export const TableSkeleton = () => (
  <div className="space-y-4">
    <Skeleton className="h-12 w-full" />
    <Skeleton className="h-12 w-full" />
    <Skeleton className="h-12 w-full" />
    <Skeleton className="h-12 w-full" />
  </div>
);

export const CardSkeleton = () => (
  <div className="ui-card ui-card-padding space-y-4">
    <Skeleton className="h-6 w-1/3" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-5/6" />
    <Skeleton className="h-10 w-full mt-4" />
  </div>
);

export const POSItemSkeleton = () => (
  <div className="bg-surface-card rounded-2xl overflow-hidden shadow-sm border border-border-default flex flex-col h-[220px]">
    <Skeleton className="relative h-36 w-full rounded-none" />
    <div className="p-3 flex flex-col flex-1">
      <Skeleton className="h-4 w-3/4 mb-1" />
      <Skeleton className="h-4 w-1/2 mb-2" />
      <div className="mt-auto flex justify-between items-center">
        <Skeleton className="h-5 w-12" />
        <Skeleton className="h-7 w-16 rounded-lg" />
      </div>
    </div>
  </div>
);

export const MenuManagementItemSkeleton = () => (
  <div className="bg-surface-card border border-border-default rounded-xl flex gap-4 p-4">
    <Skeleton className="w-20 h-20 rounded-lg flex-shrink-0" />
    <div className="flex-1 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start">
          <Skeleton className="h-5 w-2/3 mb-1" />
          <Skeleton className="h-4 w-6 rounded-full" />
        </div>
        <Skeleton className="h-3 w-full mb-1 mt-1" />
        <Skeleton className="h-3 w-4/5" />
      </div>
      <div className="flex items-center justify-between mt-3">
        <Skeleton className="h-5 w-16" />
        <div className="flex gap-2">
          <Skeleton className="w-7 h-7 rounded-lg" />
          <Skeleton className="w-7 h-7 rounded-lg" />
          <Skeleton className="w-7 h-7 rounded-lg" />
        </div>
      </div>
    </div>
  </div>
);

export const OrderSkeleton = () => (
  <div className="shrink-0 flex flex-col border-l-[6px] border-l-border-default shadow-sm bg-surface-card rounded-xl mb-4">
    <div className="p-4 flex justify-between items-center bg-surface-elevated rounded-r-xl">
      <div className="flex items-center gap-6">
        <div className="min-w-[130px]">
          <Skeleton className="h-6 w-24 mb-1" />
          <Skeleton className="h-3 w-16 mt-0.5" />
        </div>
        <div className="hidden sm:flex items-center gap-2 bg-surface-bg px-3 py-1.5 rounded-lg border border-border-default">
          <Skeleton className="w-4 h-4" />
          <Skeleton className="h-4 w-12" />
        </div>
        <Skeleton className="hidden sm:block h-6 w-16 rounded-lg" />
      </div>

      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-20 rounded-lg" />
        <Skeleton className="w-8 h-8 rounded-full" />
      </div>
    </div>
  </div>
);

export const FloorPlanSkeleton = () => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
      <div 
        key={i} 
        className="relative flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-border-default bg-surface-card shadow-sm"
      >
        <div className="absolute top-3 right-3 flex items-center gap-1 opacity-70">
          <Skeleton className="w-4 h-4 rounded-full" />
          <Skeleton className="w-4 h-4 rounded-sm" />
        </div>
        
        <div className="w-16 h-16 bg-surface-bg rounded-full flex items-center justify-center mb-3 shadow-inner border border-border-default/50">
          <Skeleton className="w-7 h-7 rounded-full" />
        </div>
        
        <Skeleton className="h-7 w-20 mb-1 rounded-md" />
        <Skeleton className="h-4 w-16 mt-1 rounded-sm" />
      </div>
    ))}
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-8 pb-8 max-w-[1600px] mx-auto p-6">
    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 relative">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-96 mt-2" />
      </div>
      <Skeleton className="h-10 w-32 rounded-xl" />
    </div>
    
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Skeleton className="lg:col-span-2 h-[420px] rounded-2xl" />
      <Skeleton className="col-span-1 h-[420px] rounded-2xl" />
    </div>
  </div>
);
