'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { PROJECTS_DATA } from '@/data/projects';
import { EMAIL, SITE } from '@/lib/site';

interface PaletteAction {
  id: string;
  label: string;
  group: 'Jump' | 'Case Studies' | 'Actions';
  hint: string;
  keywords: string;
  run: () => void;
}

/**
 * Hand-written fuzzy scorer: prefers exact prefix > word start > substring > ordered chars.
 */
function fuzzyScore(query: string, target: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const t = target.toLowerCase();

  if (t.startsWith(q)) return 100 - t.length * 0.01;
  const wordIdx = t.indexOf(` ${q}`);
  if (wordIdx !== -1) return 85 - wordIdx * 0.05;
  const subIdx = t.indexOf(q);
  if (subIdx !== -1) return 70 - subIdx * 0.05;

  let qi = 0;
  let score = 45;
  let lastMatch = -1;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      if (lastMatch !== -1) {
        score -= (ti - lastMatch - 1) * 0.5;
      }
      lastMatch = ti;
      qi++;
    }
  }
  return qi === q.length ? Math.max(score, 1) : 0;
}

export const CommandPalette: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const closePalette = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setSelectedIndex(0);
    setTimeout(() => {
      previousFocusRef.current?.focus();
    }, 0);
  }, []);

  const openPalette = useCallback(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setIsOpen(true);
    setSelectedIndex(0);
  }, []);

  const jumpToSection = useCallback(
    (hash: string) => {
      const id = hash.replace('#', '');
      const onHome = pathname === '/' || pathname === '' || pathname === `${SITE.basePath}/`;
      if (onHome) {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
          closePalette();
          return;
        }
      }
      router.push(`/${hash}`);
      closePalette();
    },
    [pathname, router, closePalette]
  );

  const navigateWithTransition = useCallback(
    (href: string) => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
      if (!reduced && typeof doc.startViewTransition === 'function') {
        doc.startViewTransition(() => router.push(href));
      } else {
        router.push(href);
      }
      closePalette();
    },
    [router, closePalette]
  );

  const actions = useMemo<PaletteAction[]>(
    () => [
      {
        id: 'jump-work',
        label: 'Jump to Work',
        group: 'Jump',
        hint: '#work',
        keywords: 'work projects portfolio systems',
        run: () => jumpToSection('#work'),
      },
      {
        id: 'jump-about',
        label: 'Jump to About',
        group: 'Jump',
        hint: '#about',
        keywords: 'about experience timeline terminal harsh',
        run: () => jumpToSection('#about'),
      },
      {
        id: 'jump-contact',
        label: 'Jump to Contact',
        group: 'Jump',
        hint: '#contact',
        keywords: 'contact email hire talk',
        run: () => jumpToSection('#contact'),
      },
      ...PROJECTS_DATA.map((p) => ({
        id: `project-${p.slug}`,
        label: p.title,
        group: 'Case Studies' as const,
        hint: p.keyMetric,
        keywords: `${p.tag} ${p.stack.join(' ')} ${p.slug}`,
        run: () => navigateWithTransition(`/work/${p.slug}/`),
      })),
      {
        id: 'action-copy-email',
        label: copiedNotice ? `Copied ${EMAIL}` : 'Copy email',
        group: 'Actions',
        hint: EMAIL,
        keywords: 'email mailto copy address',
        run: () => {
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(EMAIL).catch(() => {});
          }
          setCopiedNotice(true);
          setTimeout(() => setCopiedNotice(false), 1800);
        },
      },
      {
        id: 'action-github',
        label: 'Open GitHub',
        group: 'Actions',
        hint: '↗',
        keywords: 'github code repositories',
        run: () => {
          window.open(SITE.github, '_blank', 'noopener,noreferrer');
          closePalette();
        },
      },
      {
        id: 'action-linkedin',
        label: 'Open LinkedIn',
        group: 'Actions',
        hint: '↗',
        keywords: 'linkedin profile social',
        run: () => {
          window.open(SITE.linkedin, '_blank', 'noopener,noreferrer');
          closePalette();
        },
      },
      {
        id: 'action-resume',
        label: 'Download resume',
        group: 'Actions',
        hint: 'PDF',
        keywords: 'resume cv pdf download',
        run: () => {
          window.open(SITE.resumePdf, '_blank', 'noopener,noreferrer');
          closePalette();
        },
      },
    ],
    [copiedNotice, jumpToSection, navigateWithTransition, closePalette]
  );

  const filtered = useMemo(() => {
    if (!isOpen) return [];
    if (!query.trim()) return actions;
    return actions
      .map((item) => ({
        item,
        score: Math.max(
          fuzzyScore(query, item.label),
          fuzzyScore(query, `${item.group} ${item.keywords}`)
        ),
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [isOpen, actions, query]);

  // Global Cmd/Ctrl+K and Header button event listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) closePalette();
        else openPalette();
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        closePalette();
      }
    };

    const onOpenEvent = () => openPalette();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', onOpenEvent);
    };
  }, [isOpen, openPalette, closePalette]);

  // Focus input & lock scroll while dialog is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const id = setTimeout(() => inputRef.current?.focus(), 10);
    return () => {
      clearTimeout(id);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Focus trap + Arrow/Enter navigation inside dialog
  const handleDialogKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % filtered.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].run();
    } else if (e.key === 'Tab') {
      const container = dialogRef.current;
      if (!container) return;
      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>('input, button')
      ).filter((el) => !el.hasAttribute('disabled'));
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!isOpen) return null;

  const activeItem = filtered[selectedIndex];
  const activeOptionId = activeItem ? `palette-option-${activeItem.id}` : undefined;

  return (
    <div
      data-tone="ink"
      role="dialog"
      aria-modal="true"
      aria-labelledby="command-palette-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#16161D]/80"
      onClick={closePalette}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-xl bg-[#16161D] text-[#F7F5F2] border-2 border-[#2D2D38] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleDialogKeyDown}
      >
        <h2 id="command-palette-title" className="sr-only">
          Command Palette
        </h2>

        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#2D2D38]">
          <span className="font-mono text-xs font-bold text-[#FF5A36] select-none" aria-hidden="true">
            ⌘K
          </span>
          <label htmlFor="command-palette-input" className="sr-only">
            Search commands, sections, and case studies
          </label>
          <input
            ref={inputRef}
            id="command-palette-input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-list"
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Jump to work, case studies, or actions..."
            className="w-full bg-transparent text-sm text-[#F7F5F2] placeholder:text-[#B9B9C4]/70 outline-none font-mono"
          />
          <button
            type="button"
            onClick={closePalette}
            aria-label="Close command palette"
            className="px-2 py-1 border border-[#2D2D38] font-mono text-[10px] uppercase tracking-wider text-[#B9B9C4] hover:text-[#F7F5F2] hover:border-[#F7F5F2] cursor-pointer shrink-0"
          >
            ESC
          </button>
        </div>

        {/* Option List */}
        <div
          id="command-palette-list"
          role="listbox"
          aria-label="Available commands"
          className="max-h-80 overflow-y-auto p-2 space-y-1"
        >
          {filtered.length === 0 ? (
            <div className="p-6 text-center font-mono text-xs text-[#B9B9C4]">
              No matching commands found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  id={`palette-option-${item.id}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => item.run()}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between gap-4 px-3 py-2.5 text-left font-mono text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FF5A36] text-[#16161D] font-bold'
                      : 'text-[#F7F5F2] hover:bg-[#22222C]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`text-[10px] uppercase tracking-wider shrink-0 ${
                        isSelected ? 'text-[#16161D]/80' : 'text-[#B9B9C4]'
                      }`}
                    >
                      {item.group}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>
                  <span
                    className={`text-[11px] shrink-0 ${
                      isSelected ? 'text-[#16161D]' : 'text-[#B9B9C4]'
                    }`}
                  >
                    {item.hint}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 border-t border-[#2D2D38] bg-[#111116] flex items-center justify-between font-mono text-[11px] text-[#B9B9C4]">
          <div className="flex items-center gap-4">
            <span>↑↓ Navigate</span>
            <span>↵ Run</span>
            <span>ESC Close</span>
          </div>
          {copiedNotice && <span className="text-[#2EE6A6] font-bold">Copied!</span>}
        </div>
      </div>
    </div>
  );
};
