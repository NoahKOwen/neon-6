import React, { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface AnimatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: boolean;
  variant?: 'default' | 'floating' | 'underline' | 'glow' | 'material';
  icon?: React.ReactNode;
  className?: string;
}

export const AnimatedInput: React.FC<AnimatedInputProps> = ({
  label,
  error,
  success = false,
  variant = 'default',
  icon,
  className,
  value,
  onChange,
  onFocus,
  onBlur,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHasValue(Boolean(value));
  }, [value]);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHasValue(Boolean(e.target.value));
    onChange?.(e);
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'floating':
        return 'pt-6 pb-2 px-3 border-2 rounded-lg transition-all duration-300 focus:border-blue-500';
      case 'underline':
        return 'border-0 border-b-2 border-gray-300 rounded-none bg-transparent px-0 py-2 focus:border-blue-500 transition-all duration-300';
      case 'glow':
        return 'border-2 rounded-lg transition-all duration-300 focus:shadow-lg focus:shadow-blue-500/25 focus:border-blue-500';
      case 'material':
        return 'border-2 border-gray-300 rounded-lg transition-all duration-300 focus:border-blue-500 bg-gray-50 focus:bg-white';
      default:
        return 'transition-all duration-300';
    }
  };

  if (variant === 'floating') {
    return (
      <div className={cn('relative', className)}>
        <Input
          ref={inputRef}
          className={cn(
            getVariantClasses(),
            error && 'border-red-500 focus:border-red-500',
            success && 'border-green-500 focus:border-green-500'
          )}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
        {label && (
          <Label
            className={cn(
              'absolute left-3 transition-all duration-300 pointer-events-none',
              'text-gray-500',
              (isFocused || hasValue) 
                ? 'top-1 text-xs text-blue-600' 
                : 'top-4 text-base'
            )}
          >
            {label}
          </Label>
        )}
        {icon && (
          <div className="absolute right-3 top-4 text-gray-400">
            {icon}
          </div>
        )}
        {error && (
          <p className="mt-1 text-sm text-red-600 animate-slide-down">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (variant === 'underline') {
    return (
      <div className={cn('relative', className)}>
        {label && (
          <Label className="block text-sm font-medium text-gray-700 mb-2">
            {label}
          </Label>
        )}
        <div className="relative">
          <Input
            ref={inputRef}
            className={cn(
              getVariantClasses(),
              error && 'border-red-500 focus:border-red-500',
              success && 'border-green-500 focus:border-green-500'
            )}
            value={value}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            {...props}
          />
          {icon && (
            <div className="absolute right-0 top-2 text-gray-400">
              {icon}
            </div>
          )}
          <div className={cn(
            'absolute bottom-0 left-0 h-0.5 bg-blue-500 transition-all duration-300',
            isFocused ? 'w-full' : 'w-0'
          )} />
        </div>
        {error && (
          <p className="mt-1 text-sm text-red-600 animate-slide-down">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <Label className="block text-sm font-medium text-gray-700">
          {label}
        </Label>
      )}
      <div className="relative">
        <Input
          ref={inputRef}
          className={cn(
            getVariantClasses(),
            error && 'border-red-500 focus:border-red-500',
            success && 'border-green-500 focus:border-green-500',
            icon && 'pr-10'
          )}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
        {icon && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm text-red-600 animate-slide-down">
          {error}
        </p>
      )}
      {success && (
        <p className="text-sm text-green-600 animate-slide-down">
          Input validated successfully
        </p>
      )}
    </div>
  );
};