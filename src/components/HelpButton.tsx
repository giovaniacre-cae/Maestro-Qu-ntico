import React from 'react';

interface HelpButtonProps {
  topicId?: string;
  filter?: string;
  search?: string;
  title?: string;
  className?: string;
}

export const HelpButton: React.FC<HelpButtonProps> = ({
  topicId,
  filter = 'all',
  search = '',
  title = 'Abrir Ajuda sobre este tópico',
  className = 'ml-1.5',
}) => {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        window.dispatchEvent(
          new CustomEvent('OPEN_MAESTRO_HELP', {
            detail: { topicId, filter, search },
          })
        );
      }}
      title={title}
      aria-label={title}
      className={`inline-flex items-center justify-center w-5 h-5 text-[11px] font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-full transition-colors cursor-pointer shrink-0 align-middle shadow-xs ${className}`}
    >
      ?
    </button>
  );
};

