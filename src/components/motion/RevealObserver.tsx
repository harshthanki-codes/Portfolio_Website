'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const CORAL_FAVICON =
  'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="%2316161D"/><circle cx="16" cy="16" r="10" fill="%23FF5A36"/></svg>';

export const RevealObserver: React.FC = () => {
  const pathname = usePathname();

  // Clip-path wipe reveal once per heading across route navigations
  useEffect(() => {
    const headings = Array.from(document.querySelectorAll('.reveal-heading'));
    if (headings.length === 0) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || typeof IntersectionObserver === 'undefined') {
      headings.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    headings.forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

  // Swap favicon to a coral dot while the tab is hidden
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"]'));
    if (links.length === 0) return;

    const originals = links.map((link) => link.getAttribute('href') || '');

    const handleVisibility = () => {
      links.forEach((link, idx) => {
        if (document.hidden) {
          link.setAttribute('href', CORAL_FAVICON);
        } else {
          link.setAttribute('href', originals[idx]);
        }
      });
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      links.forEach((link, idx) => link.setAttribute('href', originals[idx]));
    };
  }, []);

  return null;
};
