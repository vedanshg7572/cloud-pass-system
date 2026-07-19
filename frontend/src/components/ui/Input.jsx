import React from 'react';

export const Input = ({
  label,
  name,
  type = 'text',
  error,
  value,
  onChange,
  placeholder = '',
  disabled = false,
  className = '',
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={name} className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 transition-all duration-150 ${
          error
            ? 'border-rose-500 focus:ring-rose-500'
            : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-500/20'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        {...props}
      />
      {error && (
        <span className="text-xs font-medium text-rose-500 animate-fade-in">
          {error}
        </span>
      )}
    </div>
  );
};

export default Input;
