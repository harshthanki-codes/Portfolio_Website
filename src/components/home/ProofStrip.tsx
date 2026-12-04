'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Container } from '@/components/ui/Container';

interface ProofItem {
  id: string;
  targetNumber: number;
  prefix?: string;
  suffix: string;
  displayValue: string;
  sentence: string;
  methodPlaceholder: string;
}

const PROOF_ITEMS: ProofItem[] = [
  {
    id: 'proof-1',
    targetNumber: 8.7,
    suffix: '/10',
    displayValue: '8.7/10',
    sentence:
      '8.7/10 on the ERP coding test, running fully on company machines at $0 per query.',
    methodPlaceholder: '[dataset · grader · hardware · date]',
  },
  {
    id: 'proof-2',
    targetNumber: 96.8,
    suffix: '%',
    displayValue: '96.8%',
    sentence:
      '96.8% of spoken order items matched to the right product. Baseline model gets 82.1%.',
    methodPlaceholder: '[dataset · grader · hardware · date]',
  },
  {
    id: 'proof-3',
    targetNumber: 140,
    prefix: '<',
    suffix: ' ms',
    displayValue: '<140 ms',
    sentence:
      '<140 ms for my watchdog to revive a stopped DNS filter on 35+ workstations.',
    methodPlaceholder: '[dataset · grader · hardware · date]',
  },
];

function isMethodFilled(method: string): boolean {
  const trimmed = method.trim();
  return trimmed.length > 0 && !(trimmed.startsWith('[') && trimmed.endsWith(']'));
}

export const ProofStrip: React.FC = () => {
  const [hasAnimated, setHasAnimated] = useState(false);
  const [countComplete, setCountComplete] = useState(false);
  const [counts, setCounts] = useState<number[]>([8.7, 96.8, 140]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setHasAnimated(true);
      setCountComplete(true);
      setCounts([8.7, 96.8, 140]);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const duration = 900;
          const startTime = performance.now();

          const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);

            setCounts([
              Number((8.7 * ease).toFixed(1)),
              Number((96.8 * ease).toFixed(1)),
              Math.round(140 * ease),
            ]);

            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              setCounts([8.7, 96.8, 140]);
              setCountComplete(true);
            }
          };

          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.2 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  return (
    <section
      className="py-16 sm:py-24 border-b border-[#2D2D38] relative z-10"
      aria-label="Verified Proof Points"
    >
      <Container>
        <div
          ref={containerRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 divide-y md:divide-y-0 md:divide-x divide-[#2D2D38]"
        >
          {PROOF_ITEMS.map((item, idx) => {
            const currentNum = hasAnimated ? counts[idx] : item.targetNumber;
            const formatted =
              idx === 0
                ? `${currentNum.toFixed(1)}${item.suffix}`
                : idx === 1
                ? `${currentNum.toFixed(1)}${item.suffix}`
                : `${item.prefix || ''}${currentNum}${item.suffix}`;

            const verified = countComplete && isMethodFilled(item.methodPlaceholder);

            return (
              <div
                key={item.id}
                className="pt-8 md:pt-0 md:px-8 first:pt-0 first:pl-0 last:pr-0 space-y-4"
              >
                {/* Giant Coral Number: clamp(3.5rem, 8vw, 7rem) */}
                <div
                  aria-label={item.displayValue}
                  className="font-display font-extrabold text-[clamp(3.5rem,8vw,7rem)] text-[#FF5A36] leading-[0.92] tracking-[-0.04em] select-none tabular-nums"
                >
                  {formatted}
                </div>

                {/* One Paper Sentence */}
                <p className="font-body text-base text-[#F7F5F2] leading-[1.6] max-w-[42ch]">
                  {item.sentence}
                </p>

                {/* Mono Method line in muted-ink with Coral Outline on placeholder + Verified Mint dot when filled */}
                <div className="font-mono text-xs text-[#B9B9C4] pt-2 border-t border-[#2D2D38]/60 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span>Method: </span>
                    <span className="inline-block border border-[#FF5A36] px-1.5 py-0.5 text-[#F7F5F2] tracking-normal font-mono text-[11px]">
                      {item.methodPlaceholder}
                    </span>
                  </div>

                  {verified && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#2EE6A6] font-bold">
                      <span className="w-2 h-2 bg-[#2EE6A6]" aria-hidden="true" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
};
