'use client';

import React, { useEffect, useRef, useState } from 'react';

export const CaseStudyDiagram: React.FC = () => {
  const [drawn, setDrawn] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    if (wrapperRef.current) {
      observer.observe(wrapperRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="border border-[var(--border-strong)] p-6 bg-[var(--surface-sand)] overflow-x-auto"
    >
      <div className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted-paper)] mb-4">
        SYSTEM TOPOLOGY SCHEMATIC
      </div>
      <svg
        viewBox="0 0 760 140"
        className="w-full min-w-[640px] h-auto font-mono text-xs"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Node 1: Ingestion */}
        <rect x="10" y="35" width="160" height="70" fill="#F7F5F2" stroke="#16161D" strokeWidth="2" />
        <text x="90" y="65" textAnchor="middle" fill="#16161D" fontWeight="bold">RAW DATA / CORPUS</text>
        <text x="90" y="85" textAnchor="middle" fill="#55555F" fontSize="10">150 MB Ingestion</text>

        {/* Connecting Line & Arrow 1 */}
        <line
          x1="170"
          y1="70"
          x2="215"
          y2="70"
          stroke="#16161D"
          strokeWidth="2"
          className={`svg-draw-line ${drawn ? 'is-drawn' : ''}`}
          style={{ transitionDelay: '0ms' }}
        />
        <polygon
          points="215,66 225,70 215,74"
          fill="#16161D"
          className={`svg-draw-arrow ${drawn ? 'is-drawn' : ''}`}
          style={{ transitionDelay: '180ms' }}
        />

        {/* Node 2: Pipeline */}
        <rect x="225" y="35" width="160" height="70" fill="#F7F5F2" stroke="#16161D" strokeWidth="2" />
        <text x="305" y="65" textAnchor="middle" fill="#16161D" fontWeight="bold">LOCAL FINE-TUNING</text>
        <text x="305" y="85" textAnchor="middle" fill="#55555F" fontSize="10">QLoRA 4-bit / GPU</text>

        {/* Connecting Line & Arrow 2 */}
        <line
          x1="385"
          y1="70"
          x2="430"
          y2="70"
          stroke="#16161D"
          strokeWidth="2"
          className={`svg-draw-line ${drawn ? 'is-drawn' : ''}`}
          style={{ transitionDelay: '260ms' }}
        />
        <polygon
          points="430,66 440,70 430,74"
          fill="#16161D"
          className={`svg-draw-arrow ${drawn ? 'is-drawn' : ''}`}
          style={{ transitionDelay: '440ms' }}
        />

        {/* Node 3: Quantization */}
        <rect x="440" y="35" width="140" height="70" fill="#F7F5F2" stroke="#16161D" strokeWidth="2" />
        <text x="510" y="65" textAnchor="middle" fill="#16161D" fontWeight="bold">GGUF RUNTIME</text>
        <text x="510" y="85" textAnchor="middle" fill="#55555F" fontSize="10">Air-Gapped Node</text>

        {/* Connecting Line & Arrow 3 */}
        <line
          x1="580"
          y1="70"
          x2="625"
          y2="70"
          stroke="#16161D"
          strokeWidth="2"
          className={`svg-draw-line ${drawn ? 'is-drawn' : ''}`}
          style={{ transitionDelay: '520ms' }}
        />
        <polygon
          points="625,66 635,70 625,74"
          fill="#16161D"
          className={`svg-draw-arrow ${drawn ? 'is-drawn' : ''}`}
          style={{ transitionDelay: '700ms' }}
        />

        {/* Node 4: Verified Output */}
        <rect x="635" y="35" width="115" height="70" fill="#FF5A36" stroke="#16161D" strokeWidth="2" />
        <text x="692" y="65" textAnchor="middle" fill="#16161D" fontWeight="bold">VERIFIED</text>
        <text x="692" y="85" textAnchor="middle" fill="#16161D" fontSize="10">$0 Marginal Cost</text>
      </svg>
    </div>
  );
};
