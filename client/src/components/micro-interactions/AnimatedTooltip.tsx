import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface AnimatedTooltipProps {
  content: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  variant?: 'default' | 'dark' | 'colored' | 'minimal';
  size?: 'sm' | 'md' | 'lg';
  delay?: number;
  children: React.ReactNode;
  className?: string;
}

export const AnimatedTooltip: React.FC<AnimatedTooltipProps> = ({
  content,
  position = 'top',
  variant = 'default',
  size = 'md',
  delay = 500,
  children,
  className
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [shouldShow, setShouldShow] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const tooltipRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => {
      setShouldShow(true);
      setTimeout(() => setIsVisible(true), 10);
    }, delay);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
    setTimeout(() => setShouldShow(false), 200);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const getPositionClasses = () => {
    switch (position) {
      case 'bottom':
        return 'top-full left-1/2 transform -translate-x-1/2 mt-2';
      case 'left':
        return 'right-full top-1/2 transform -translate-y-1/2 mr-2';
      case 'right':
        return 'left-full top-1/2 transform -translate-y-1/2 ml-2';
      default:
        return 'bottom-full left-1/2 transform -translate-x-1/2 mb-2';
    }
  };

  const getArrowClasses = () => {
    switch (position) {
      case 'bottom':
        return 'bottom-full left-1/2 transform -translate-x-1/2 border-l-transparent border-r-transparent border-b-gray-900 border-l-4 border-r-4 border-b-4';
      case 'left':
        return 'left-full top-1/2 transform -translate-y-1/2 border-t-transparent border-b-transparent border-l-gray-900 border-t-4 border-b-4 border-l-4';
      case 'right':
        return 'right-full top-1/2 transform -translate-y-1/2 border-t-transparent border-b-transparent border-r-gray-900 border-t-4 border-b-4 border-r-4';
      default:
        return 'top-full left-1/2 transform -translate-x-1/2 border-l-transparent border-r-transparent border-t-gray-900 border-l-4 border-r-4 border-t-4';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'dark':
        return 'bg-gray-900 text-white border-gray-900';
      case 'colored':
        return 'bg-blue-600 text-white border-blue-600';
      case 'minimal':
        return 'bg-white text-gray-900 border-gray-200 shadow-lg';
      default:
        return 'bg-gray-800 text-white border-gray-800';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-2 py-1 text-xs';
      case 'lg':
        return 'px-4 py-3 text-base';
      default:
        return 'px-3 py-2 text-sm';
    }
  };

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="inline-block"
      >
        {children}
      </div>
      
      {shouldShow && (
        <div
          ref={tooltipRef}
          className={cn(
            'absolute z-50 rounded-lg border transition-all duration-200 ease-out',
            getPositionClasses(),
            getVariantClasses(),
            getSizeClasses(),
            isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
            className
          )}
          style={{
            pointerEvents: 'none',
          }}
        >
          {content}
          
          {/* Arrow */}
          <div
            className={cn(
              'absolute w-0 h-0',
              getArrowClasses(),
              variant === 'dark' && position === 'bottom' && 'border-b-gray-900',
              variant === 'dark' && position === 'top' && 'border-t-gray-900',
              variant === 'dark' && position === 'left' && 'border-l-gray-900',
              variant === 'dark' && position === 'right' && 'border-r-gray-900',
              variant === 'colored' && position === 'bottom' && 'border-b-blue-600',
              variant === 'colored' && position === 'top' && 'border-t-blue-600',
              variant === 'colored' && position === 'left' && 'border-l-blue-600',
              variant === 'colored' && position === 'right' && 'border-r-blue-600',
              variant === 'minimal' && position === 'bottom' && 'border-b-gray-200',
              variant === 'minimal' && position === 'top' && 'border-t-gray-200',
              variant === 'minimal' && position === 'left' && 'border-l-gray-200',
              variant === 'minimal' && position === 'right' && 'border-r-gray-200'
            )}
          />
        </div>
      )}
    </div>
  );
};