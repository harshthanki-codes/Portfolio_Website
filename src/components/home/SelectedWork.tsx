'use client';

import React, { useCallback, useEffect, useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Label } from '@/components/ui/Label';
import { getAllProjects } from '@/data/projects';

export const SelectedWork: React.FC = () => {
  const projects = getAllProjects();
  const router = useRouter();
  const [canTilt, setCanTilt] = useState(false);

  useEffect(() => {
    const mqPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setCanTilt(mqPointer.matches && !mqMotion.matches);
    update();
    mqMotion.addEventListener('change', update);
    return () => mqMotion.removeEventListener('change', update);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLAnchorElement>) => {
      const card = e.currentTarget;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
      card.style.setProperty('--spot-y', `${y.toFixed(1)}px`);

      if (canTilt && e.pointerType === 'mouse') {
        const nx = (x / rect.width - 0.5) * 2;
        const ny = (y / rect.height - 0.5) * 2;
        const rotateY = Math.max(-4, Math.min(4, nx * 4));
        const rotateX = Math.max(-4, Math.min(4, -ny * 4));
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      }
    },
    [canTilt]
  );

  const handlePointerLeave = useCallback((e: React.PointerEvent<HTMLAnchorElement>) => {
    const card = e.currentTarget;
    card.style.transform = '';
  }, []);

  const handleCardClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const doc = document as Document & {
        startViewTransition?: (cb: () => Promise<void> | void) => void;
      };

      if (!reduced && typeof doc.startViewTransition === 'function') {
        e.preventDefault();
        const card = e.currentTarget;
        const titleEl = card.querySelector<HTMLElement>('[data-vt="title"]');
        const metricEl = card.querySelector<HTMLElement>('[data-vt="metric"]');
        if (titleEl) titleEl.style.viewTransitionName = `project-title-${slug}`;
        if (metricEl) metricEl.style.viewTransitionName = `project-metric-${slug}`;

        doc.startViewTransition(() => {
          return new Promise<void>((resolve) => {
            router.push(`/work/${slug}/`);
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
          });
        });
      }
    },
    [router]
  );

  return (
    <Section
      id="work"
      tone="paper"
      className="py-16 sm:py-24 border-b border-[var(--border-paper)] bg-[var(--surface-paper)] scroll-mt-20"
      aria-label="Selected Production AI Systems"
    >
      <Container className="space-y-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--border-paper)]">
          <div className="space-y-3 max-w-2xl">
            <Label tone="muted">Selected Work · 03</Label>
            <h2 className="type-h2 text-[var(--text-paper)] reveal-heading">
              Production AI Systems & Backends.
            </h2>
            <p className="type-body text-[var(--text-muted-paper)]">
              Four production systems built for enterprise constraints, evaluated against empirical baselines.
            </p>
          </div>
        </div>

        {/* 6-Column Grid: Card 1 spans 4, Card 2 spans 2; Card 3 spans 2, Card 4 spans 4 */}
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-6">
          {projects.map((proj, idx) => {
            const isWide = idx === 0 || idx === 3;
            const spanClass = isWide ? 'lg:col-span-4' : 'lg:col-span-2';
            const bgClass = isWide
              ? 'bg-[#D9CCFF] text-[#16161D]'
              : 'bg-[var(--surface-sand)] text-[var(--text-paper)]';
            const borderSubClass = isWide ? 'border-[#16161D]/20' : 'border-[var(--border-strong)]/20';
            const bodyOpacityClass = isWide ? 'text-[#16161D]' : 'text-[var(--text-paper)]';

            return (
              <NextLink
                key={proj.slug}
                href={`/work/${proj.slug}/`}
                prefetch={false}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                onClick={(e) => handleCardClick(e, proj.slug)}
                className={`project-card-interactive group block ${spanClass} ${bgClass} border border-[var(--border-strong)] p-6 sm:p-8 hover:border-[#FF5A36] focus-visible:border-[#FF5A36]`}
              >
                {/* 12% Coral Pointer-Following Spotlight */}
                <span className="project-card-spotlight" aria-hidden="true" />

                <div className="relative z-10 flex flex-col justify-between h-full min-h-[260px] space-y-6">
                  {/* Top Row: Mono Tag + Shifting Arrow */}
                  <div className={`flex items-center justify-between font-mono text-xs border-b ${borderSubClass} pb-3`}>
                    <span className="font-bold uppercase tracking-wider">{proj.tag}</span>
                    <span
                      aria-hidden="true"
                      className="font-bold text-base transition-transform duration-200 group-hover:translate-x-[6px] group-focus-visible:translate-x-[6px]"
                    >
                      →
                    </span>
                  </div>

                  {/* Middle: Display Title + One Sentence */}
                  <div className="space-y-3">
                    <h3
                      data-vt="title"
                      className="font-display font-extrabold text-2xl sm:text-3xl leading-tight tracking-tight"
                    >
                      {proj.title}
                    </h3>
                    <p className={`project-card-outcome font-body text-base ${bodyOpacityClass} leading-relaxed`}>
                      {proj.oneSentence}
                    </p>
                  </div>

                  {/* Bottom: One Real Number + Outcome link */}
                  <div className={`pt-4 border-t ${borderSubClass} flex items-center justify-between font-mono text-xs`}>
                    <span
                      data-vt="metric"
                      className="font-bold text-lg sm:text-xl font-display"
                    >
                      {proj.keyMetric}
                    </span>
                    <span className="underline decoration-1 underline-offset-4 font-mono text-[11px] uppercase tracking-wider group-hover:decoration-[#FF5A36] group-focus-visible:decoration-[#FF5A36]">
                      Read Case Study
                    </span>
                  </div>
                </div>
              </NextLink>
            );
          })}
        </div>
      </Container>
    </Section>
  );
};
