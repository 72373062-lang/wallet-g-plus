import React, { useState } from 'react';

interface AccordionSectionProps {
  title: string;
  children: React.ReactNode;
  initialOpen?: boolean;
}

export function AccordionSection({ title, children, initialOpen = false }: AccordionSectionProps) {
  const [isOpen, setIsOpen] = useState(initialOpen);

  return (
    <div className="bg-[#131315]/80 border border-white/5 rounded-xl overflow-hidden transition-all duration-300">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left font-display font-semibold text-[#e5e1e4] hover:bg-white/5 transition-colors focus:outline-none"
      >
        <span className="text-base text-white">{title}</span>
        <span className="material-symbols-outlined transition-transform duration-300 transform" style={{ transform: isOpen ? 'rotate(180deg)' : 'none' }}>
          expand_more
        </span>
      </button>

      {isOpen && (
        <div className="p-4 pt-0 border-t border-white/5 bg-[#131315]/50 text-sm leading-relaxed text-[#ccc3d3]">
          {children}
        </div>
      )}
    </div>
  );
}
