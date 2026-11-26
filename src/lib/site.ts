import { assetPath } from './paths';

/**
 * Single source of truth for portfolio constants and contact information.
 * As required by hard rules: EMAIL is centralized here.
 */
export const EMAIL = 'harsh.h.thanki@gmail.com';

export const SITE = {
  name: 'Harsh Thanki',
  title: 'Harsh Thanki | Software engineer · AI systems',
  role: 'Software engineer · AI systems',
  location: 'Ahmedabad, India',
  description:
    'ERP, voice orders, finance and security. I connect models to messy systems, then build the fallbacks, monitoring and tests that keep them running.',
  url: 'https://harshthanki-codes.github.io/Portfolio_Website',
  basePath: '/Portfolio_Website',
  github: 'https://github.com/harshthanki-codes',
  linkedin: 'https://www.linkedin.com/in/harsh-thanki-60ba41317/',
  resumePdf: assetPath('/Harsh_Thanki_Resume.pdf'),
} as const;
