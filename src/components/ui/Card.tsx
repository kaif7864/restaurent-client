import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  noPadding?: boolean;
}

export const Card = ({ className = '', noPadding = false, children, ...props }: CardProps) => {
  return (
    <div className={`ui-card ${noPadding ? '' : 'ui-card-padding'} ${className}`} {...props}>
      {children}
    </div>
  );
};
