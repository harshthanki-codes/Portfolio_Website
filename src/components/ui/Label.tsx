import React from 'react';

interface LabelProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'default' | 'muted' | 'coral';
  className?: string;
  children: React.ReactNode;
}

export const Label: React.FC<LabelProps> = ({
  tone = 'default',
  className = '',
  children,
  ...props
}) => {
  const toneClasses = {
    default: 'text-current',
    muted: 'text-[var(--text-muted-paper)] [data-tone="ink"]_&:text-[var(--text-muted-ink)]',
    coral: 'text-[#FF5A36]',
  };

  return (
    <span
      className={`type-label font-mono inline-block font-medium ${toneClasses[tone]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
