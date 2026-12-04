import React from 'react';
import { HeroProofWrapper } from '@/components/home/HeroProofWrapper';
import { Hero } from '@/components/home/Hero';
import { ProofStrip } from '@/components/home/ProofStrip';
import { BreakATierDemo } from '@/components/home/BreakATierDemo';
import { SelectedWork } from '@/components/home/SelectedWork';
import { AboutSection } from '@/components/home/AboutSection';
import { ContactSection } from '@/components/home/ContactSection';

export default function HomePage() {
  return (
    <>
      <HeroProofWrapper>
        <Hero />
        <ProofStrip />
      </HeroProofWrapper>
      <BreakATierDemo />
      <SelectedWork />
      <AboutSection />
      <ContactSection />
    </>
  );
}
