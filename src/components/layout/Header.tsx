'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { EMAIL, SITE } from '@/lib/site';
import { Button } from '@/components/ui/Button';

export const Header: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const pathname = usePathname();

  useEffect(() => {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') {
        setTheme(saved);
        document.documentElement.dataset.theme = saved;
      } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const resolved = prefersDark ? 'dark' : 'light';
        setTheme(resolved);
        document.documentElement.dataset.theme = resolved;
      }
    } catch {
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      const resolved = prefersDark ? 'dark' : 'light';
      setTheme(resolved);
      document.documentElement.dataset.theme = resolved;
    }

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSchemeChange = (e: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem('theme')) return;
      } catch {
        // Ignore storage error and follow system preference
      }
      const next = e.matches ? 'dark' : 'light';
      setTheme(next);
      document.documentElement.dataset.theme = next;
    };
    mq.addEventListener('change', onSchemeChange);
    return () => mq.removeEventListener('change', onSchemeChange);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Ignore storage access restriction
    }
  };

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  // Scroll progress indicator
  useEffect(() => {
    const handleScroll = () => {
      const progressBar = document.getElementById('scroll-progress');
      if (!progressBar) return;
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const currentProgress = totalScroll > 0 ? window.scrollY / totalScroll : 0;
      progressBar.style.transform = `scaleX(${Math.min(Math.max(currentProgress, 0), 1)})`;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    if (window.scrollY > 0) {
      handleScroll();
    }
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  const navItems = [
    { label: 'Work', href: '/#work' },
    { label: 'About', href: '/#about' },
    { label: 'Contact', href: '/#contact' },
  ];

  const openPalette = () => {
    window.dispatchEvent(new CustomEvent('open-command-palette'));
  };

  return (
    <>
      <header
        data-tone={theme === 'dark' ? 'ink' : 'paper'}
        className="sticky top-0 z-40 w-full bg-[var(--surface-paper)] text-[var(--text-paper)] border-b border-[var(--border-paper)] transition-colors"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 h-20 flex items-center justify-between gap-2">
          {/* Wordmark (Left) */}
          <NextLink
            href="/"
            className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-[var(--text-paper)] hover:opacity-80 transition-opacity shrink-0"
          >
            <span>{SITE.name}</span>
          </NextLink>

          {/* Desktop Nav (Center/Right) */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-7" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <NextLink
                key={item.href}
                href={item.href}
                className="font-body text-base font-medium text-[var(--text-paper)] hover:text-[var(--text-muted-paper)] transition-colors"
              >
                {item.label}
              </NextLink>
            ))}

            <button
              type="button"
              onClick={openPalette}
              title="Search commands (Cmd/Ctrl+K)"
              className="inline-flex items-center gap-2 px-3 py-2 min-h-[40px] border border-[var(--border-strong)]/40 bg-[var(--surface-sand)] text-[var(--text-paper)] font-mono text-xs font-medium hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <span>Search</span>
              <kbd aria-hidden="true" className="font-mono text-[11px] opacity-80">⌘K</kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-pressed={theme === 'dark'}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] border border-[var(--border-strong)]/40 bg-transparent text-[var(--text-paper)] font-mono text-xs uppercase tracking-wider hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                  <span>Light</span>
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                  <span>Dark</span>
                </>
              )}
            </button>

            <Button
              variant="coral"
              href={`mailto:${EMAIL}`}
              className="font-display text-sm font-bold min-h-[48px]"
            >
              Email me
            </Button>
          </nav>

          {/* Mobile Controls (< 768px) */}
          <div className="flex md:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={openPalette}
              aria-label="Open command search"
              className="inline-flex items-center justify-center px-2.5 min-h-[40px] border border-[var(--border-strong)]/40 bg-[var(--surface-sand)] text-[var(--text-paper)] font-mono text-xs font-medium cursor-pointer"
            >
              <span aria-hidden="true">⌘K</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-pressed={theme === 'dark'}
              className="inline-flex items-center justify-center w-10 min-h-[40px] border border-[var(--border-strong)]/40 text-[var(--text-paper)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex items-center justify-center px-2.5 min-h-[40px] text-[var(--text-paper)] font-mono text-xs uppercase tracking-wider cursor-pointer"
            >
              <span className="font-bold">{menuOpen ? 'CLOSE' : 'MENU'}</span>
            </button>
          </div>
        </div>

        {/* Subtle coral scroll-progress line under header */}
        <div
          id="scroll-progress"
          className="h-[2px] bg-[#FF5A36] w-full origin-left scale-x-0"
          aria-hidden="true"
        />
      </header>

      {/* Full-Screen Mobile Ink Menu with 56px Links */}
      {menuOpen && (
        <div
          data-tone="ink"
          className="fixed inset-0 z-50 bg-[#16161D] text-[#F7F5F2] flex flex-col justify-between p-6 sm:p-10 md:hidden"
        >
          <div className="flex items-center justify-between border-b border-[#2D2D38] pb-6">
            <span className="font-display font-extrabold text-xl text-[#F7F5F2]">
              {SITE.name}
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="text-[#B9B9C4] font-mono text-xs uppercase tracking-wider p-2"
              aria-label="Close menu"
            >
              [ CLOSE ]
            </button>
          </div>

          <nav className="flex flex-col gap-4 my-auto" aria-label="Mobile Navigation">
            {navItems.map((item) => (
              <NextLink
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="font-display font-extrabold text-4xl sm:text-5xl text-[#F7F5F2] hover:text-[#FF5A36] transition-colors min-h-[56px] flex items-center"
              >
                {item.label}
              </NextLink>
            ))}
            <a
              href={`mailto:${EMAIL}`}
              onClick={() => setMenuOpen(false)}
              className="font-display font-extrabold text-4xl sm:text-5xl text-[#FF5A36] transition-colors min-h-[56px] flex items-center"
            >
              Email me
            </a>
          </nav>

          <div className="border-t border-[#2D2D38] pt-6 flex items-center justify-between text-xs font-mono text-[#B9B9C4]">
            <span>SOFTWARE ENGINEER · AI SYSTEMS · AHMEDABAD</span>
            <a
              href={SITE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F7F5F2]"
            >
              GITHUB
            </a>
          </div>
        </div>
      )}
    </>
  );
};
