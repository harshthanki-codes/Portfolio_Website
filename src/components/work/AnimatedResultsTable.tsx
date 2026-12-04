'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { EvaluationMetric } from '@/data/projects';

interface AnimatedResultsTableProps {
  results: EvaluationMetric[];
}

function formatWithProgress(raw: string, progress: number): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) return raw;

  const match = raw.match(/^(.*?)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return raw;

  const [, prefix, numStr, suffix] = match;
  const target = parseFloat(numStr);
  if (target === 0 || Number.isNaN(target)) return raw;

  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
  const val = (target * progress).toFixed(decimals);
  return `${prefix}${val}${suffix}`;
}

export const AnimatedResultsTable: React.FC<AnimatedResultsTableProps> = ({ results }) => {
  const [hasAnimated, setHasAnimated] = useState(false);
  const [progress, setProgress] = useState(1);
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || typeof IntersectionObserver === 'undefined') {
      setHasAnimated(true);
      setProgress(1);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const duration = 750;
          const start = performance.now();

          const frame = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setProgress(eased);
            if (p < 1) {
              requestAnimationFrame(frame);
            } else {
              setProgress(1);
            }
          };

          requestAnimationFrame(frame);
        }
      },
      { threshold: 0.2 }
    );

    if (tableRef.current) {
      observer.observe(tableRef.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  return (
    <div ref={tableRef} className="overflow-x-auto border border-[var(--border-strong)]">
      <table className="w-full text-left font-mono text-xs border-collapse">
        <thead className="bg-[#16161D] text-[#F7F5F2] uppercase text-[11px] tracking-wider">
          <tr>
            <th className="p-4">Evaluation Metric</th>
            <th className="p-4">Achieved Result</th>
            <th className="p-4">Advantage & Scope</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-paper)] bg-[var(--surface-card)] text-[var(--text-paper)]">
          {results.map((r, idx) => (
            <tr key={idx} className="hover:bg-[var(--surface-paper)] transition-colors">
              <td className="p-4 font-bold">{r.metric}</td>
              <td className="p-4 font-bold text-[var(--text-paper)] tabular-nums">
                {hasAnimated ? formatWithProgress(r.result, progress) : r.result}
              </td>
              <td className="p-4 text-[var(--text-muted-paper)]">{r.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
