'use client';

import React from 'react';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Label } from '@/components/ui/Label';
import { AskHarshTerminal } from '@/components/home/AskHarshTerminal';

interface TimelineEntry {
  id: string;
  period: string;
  isNewest?: boolean;
  role: string;
  organization: string;
  location: string;
  details?: string;
}

const TIMELINE: TimelineEntry[] = [
  {
    id: 'arihant',
    period: 'Mar – Sep 2026',
    isNewest: true,
    role: 'Python and LLM Developer (internship)',
    organization: 'Arihant AI',
    location: 'onsite, Ahmedabad',
    details:
      'Built Python services and LLM features for real company projects, with fallbacks and tests so they kept working.',
  },
  {
    id: 'pratinik',
    period: 'Jan – Mar 2026',
    role: 'Data science and ML intern',
    organization: 'Pratinik Infotech',
    location: 'remote',
    details:
      'Completed project-based data science and ML work: data pipelines and model evaluation.',
  },
  {
    id: 'alliance',
    period: '2024 – 2026',
    role: 'MCA, Data Science and AI/ML',
    organization: 'Alliance University',
    location: 'Bengaluru',
  },
];

export const AboutSection: React.FC = () => {
  return (
    <Section
      id="about"
      tone="ink"
      className="py-16 sm:py-24 border-b border-[#2D2D38] bg-[#16161D] scroll-mt-20"
      aria-label="About Harsh Thanki"
    >
      <Container className="space-y-12">
        {/* Section Header */}
        <div className="space-y-4 max-w-[62ch]">
          <Label tone="coral">How I work</Label>
          <h2 className="type-h2 text-[#F7F5F2] reveal-heading">
            I like systems that behave the same way every time.
          </h2>
          <p className="font-body text-lg text-[#B9B9C4] leading-[1.6]">
            Language models work reliably in production when backed by fallbacks when an API is down, predictable local costs, and automated verification.
          </p>
        </div>

        {/* Timeline & Ask About Harsh Terminal Grid */}
        <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Timeline with 2px Coral Left Rule */}
          <div className="lg:col-span-7 border-l-2 border-[#FF5A36] pl-6 sm:pl-10 space-y-10 max-w-[62ch]">
            {TIMELINE.map((item) => (
              <div key={item.id} className="relative space-y-2">
                {/* Period Badge */}
                <div
                  className={`font-mono text-xs uppercase tracking-wider font-bold ${
                    item.isNewest ? 'text-[#FF5A36]' : 'text-[#B9B9C4]'
                  }`}
                >
                  {item.period}
                </div>

                {/* Role & Org */}
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-[#F7F5F2]">
                    {item.role}
                  </h3>
                  <div className="font-mono text-xs text-[#B9B9C4]">
                    {item.organization} · {item.location}
                  </div>
                </div>

                {item.details && (
                  <p className="font-body text-sm text-[#B9B9C4]/80 leading-relaxed pt-1">
                    {item.details}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Interactive Local JSON Terminal */}
          <div className="lg:col-span-5 w-full">
            <AskHarshTerminal />
          </div>
        </div>
      </Container>
    </Section>
  );
};
