import React from 'react';
import { UseFormRegisterReturn } from 'react-hook-form';

interface Option {
  value: string;
  label: string;
}

interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'options'> {
  label: string;
  error?: string;
  required?: boolean;
  register?: UseFormRegisterReturn;
  options: Option[];
}

const Select: React.FC<SelectProps> = ({
  label,
  error,
  required,
  register,
  options,
  className = '',
  ...props
}) => {
  return (
    <div className="w-full">
      <label
        htmlFor={props.id}
        className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
      >
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <select
          {...register}
          {...props}
          className={`
            mt-1 block w-full rounded-lg border px-3 py-2 pr-8
            bg-white dark:bg-gray-800
            text-gray-900 dark:text-gray-100
            border-gray-300 dark:border-gray-600
            shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500
            transition-colors duration-150
            ${error ? 'border-red-400 dark:border-red-500' : ''}
            ${className}
            appearance-none
          `}
        >
          <option value="">Select {label.toLowerCase()}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {/* Chevron Icon */}
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400 dark:text-gray-300">
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </div>
      {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};

export default Select;