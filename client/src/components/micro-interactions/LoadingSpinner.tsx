import React from 'react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'dots' | 'pulse' | 'wave' | 'orbit' | 'gradient';
  color?: 'blue' | 'purple' | 'green' | 'orange' | 'red';
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  variant = 'default',
  color = 'blue',
  className
}) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'w-4 h-4';
      case 'lg':
        return 'w-8 h-8';
      case 'xl':
        return 'w-12 h-12';
      default:
        return 'w-6 h-6';
    }
  };

  const getColorClasses = () => {
    switch (color) {
      case 'purple':
        return 'border-purple-600';
      case 'green':
        return 'border-green-600';
      case 'orange':
        return 'border-orange-600';
      case 'red':
        return 'border-red-600';
      default:
        return 'border-blue-600';
    }
  };

  if (variant === 'dots') {
    return (
      <div className={cn('flex space-x-1', className)}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={cn(
              'rounded-full bg-blue-600 animate-bounce',
              size === 'sm' ? 'w-1.5 h-1.5' : size === 'lg' ? 'w-3 h-3' : 'w-2 h-2'
            )}
            style={{ animationDelay: `${i * 0.1}s` }}
          />
        ))}
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <div className={cn(
        'rounded-full bg-blue-600 animate-pulse',
        getSizeClasses(),
        className
      )} />
    );
  }

  if (variant === 'wave') {
    return (
      <div className={cn('flex space-x-1', className)}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              'bg-blue-600 animate-wave',
              size === 'sm' ? 'w-1 h-4' : size === 'lg' ? 'w-1.5 h-8' : 'w-1 h-6'
            )}
            style={{ animationDelay: `${i * 0.1}s` }}
          />
        ))}
      </div>
    );
  }

  if (variant === 'orbit') {
    return (
      <div className={cn('relative', getSizeClasses(), className)}>
        <div className={cn(
          'absolute inset-0 rounded-full border-2 border-blue-600/30'
        )} />
        <div className={cn(
          'absolute top-0 left-1/2 w-2 h-2 -ml-1 -mt-1 bg-blue-600 rounded-full animate-spin',
          'origin-center'
        )} style={{ transformOrigin: `0.5rem ${size === 'sm' ? '0.75rem' : size === 'lg' ? '1.5rem' : '1.125rem'}` }} />
      </div>
    );
  }

  if (variant === 'gradient') {
    return (
      <div className={cn(
        'rounded-full border-4 border-transparent bg-gradient-to-r from-blue-500 to-purple-500 animate-spin',
        getSizeClasses(),
        className
      )}>
        <div className="w-full h-full rounded-full bg-white dark:bg-gray-900" />
      </div>
    );
  }

  // Default spinner
  return (
    <div className={cn(
      'border-4 border-transparent border-t-current rounded-full animate-spin',
      getSizeClasses(),
      getColorClasses(),
      className
    )} />
  );
};