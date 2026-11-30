'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { EMAIL } from '@/lib/site';
import { assetPath } from '@/lib/paths';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';

interface TokenItem {
  text: string;
  state: 'verified' | 'draft' | 'rejected';
  justVerified?: boolean; // triggers 250ms mint flash
}

interface DecodingFrame {
  tokens: TokenItem[];
  statusText: string;
}

const FRAMES: DecodingFrame[] = [
  // Frame 0: Initial buffer
  {
    tokens: [],
    statusText: 'Initializing speculative stream [ ]',
  },
  // Frame 1: 3 candidate tokens
  {
    tokens: [
      { text: 'AI', state: 'draft' },
      { text: 'that', state: 'draft' },
      { text: 'stalls', state: 'draft' },
    ],
    statusText: 'Fast local model proposed candidate tokens',
  },
  // Frame 2: verification - "stalls" corrected, 2 verified
  {
    tokens: [
      { text: 'AI', state: 'verified', justVerified: true },
      { text: 'that', state: 'verified', justVerified: true },
      { text: 'stalls', state: 'rejected' },
    ],
    statusText: 'Target verifier confirmed tokens, corrected candidate',
  },
  // Frame 3: corrected token + new candidate tokens
  {
    tokens: [
      { text: 'AI', state: 'verified' },
      { text: 'that', state: 'verified' },
      { text: 'keeps', state: 'verified', justVerified: true },
      { text: 'working', state: 'draft' },
      { text: 'in', state: 'draft' },
      { text: 'demos.', state: 'draft' },
    ],
    statusText: 'Candidate stream adjusted. Verifying suffix...',
  },
  // Frame 4: verification - "demos." corrected
  {
    tokens: [
      { text: 'AI', state: 'verified' },
      { text: 'that', state: 'verified' },
      { text: 'keeps', state: 'verified' },
      { text: 'working', state: 'verified', justVerified: true },
      { text: 'in', state: 'verified', justVerified: true },
      { text: 'demos.', state: 'rejected' },
    ],
    statusText: 'Target verifier confirmed tokens, corrected candidate',
  },
  // Frame 5: complete verified headline with "keeps working" on sun highlighter
  {
    tokens: [
      { text: 'AI', state: 'verified' },
      { text: 'that', state: 'verified' },
      { text: 'keeps', state: 'verified' },
      { text: 'working', state: 'verified' },
      { text: 'in', state: 'verified' },
      { text: 'real', state: 'verified' },
      { text: 'businesses.', state: 'verified' },
    ],
    statusText: 'A small model drafts, a larger one checks.',
  },
];

export const Hero: React.FC = () => {
  const [frameIndex, setFrameIndex] = useState<number>(5);
  const [flashingMint, setFlashingMint] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const flashTimerRef = useRef<NodeJS.Timeout | null>(null);

  const startPlayback = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);

    let current = 0;
    setFrameIndex(current);
    setFlashingMint(false);

    const durations = [750, 1150, 1250, 1150, 1250];

    const step = (idx: number) => {
      if (idx >= FRAMES.length - 1) {
        setFrameIndex(FRAMES.length - 1);
        setFlashingMint(false);
        return; // Plays once, holds final headline
      }

      timerRef.current = setTimeout(() => {
        const next = idx + 1;
        setFrameIndex(next);

        // Check if frame has newly verified tokens to flash mint for 250ms
        const hasNewlyVerified = FRAMES[next].tokens.some((t) => t.justVerified);
        if (hasNewlyVerified) {
          setFlashingMint(true);
          flashTimerRef.current = setTimeout(() => {
            setFlashingMint(false);
          }, 250);
        }

        step(next);
      }, durations[idx] || 1150);
    };

    step(0);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setReducedMotion(true);
      setFrameIndex(5);
      return;
    }

    startPlayback();

    const handler = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setReducedMotion(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
        setFrameIndex(5);
      } else {
        setReducedMotion(false);
        startPlayback();
      }
    };

    mq.addEventListener('change', handler);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      mq.removeEventListener('change', handler);
    };
  }, [startPlayback]);

  const handleReplay = (e: React.MouseEvent) => {
    e.preventDefault();
    if (reducedMotion) return;
    startPlayback();
  };

  const currentFrame = reducedMotion ? FRAMES[5] : FRAMES[frameIndex];
  const isFinalFrame = reducedMotion || frameIndex === 5;

  return (
    <section className="pt-[32px] pb-[48px] min-[900px]:pt-[56px] min-[900px]:pb-[72px] border-b border-[#2D2D38]/60 relative z-10">
      <Container>
        <div className="grid grid-cols-1 min-[900px]:grid-cols-[1.35fr_0.65fr] gap-10 min-[900px]:gap-[64px] items-center">
          {/* Headline Column (Left) - 24px gaps between items */}
          <div className="space-y-6">
            {/* 1. Eyebrow label */}
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em]">
              <span className="w-2.5 h-2.5 bg-[#FF5A36]" aria-hidden="true" />
              <span className="text-[#F7F5F2] font-medium">Software engineer · AI systems · Ahmedabad</span>
            </div>

            {/* 2. Headline */}
            <h1
              aria-label="AI that keeps working in real businesses."
              className="font-display font-extrabold text-[#F7F5F2] select-none [isolation:isolate] [text-wrap:balance]"
              style={{
                fontSize: 'clamp(2.5rem, 5.2vw, 4.75rem)',
                lineHeight: 1.04,
                letterSpacing: '-0.035em',
                maxWidth: '14ch',
                textWrap: 'balance',
                isolation: 'isolate',
              }}
            >
              {/* Visually hidden text for semantic and search indexing */}
              <span className="sr-only">AI that keeps working in real businesses.</span>

              {isFinalFrame ? (
                // Final verified state: inline-block with ::after sun bar behind text, text stays paper-white
                <span>
                  AI that{' '}
                  <span className="hero-sun-bar">
                    keeps working
                  </span>{' '}
                  in real businesses.
                </span>
              ) : currentFrame.tokens.length === 0 ? (
                <span className="text-[#B9B9C4]/40 font-mono text-2xl sm:text-4xl">[]</span>
              ) : (
                currentFrame.tokens.map((tok, idx) => {
                  if (tok.state === 'rejected') {
                    // Struck through in coral, text on coral is ink
                    return (
                      <span
                        key={idx}
                        className="bg-[#FF5A36] text-[#16161D] line-through px-1.5 inline-block font-extrabold"
                      >
                        {tok.text}
                      </span>
                    );
                  }
                  if (tok.state === 'draft') {
                    // Candidate token in coral with thin coral underline
                    return (
                      <span
                        key={idx}
                        className="text-[#FF5A36] underline decoration-1 underline-offset-8 inline-block"
                      >
                        {tok.text}
                      </span>
                    );
                  }
                  // Verified: flashes mint for 250ms with a small mint dot, then settles to paper-white
                  const isFlashing = tok.justVerified && flashingMint;
                  return (
                    <span
                      key={idx}
                      className={`inline-flex items-center transition-colors duration-250 ${
                        isFlashing ? 'text-[#2EE6A6]' : 'text-[#F7F5F2]'
                      }`}
                    >
                      {tok.text}
                      {isFlashing && (
                        <span
                          className="inline-block w-1.5 h-1.5 bg-[#2EE6A6] ml-1.5 align-middle"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  );
                })
              )}

              {/* Blinking Caret (hidden if motion reduced or finished) */}
              {!reducedMotion && frameIndex < 5 && (
                <span className="inline-block w-2.5 sm:w-3.5 h-[0.8em] bg-[#FF5A36] animate-caret align-baseline ml-1" />
              )}
            </h1>

            {/* 3. Subheading: muted-ink, 20px, max 52ch */}
            <p className="font-body text-base sm:text-[20px] text-[#B9B9C4] leading-[1.6] max-w-[52ch]">
              ERP, voice orders, finance and security. I connect models to messy systems, then build the fallbacks, monitoring and tests that keep them running.
            </p>

            {/* 4. Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Button
                variant="coral"
                href="#work"
                className="text-base font-bold min-h-[48px]"
              >
                See the work
              </Button>

              <Button
                variant="outline"
                href={`mailto:${EMAIL}`}
                className="text-base font-bold min-h-[48px] text-[#F7F5F2] border-[#F7F5F2]"
              >
                Email me
              </Button>
            </div>

            {/* 5. Bottom mono line with Replay link inline */}
            <div className="flex items-center gap-3 font-mono text-xs text-[#B9B9C4]">
              <span>a small model drafts, a larger one checks.</span>
              <button
                type="button"
                onClick={handleReplay}
                className="uppercase tracking-wider text-[#B9B9C4] hover:text-[#F7F5F2] active:text-[#FF5A36] underline decoration-1 underline-offset-4 cursor-pointer"
                aria-label="Replay speculative decoding animation"
              >
                Replay
              </button>
            </div>
          </div>

          {/* Right Column: Portrait Card (max 380px on desktop, max 320px below 900px, vertically centered) */}
          <div className="w-full flex justify-center min-[900px]:justify-end">
            <div className="w-full max-w-[320px] min-[900px]:max-w-[380px] bg-[#111113] border border-[#2D2D38] p-3 space-y-3">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#B9B9C4] border-b border-[#2D2D38] pb-2 uppercase tracking-wider">
                <span>About</span>
                <span>AHMEDABAD, IN</span>
              </div>

              <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#2D2D38] bg-[#16161D]">
                <picture className="w-full h-full block">
                  <source srcSet={assetPath('/harsh-thanki-transparent.webp')} type="image/webp" />
                  <img
                    src={assetPath('/harsh-thanki-transparent.png')}
                    alt="Harsh Thanki — Software engineer"
                    width={380}
                    height={475}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover object-top filter grayscale contrast-110"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = assetPath('/images/harsh-thanki-transparent.png');
                    }}
                  />
                </picture>
              </div>

              <div className="font-mono text-[11px] space-y-1 pt-1 text-[#B9B9C4]">
                <div className="text-[#F7F5F2] font-bold">Harsh Thanki</div>
                <div>Software engineer · AI systems</div>
                <div className="text-[10px] text-[#B9B9C4]/80">Alliance University · MCA (2024–2026)</div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};
