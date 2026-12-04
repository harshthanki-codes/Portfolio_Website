'use client';

import React, { useState, useRef } from 'react';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Label } from '@/components/ui/Label';
import { Button } from '@/components/ui/Button';

interface Tier {
  id: number;
  name: string;
  hardware: string;
  latency: string;
  latencyPercent: number;
}

const TIERS: Tier[] = [
  { id: 1, name: 'Primary on-site engine', hardware: 'Primary host', latency: '<450ms', latencyPercent: 35 },
  { id: 2, name: 'Fast local backup', hardware: 'Local secondary', latency: '<180ms', latencyPercent: 18 },
  { id: 3, name: 'Offline workstation', hardware: 'Offline fallback', latency: '<650ms', latencyPercent: 50 },
  { id: 4, name: 'Secondary network node', hardware: 'Local network peer', latency: '<920ms', latencyPercent: 70 },
  { id: 5, name: 'Cloud engine', hardware: 'Remote service', latency: '<1100ms', latencyPercent: 82 },
  { id: 6, name: 'Cloud backup', hardware: 'Secondary remote', latency: '<1400ms', latencyPercent: 92 },
  { id: 7, name: 'Human operator', hardware: 'Manual review', latency: 'Fallback', latencyPercent: 100 },
];

export const BreakATierDemo: React.FC = () => {
  const [killedTiers, setKilledTiers] = useState<boolean[]>([
    false, false, false, false, false, false, false
  ]);
  const [flashingKilledIndex, setFlashingKilledIndex] = useState<number | null>(null);
  const flashTimerRef = useRef<NodeJS.Timeout | null>(null);

  const liveIndex = killedTiers.findIndex((k) => !k);
  const allKilled = liveIndex === -1;

  const killCurrentLive = () => {
    if (liveIndex === -1) return;
    const targetIndex = liveIndex;

    // Flash coral for 300ms on the switched-off tier before turning ink
    setFlashingKilledIndex(targetIndex);
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => {
      setFlashingKilledIndex(null);
    }, 300);

    setKilledTiers((prev) => {
      const next = [...prev];
      next[targetIndex] = true;
      return next;
    });
  };

  const resetTiers = () => {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    setFlashingKilledIndex(null);
    setKilledTiers([false, false, false, false, false, false, false]);
  };

  return (
    <Section
      tone="paper"
      className="py-16 sm:py-24 border-b border-[var(--border-paper)] bg-[var(--surface-paper)]"
      aria-label="Break a Tier Simulation"
    >
      <Container className="space-y-10">
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--border-paper)]">
          <div className="space-y-3 max-w-2xl">
            <Label tone="muted">Simulation</Label>
            <h2 className="type-h2 text-[var(--text-paper)] reveal-heading">
              Break a tier.
            </h2>
            <p className="type-body text-[var(--text-muted-paper)]">
              My voice-order system has seven fallbacks. Switch off a tier and watch the next one take over.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <Button
              variant="outline"
              onClick={resetTiers}
              className="text-xs uppercase font-mono tracking-wider min-h-[48px] px-5 text-[var(--text-paper)] border-[var(--border-strong)]"
            >
              Reset
            </Button>
          </div>
        </div>

        {/* Live Accessibility Status Banner */}
        <div
          aria-live="polite"
          className={`p-5 border transition-all duration-300 ${
            allKilled
              ? 'bg-[#16161D] text-[#F7F5F2] border-[#2D2D38]'
              : 'bg-[var(--surface-sand)] text-[var(--text-paper)] border-[var(--border-paper)]'
          }`}
        >
          <div className="flex items-center justify-between gap-4 font-mono text-xs sm:text-sm">
            <span className="font-bold">
              {allKilled
                ? 'Seven tiers, so the system keeps running.'
                : `Traffic routed to Tier 0${liveIndex + 1}: ${TIERS[liveIndex].name}.`}
            </span>
            <span className="shrink-0 font-bold uppercase tracking-wider text-[11px]">
              {allKilled ? '[ ALL 7 SWITCHED OFF ]' : `[ ACTIVE: T0${liveIndex + 1} ]`}
            </span>
          </div>
        </div>

        {/* Seven Rows by Priority */}
        <div className="divide-y divide-[var(--border-paper)] border-y border-[var(--border-paper)] overflow-hidden">
          {TIERS.map((tier, idx) => {
            const isKilled = killedTiers[idx];
            const isLive = idx === liveIndex;
            const isFlashingCoral = flashingKilledIndex === idx;

            return (
              <div
                key={tier.id}
                className={`py-4 transition-all duration-400 ease-out ${
                  isFlashingCoral
                    ? 'bg-[#FF5A36] text-[#16161D]'
                    : isKilled
                    ? 'opacity-60'
                    : isLive
                    ? 'bg-[var(--surface-card)] shadow-xs border-l-4 border-[#2EE6A6]'
                    : 'bg-transparent'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2">
                  {/* Left: Priority + Tier Name */}
                  <div className="flex items-center gap-3 min-w-0 sm:min-w-[200px] md:min-w-[230px]">
                    <span className="font-mono text-xs font-bold text-[var(--text-muted-paper)] w-8">
                      0{tier.id}
                    </span>
                    <span
                      className={`font-mono text-sm sm:text-base font-bold ${
                        isFlashingCoral
                          ? 'text-[#16161D]'
                          : isKilled
                          ? 'line-through text-[var(--text-muted-paper)]'
                          : 'text-[var(--text-paper)]'
                      }`}
                    >
                      {tier.name}
                    </span>
                  </div>

                  {/* Middle: Hardware & Thin Latency Bar */}
                  <div className="flex-1 max-w-md mx-0 sm:mx-6 space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted-paper)]">
                      <span className="truncate">{tier.hardware}</span>
                      <span>{tier.latency}</span>
                    </div>
                    {/* Thin Latency Bar */}
                    <div className="w-full h-1 bg-[var(--surface-sand)] overflow-hidden">
                      <div
                        className={`h-full transition-all duration-400 ${
                          isFlashingCoral
                            ? 'bg-[#16161D]'
                            : isKilled
                            ? 'bg-[var(--text-muted-paper)]/40'
                            : isLive
                            ? 'bg-[#2EE6A6]'
                            : 'bg-[var(--text-muted-paper)]'
                        }`}
                        style={{ width: `${tier.latencyPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Right: Status Pill or Interactive Button */}
                  <div className="shrink-0 flex items-center justify-end">
                    {isLive ? (
                      <button
                        type="button"
                        onClick={killCurrentLive}
                        aria-label={`LIVE — CLICK TO SWITCH OFF: Tier 0${tier.id} ${tier.name}`}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#2EE6A6] text-[#0B2A20] font-mono text-xs font-extrabold uppercase tracking-wider cursor-pointer border border-[#2EE6A6] hover:bg-[#25C78F] active:bg-[#1EAE7C] min-h-[44px] transition-colors"
                      >
                        <span className="w-2 h-2 bg-[#0B2A20]" aria-hidden="true" />
                        <span>LIVE — CLICK TO SWITCH OFF</span>
                      </button>
                    ) : isFlashingCoral ? (
                      <span className="inline-flex items-center px-3 py-1.5 bg-[#FF5A36] text-[#16161D] font-mono text-xs font-bold uppercase">
                        SWITCHING OFF...
                      </span>
                    ) : isKilled ? (
                      <span className="inline-flex items-center px-3 py-1.5 bg-[#16161D] text-[#F7F5F2] border border-[#2D2D38] font-mono text-xs font-bold line-through">
                        SWITCHED OFF
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1.5 bg-[var(--surface-sand)] text-[var(--text-muted-paper)] font-mono text-xs font-medium">
                        STANDBY
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-xs font-mono text-[var(--text-muted-paper)] pt-2">
          Interactive 7-tier fallback simulation. Switch off the active tier to watch traffic route cleanly to the next tier.
        </div>
      </Container>
    </Section>
  );
};
