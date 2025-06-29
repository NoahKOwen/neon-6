import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface ProgressIndicatorProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'linear' | 'circular' | 'stepped' | 'gradient';
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red';
  showPercentage?: boolean;
  animated?: boolean;
  className?: string;
  label?: string;
  steps?: string[];
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  value,
  max = 100,
  size = 'md',
  variant = 'linear',
  color = 'blue',
  showPercentage = false,
  animated = true,
  className,
  label,
  steps
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const percentage = Math.min((value / max) * 100, 100);

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => {
        setDisplayValue(percentage);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setDisplayValue(percentage);
    }
  }, [percentage, animated]);

  const getColorClasses = () => {
    switch (color) {
      case 'green':
        return 'bg-green-500';
      case 'purple':
        return 'bg-purple-500';
      case 'orange':
        return 'bg-orange-500';
      case 'red':
        return 'bg-red-500';
      default:
        return 'bg-blue-500';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'h-2';
      case 'lg':
        return 'h-4';
      default:
        return 'h-3';
    }
  };

  if (variant === 'circular') {
    const circumference = 2 * Math.PI * 45;
    const strokeDashoffset = circumference - (displayValue / 100) * circumference;

    return (
      <div className={cn('relative inline-flex items-center justify-center', className)}>
        <svg className="transform -rotate-90" width="100" height="100">
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-gray-200"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={cn(
              'transition-all duration-1000 ease-out',
              color === 'green' ? 'text-green-500' :
              color === 'purple' ? 'text-purple-500' :
              color === 'orange' ? 'text-orange-500' :
              color === 'red' ? 'text-red-500' :
              'text-blue-500'
            )}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-semibold">
            {showPercentage ? `${Math.round(displayValue)}%` : Math.round(value)}
          </span>
        </div>
        {label && (
          <p className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-sm text-gray-600">
            {label}
          </p>
        )}
      </div>
    );
  }

  if (variant === 'stepped' && steps) {
    const currentStep = Math.floor((value / max) * steps.length);

    return (
      <div className={cn('space-y-3', className)}>
        {label && (
          <p className="text-sm font-medium text-gray-700">{label}</p>
        )}
        <div className="flex items-center space-x-4">
          {steps.map((step, index) => (
            <div key={index} className="flex items-center">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300',
                index <= currentStep
                  ? `${getColorClasses()} text-white`
                  : 'bg-gray-200 text-gray-600'
              )}>
                {index + 1}
              </div>
              <div className="ml-2 text-sm font-medium text-gray-700">
                {step}
              </div>
              {index < steps.length - 1 && (
                <div className={cn(
                  'w-12 h-1 mx-4 transition-all duration-300',
                  index < currentStep ? getColorClasses() : 'bg-gray-200'
                )} />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'gradient') {
    return (
      <div className={cn('space-y-2', className)}>
        {label && (
          <div className="flex justify-between items-center">
            <p className="text-sm font-medium text-gray-700">{label}</p>
            {showPercentage && (
              <span className="text-sm text-gray-600">{Math.round(displayValue)}%</span>
            )}
          </div>
        )}
        <div className={cn(
          'w-full bg-gray-200 rounded-full overflow-hidden',
          getSizeClasses()
        )}>
          <div
            className={cn(
              'h-full bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 rounded-full transition-all duration-1000 ease-out'
            )}
            style={{ width: `${displayValue}%` }}
          />
        </div>
      </div>
    );
  }

  // Linear progress (default)
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium text-gray-700">{label}</p>
          {showPercentage && (
            <span className="text-sm text-gray-600">{Math.round(displayValue)}%</span>
          )}
        </div>
      )}
      <div className={cn(
        'w-full bg-gray-200 rounded-full overflow-hidden',
        getSizeClasses()
      )}>
        <div
          className={cn(
            'h-full rounded-full transition-all duration-1000 ease-out',
            getColorClasses()
          )}
          style={{ width: `${displayValue}%` }}
        />
      </div>
    </div>
  );
};