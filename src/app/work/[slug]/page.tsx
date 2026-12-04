import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { getProjectBySlug, getAllProjects } from '@/data/projects';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Label } from '@/components/ui/Label';
import { CaseStudyRail } from '@/components/work/CaseStudyRail';
import { CaseStudyDiagram } from '@/components/work/CaseStudyDiagram';
import { AnimatedResultsTable } from '@/components/work/AnimatedResultsTable';

interface CaseStudyProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = getAllProjects();
  const params: { slug: string }[] = [];
  projects.forEach((p) => {
    params.push({ slug: p.slug });
    if (p.aliases) {
      p.aliases.forEach((alias) => params.push({ slug: alias }));
    }
  });
  return params;
}

export async function generateMetadata({ params }: CaseStudyProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: 'Project Unavailable | Harsh Thanki' };

  return {
    title: `${project.title} | Harsh Thanki`,
    description: project.tagline,
  };
}

export default async function CaseStudyPage({ params }: CaseStudyProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const allProjects = getAllProjects();
  const currentIndex = allProjects.findIndex(
    (p) => p.slug === project.slug || (p.aliases && p.aliases.includes(project.slug))
  );
  const anotherProject = allProjects[(currentIndex + 1) % allProjects.length];

  return (
    <article className="min-h-screen bg-[var(--surface-paper)] text-[var(--text-paper)]">
      {/* 1. INK HEADER: with 3 Headline Numbers & View Transition Names */}
      <Section
        tone="ink"
        className="py-16 sm:py-24 border-b border-[#2D2D38] bg-[#16161D]"
      >
        <Container className="space-y-10">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center justify-between font-mono text-xs text-[#B9B9C4] border-b border-[#2D2D38] pb-4">
            <NextLink
              href="/#work"
              className="text-[#F7F5F2] hover:text-[#FF5A36] transition-colors inline-flex items-center gap-2"
            >
              <span>← Back to Work</span>
            </NextLink>
            <div className="flex items-center gap-4">
              <span>{project.readingTime}</span>
              <span>·</span>
              <span className="text-[#FF5A36] font-bold">{project.status}</span>
            </div>
          </div>

          {/* Title & Tagline */}
          <div className="space-y-4 max-w-[62ch]">
            <Label tone="coral">{project.tag}</Label>
            <h1
              className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl text-[#F7F5F2] tracking-tight leading-[0.96]"
              style={{ viewTransitionName: `project-title-${project.slug}` }}
            >
              {project.title}
            </h1>
            <p className="font-body text-lg sm:text-xl text-[#B9B9C4] leading-relaxed">
              {project.tagline}
            </p>
          </div>

          {/* 3 Headline Numbers Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#2D2D38]">
            {project.headlineNumbers.map((hn, idx) => (
              <div key={idx} className="space-y-1">
                <div className="font-mono text-xs uppercase tracking-wider text-[#B9B9C4]">
                  {hn.label}
                </div>
                <div
                  className="font-display font-extrabold text-3xl sm:text-4xl text-[#FF5A36]"
                  style={
                    idx === 0
                      ? { viewTransitionName: `project-metric-${project.slug}` }
                      : undefined
                  }
                >
                  {hn.value}
                </div>
              </div>
            ))}
          </div>

          {/* Stack Badges & GitHub Link */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#2D2D38] font-mono text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#B9B9C4] mr-1">STACK:</span>
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-2 py-1 bg-[#16161D] border border-[#2D2D38] text-[#F7F5F2]"
                >
                  {tech}
                </span>
              ))}
            </div>

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F7F5F2] hover:text-[#FF5A36] underline decoration-1 underline-offset-4"
              >
                GitHub Repository ↗
              </a>
            )}
          </div>
        </Container>
      </Section>

      {/* 2. PAPER BODY: Sticky Left Rail + Editorial Narrative Max 62ch */}
      <Section tone="paper" className="py-16 sm:py-24 bg-[var(--surface-paper)]">
        <Container className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-10 lg:gap-12 items-start">
          {/* Sticky Left Rail */}
          <CaseStudyRail />

          {/* Main Narrative Column */}
          <div className="space-y-16 max-w-3xl">
            {/* Section: Context & Scope */}
            <section id="context" className="space-y-4 scroll-mt-28">
              <div className="border-b border-[var(--border-paper)] pb-3">
                <Label tone="muted">01 // CONTEXT</Label>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-paper)] reveal-heading">
                  System Context & Requirements
                </h2>
              </div>
              <p className="font-body text-lg text-[var(--text-paper)] leading-relaxed max-w-[62ch]">
                {project.context}
              </p>
            </section>

            {/* Section: System Architecture + Animated Inline SVG Diagram */}
            <section id="architecture" className="space-y-6 scroll-mt-28">
              <div className="border-b border-[var(--border-paper)] pb-3">
                <Label tone="muted">02 // ARCHITECTURE</Label>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-paper)] reveal-heading">
                  System Architecture
                </h2>
              </div>
              <p className="font-body text-base text-[var(--text-paper)] leading-relaxed max-w-[62ch]">
                {project.howItWorks.description}
              </p>

              <CaseStudyDiagram />
            </section>

            {/* Section: How it works */}
            <section id="how-it-works" className="space-y-6 scroll-mt-28">
              <div className="border-b border-[var(--border-paper)] pb-3">
                <Label tone="muted">03 // HOW IT WORKS</Label>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-paper)] reveal-heading">
                  How it works
                </h2>
              </div>

              <div className="space-y-4">
                {project.decisions.map((d, idx) => (
                  <div
                    key={idx}
                    className="p-6 border border-[var(--border-strong)] bg-[var(--surface-sand)] space-y-3"
                  >
                    <div className="font-display font-bold text-lg text-[var(--text-paper)]">
                      0{idx + 1}. {d.decision}
                    </div>
                    <p className="font-body text-sm text-[var(--text-paper)]/85 leading-relaxed max-w-[62ch]">
                      <strong>Why it works:</strong> {d.why}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Section: Results Table (Achievements & Advantage with count-up) */}
            <section id="results" className="space-y-4 scroll-mt-28">
              <div className="border-b border-[var(--border-paper)] pb-3">
                <Label tone="muted">04 // RESULTS</Label>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-paper)] reveal-heading">
                  Evaluation Benchmarks
                </h2>
              </div>

              <AnimatedResultsTable results={project.results} />

              <p className="font-mono text-xs text-[var(--text-muted-paper)] pt-1">
                {project.resultsMethod}
              </p>
            </section>

            {/* Bottom Navigation */}
            <div className="pt-10 border-t border-[var(--border-paper)] flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
              <NextLink
                href="/#work"
                className="text-[var(--text-paper)] hover:text-[var(--text-muted-paper)] font-bold"
              >
                ← Back to Selected Work
              </NextLink>

              <NextLink
                href={`/work/${anotherProject.slug}/`}
                className="text-[var(--text-paper)] hover:text-[var(--text-muted-paper)] font-bold"
              >
                Explore Case Study: {anotherProject.title} →
              </NextLink>
            </div>
          </div>
        </Container>
      </Section>
    </article>
  );
}
