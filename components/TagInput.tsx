'use client';

import React, { useState, KeyboardEvent } from 'react';
import { X, Plus } from 'lucide-react';

interface TagInputProps {
  value?: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  id?: string;
  className?: string;
  disabled?: boolean;
}

export default function TagInput({
  value = [],
  onChange,
  placeholder = 'Type and press Enter or comma...',
  maxTags = 25,
  id,
  className = '',
  disabled = false,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState('');

  const addTag = (text: string) => {
    const trimmed = text.trim().replace(/^,+|,+$/g, '');
    if (!trimmed) return;
    if (value.length >= maxTags) return;
    if (!value.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...value, trimmed]);
    }
    setInputValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      removeTag(value.length - 1);
    }
  };

  const removeTag = (indexToRemove: number) => {
    if (disabled) return;
    onChange(value.filter((_, i) => i !== indexToRemove));
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={inputValue}
          disabled={disabled || value.length >= maxTags}
          onChange={(e) => {
            const val = e.target.value;
            if (val.includes(',')) {
              const parts = val.split(',');
              parts.forEach((p, idx) => {
                if (idx < parts.length - 1) {
                  addTag(p);
                } else {
                  setInputValue(p);
                }
              });
            } else {
              setInputValue(val);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={value.length >= maxTags ? `Max ${maxTags} tags reached` : placeholder}
          className="input-field flex-1 text-sm"
        />
        <button
          type="button"
          onClick={() => addTag(inputValue)}
          disabled={disabled || !inputValue.trim() || value.length >= maxTags}
          className="btn-secondary px-3 sm:px-4 py-2 text-xs sm:text-sm flex items-center gap-1 shrink-0 disabled:opacity-40 disabled:pointer-events-none"
          title="Add tag"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {value.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="domain-chip inline-flex items-center gap-1.5 py-1 px-2.5 text-xs font-medium"
            >
              <span>{tag}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removeTag(idx)}
                  className="hover:text-red-400 transition-colors focus:outline-none p-0.5 rounded-full"
                  aria-label={`Remove ${tag}`}
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
