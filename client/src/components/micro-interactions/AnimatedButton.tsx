import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AnimatedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'gradient' | 'pulse' | 'bounce' | 'scale' | 'shine';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  success?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  variant = 'default',
  size = 'md',
  loading = false,
  success = false,
  children,
  className,
  onClick,
  disabled,
  ...props
}) => {
  const [isClicked, setIsClicked] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) return;
    
    setIsClicked(true);
    setTimeout(() => setIsClicked(false), 300);
    
    if (onClick) {
      onClick(e);
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'gradient':
        return 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105';
      case 'pulse':
        return 'bg-blue-600 hover:bg-blue-700 text-white animate-pulse hover:animate-none transition-all duration-300';
      case 'bounce':
        return 'bg-green-600 hover:bg-green-700 text-white hover:animate-bounce transition-all duration-300';
      case 'scale':
        return 'bg-purple-600 hover:bg-purple-700 text-white transform hover:scale-110 transition-all duration-200';
      case 'shine':
        return 'bg-gradient-to-r from-blue-600 via-blue-700 to-blue-600 bg-size-200 bg-pos-0 hover:bg-pos-100 text-white transition-all duration-500 shadow-lg hover:shadow-xl';
      default:
        return 'bg-blue-600 hover:bg-blue-700 text-white transform hover:scale-105 transition-all duration-200';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-1.5 text-sm';
      case 'lg':
        return 'px-8 py-4 text-lg';
      default:
        return 'px-6 py-3';
    }
  };

  return (
    <Button
      className={cn(
        getVariantClasses(),
        getSizeClasses(),
        isClicked && 'scale-95',
        loading && 'opacity-70 cursor-not-allowed',
        success && 'bg-green-600 hover:bg-green-700',
        'relative overflow-hidden',
        className
      )}
      onClick={handleClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
      {success && (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
      <span className={cn(
        'transition-opacity duration-200',
        (loading || success) && 'opacity-0'
      )}>
        {children}
      </span>
    </Button>
  );
};