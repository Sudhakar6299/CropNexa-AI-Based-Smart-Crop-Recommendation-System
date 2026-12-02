import React, { useState } from 'react';
import { ChevronDown, ChevronUp, GraduationCap } from 'lucide-react';

interface TechnicalDetailsProps {
  title?: string;
  children: React.ReactNode;
}

export const TechnicalDetails: React.FC<TechnicalDetailsProps> = ({
  title = 'Technical Details (For Evaluators & Faculty)',
  children,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="agri-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full px-5 py-3.5 flex items-center justify-between text-left bg-[#FAFDF9] hover:bg-[#F1F6EE] transition-colors"
      >
        <span className="flex items-center gap-2 text-xs font-semibold text-[#164B35]">
          <GraduationCap className="w-4 h-4 text-[#237A4B]" />
          {title}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#68766B]">
          {open ? 'Hide' : 'Show'}
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>
      {open && (
        <div className="p-5 border-t border-[#E4EAE2] bg-white space-y-4">
          {children}
        </div>
      )}
    </div>
  );
};
