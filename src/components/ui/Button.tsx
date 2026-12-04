'use client';

import React, { useEffect, useRef } from 'react';
import NextLink from 'next/link';

export type ButtonVariant = 'coral' | 'ink' | 'outline' | 'primary' | 'secondary' | 'ghost';

interface ButtonBaseProps {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg' | string;
  disabled?: boolean;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

type ButtonAsButton = ButtonBaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = ButtonBaseProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export const Button: React.FC<ButtonProps> = ({
  variant = 'coral',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  children,
  href,
  disabled,
  ...props
}) => {
  const elRef = useRef<HTMLElement | null>(null);

  const normalizedVariant =
    variant === 'primary' ? 'coral' :
    variant === 'secondary' ? 'ink' :
    variant === 'ghost' ? 'outline' :
    variant;

  // Magnetic proximity attraction (up to 6px within 80px) on coral buttons for desktop pointers only
  useEffect(() => {
    if (normalizedVariant !== 'coral' || disabled || isLoading) return;
    const node = elRef.current;
    if (!node) return;

    const mqPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mqPointer.matches || mqMotion.matches) return;

    let rafId: number | null = null;
    let active = false;

    const handlePointerMove = (e: PointerEvent) => {
      if (rafId !== null) return;
      const clientX = e.clientX;
      const clientY = e.clientY;

      rafId = requestAnimationFrame(() => {
        rafId = null;
        const rect = node.getBoundingClientRect();
        const clampedX = Math.max(rect.left, Math.min(clientX, rect.right));
        const clampedY = Math.max(rect.top, Math.min(clientY, rect.bottom));
        const edgeDist = Math.hypot(clientX - clampedX, clientY - clampedY);

        if (edgeDist <= 80) {
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = clientX - cx;
          const dy = clientY - cy;
          const dist = Math.hypot(dx, dy) || 1;
          const pull = (1 - edgeDist / 80) * 6;
          const tx = (dx / dist) * Math.min(6, pull);
          const ty = (dy / dist) * Math.min(6, pull);

          node.style.transition = 'transform 90ms ease-out';
          node.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
          active = true;
        } else if (active) {
          node.style.transition = 'transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)';
          node.style.transform = 'translate3d(0, 0, 0)';
          active = false;
        }
      });
    };

    const handleReset = () => {
      if (active) {
        node.style.transition = 'transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)';
        node.style.transform = 'translate3d(0, 0, 0)';
        active = false;
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handleReset);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handleReset);
      if (rafId !== null) cancelAnimationFrame(rafId);
      node.style.transform = '';
      node.style.transition = '';
    };
  }, [normalizedVariant, disabled, isLoading]);

  const variantClasses: Record<'coral' | 'ink' | 'outline', string> = {
    coral:
      'bg-[#FF5A36] text-[#16161D] font-bold border border-[#FF5A36] hover:bg-[#e64e2c] active:bg-[#cc4222]',
    ink:
      'bg-[#16161D] text-[#F7F5F2] font-bold border border-[#16161D] hover:bg-[#252530] active:bg-[#0E0E12]',
    outline:
      'bg-transparent text-current font-bold border border-current hover:bg-current/10 active:bg-current/20',
  };

  const baseClasses =
    'inline-flex items-center justify-center gap-2 min-h-[48px] px-6 text-base tracking-tight transition-colors select-none font-display cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const content = (
    <>
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent animate-spin" />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </>
  );

  if (href) {
    const isExternal = href.startsWith('http') || href.startsWith('mailto:');
    if (isExternal) {
      return (
        <a
          ref={elRef as React.RefObject<HTMLAnchorElement>}
          href={href}
          className={`${baseClasses} ${variantClasses[normalizedVariant]} ${className}`}
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </a>
      );
    }

    return (
      <NextLink
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        className={`${baseClasses} ${variantClasses[normalizedVariant]} ${className}`}
        {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {content}
      </NextLink>
    );
  }

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      disabled={disabled || isLoading}
      className={`${baseClasses} ${variantClasses[normalizedVariant]} ${className}`}
      {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {content}
    </button>
  );
};
