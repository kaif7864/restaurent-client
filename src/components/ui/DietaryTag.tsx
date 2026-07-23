import React from 'react';

interface DietaryTagProps {
  type?: 'veg' | 'non-veg' | 'egg' | 'vegan' | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const DietaryTag: React.FC<DietaryTagProps> = ({ type, size = 'sm', className = '' }) => {
  if (!type) return null;

  let sizeClasses = 'w-3 h-3 p-[1px]';
  if (size === 'md') sizeClasses = 'w-4 h-4 p-[2px]';
  if (size === 'lg') sizeClasses = 'w-5 h-5 p-[2px]';
  
  let borderColor = 'border-gray-400';
  let bgColor = 'bg-gray-400';
  let innerText = '';
  
  switch (type) {
    case 'veg':
      borderColor = 'border-green-600';
      bgColor = 'bg-green-600';
      break;
    case 'vegan':
      borderColor = 'border-green-600';
      bgColor = 'bg-green-600';
      innerText = 'V';
      break;
    case 'non-veg':
      borderColor = 'border-red-600';
      bgColor = 'bg-red-600';
      break;
    case 'egg':
      borderColor = 'border-yellow-500';
      bgColor = 'bg-yellow-500';
      break;
  }
  
  return (
    <div 
      className={`inline-flex items-center justify-center border bg-white shadow-sm rounded-sm ${borderColor} ${sizeClasses} ${className}`}
      title={String(type).charAt(0).toUpperCase() + String(type).slice(1)}
    >
      <div className={`w-full h-full rounded-full ${bgColor} flex items-center justify-center text-[5px] font-bold text-white leading-none`}>
        {innerText}
      </div>
    </div>
  );
};
