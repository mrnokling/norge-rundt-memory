
import React from 'react';
import { NewsOption } from '../types';

interface OptionButtonProps {
  option: NewsOption;
  onSelect: (option: NewsOption) => void;
  disabled: boolean;
  isRevealed: boolean;
  isSelected: boolean;
}

const OptionButton: React.FC<OptionButtonProps> = ({ 
  option, 
  onSelect, 
  disabled, 
  isRevealed,
  isSelected
}) => {
  let bgColor = 'bg-white hover:border-slate-400';
  let textColor = 'text-slate-800';
  let borderStyle = 'border-slate-200';

  if (isRevealed) {
    if (isSelected && option.isCorrect) {
      // Kun den valgte knappen blir grønn hvis den er korrekt
      bgColor = 'bg-emerald-500 border-emerald-600';
      textColor = 'text-white';
      borderStyle = 'border-emerald-600';
    } else if (isSelected && !option.isCorrect) {
      // Den valgte knappen blir rød hvis den er feil
      bgColor = 'bg-rose-500 border-rose-600';
      textColor = 'text-white';
      borderStyle = 'border-rose-600';
    } else if (!isSelected && option.isCorrect) {
      // Vis fasit (valgfritt, men her gjør vi den litt tydeligere uten å være full "grønn")
      bgColor = 'bg-emerald-50 border-emerald-200';
      textColor = 'text-emerald-700';
      borderStyle = 'border-emerald-200';
    } else {
      // Andre knapper tones ned
      bgColor = 'bg-slate-50 border-slate-100 opacity-40';
      textColor = 'text-slate-400';
    }
  }

  return (
    <button
      onClick={() => onSelect(option)}
      disabled={disabled}
      className={`
        w-full p-6 mb-3 text-left rounded-2xl border-2 transition-all duration-300
        active:scale-[0.98] focus:outline-none shadow-sm
        ${bgColor} ${textColor} ${borderStyle}
        flex items-center justify-between group
      `}
    >
      <span className="text-lg font-bold leading-snug">{option.text}</span>
      {isRevealed && isSelected && option.isCorrect && (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 ml-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      )}
      {isRevealed && isSelected && !option.isCorrect && (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 ml-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
    </button>
  );
};

export default OptionButton;
