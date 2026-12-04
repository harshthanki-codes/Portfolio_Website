'use client';

import React, { useEffect, useState } from 'react';

interface RailSection {
  id: string;
  number: string;
  label: string;
}

const RAIL_SECTIONS: RailSection[] = [
  { id: 'context', number: '01', label: 'Context & Requirements' },
  { id: 'architecture', number: '02', label: 'System Architecture' },
  { id: 'how-it-works', number: '03', label: 'How it works' },
  { id: 'results', number: '04', label: 'Results' },
];

export const CaseStudyRail: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('context');

  useEffect(() => {
    const elements = RAIL_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-120px 0px -55% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));

    const onScrollFallback = () => {
      const scrollY = window.scrollY + 180;
      for (let i = RAIL_SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(RAIL_SECTIONS[i].id);
        if (el && el.offsetTop <= scrollY) {
          setActiveId(RAIL_SECTIONS[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', onScrollFallback, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollFallback);
    };
  }, []);

  return (
    <nav
      aria-label="Case study sections"
      className="lg:sticky lg:top-28 lg:self-start border border-[var(--border-paper)] bg-[var(--surface-sand)] p-4 space-y-3"
    >
      <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted-paper)] font-bold border-b border-[var(--border-paper)] pb-2">
        Sections
      </div>
      <ul className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible font-mono text-xs">
        {RAIL_SECTIONS.map((sec) => {
          const isActive = activeId === sec.id;
          return (
            <li key={sec.id} className="shrink-0 lg:shrink">
              <a
                href={`#${sec.id}`}
                onClick={() => setActiveId(sec.id)}
                className={`flex items-center gap-2.5 px-3 py-2 transition-colors ${
                  isActive
                    ? 'bg-[#FF5A36] text-[#16161D] font-bold'
                    : 'text-[var(--text-paper)] hover:bg-[var(--surface-paper)]'
                }`}
              >
                <span className={`text-[10px] ${isActive ? 'text-[#16161D]' : 'opacity-80'}`}>{sec.number}</span>
                <span>{sec.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
