import { describe, it, expect } from 'vitest'
import { computeAtsScore, computeJobMatch, extractKeywords, resumeToText } from './resumeScoring'

const baseResume = {
  firstName: 'Alex',
  lastName: 'Morgan',
  title: 'Product Designer',
  email: 'alex@example.com',
  phone: '555-1234',
  location: 'San Francisco, CA',
  summary:
    'Product designer with experience building accessible products and leading cross-functional teams to ship measurable outcomes.',
  skills: 'Figma, Prototyping, Design Systems, User Research',
  experience: [
    {
      company: 'Acme',
      role: 'Designer',
      description:
        'Led redesign that improved conversion by 20%\nBuilt a design system used by 4 teams',
    },
    {
      company: 'Beta',
      role: 'Junior Designer',
      description: 'Shipped onboarding flow for 10000 users',
    },
  ],
  education: [{ institution: 'State University', degree: 'BFA', field: 'Design' }],
  projects: [{ name: 'Portfolio', description: 'Built a personal site', tech: 'React, Tailwind' }],
}

describe('resume scoring utils', () => {
  it('builds searchable resume text', () => {
    const text = resumeToText(baseResume)
    expect(text).toContain('alex')
    expect(text).toContain('figma')
    expect(text).toContain('portfolio')
  })

  it('returns an ATS score with breakdown', () => {
    const result = computeAtsScore(baseResume)
    expect(result.score).toBeGreaterThanOrEqual(35)
    expect(result.score).toBeLessThanOrEqual(98)
    expect(result.breakdown).toHaveLength(4)
    expect(result.quantified).toBeGreaterThan(0)
  })

  it('penalizes missing contact details', () => {
    const full = computeAtsScore(baseResume)
    const missing = computeAtsScore({ ...baseResume, email: '', phone: '', location: '' })
    expect(missing.score).toBeLessThan(full.score)
  })

  it('extracts keywords from a job description', () => {
    const keywords = extractKeywords(
      'Looking for a React developer with React, TypeScript, accessibility, and testing experience.',
    )
    expect(keywords).toContain('react')
    expect(keywords).toContain('typescript')
    expect(keywords).toContain('accessibility')
  })

  it('computes a job match percentage', () => {
    const result = computeJobMatch(
      baseResume,
      'Looking for Figma, prototyping, accessibility, and stakeholder management skills.',
    )
    expect(result.pct).toBeGreaterThan(0)
    expect(result.matched).toContain('figma')
    expect(result.missing).toContain('stakeholder')
  })

  it('handles empty job descriptions', () => {
    const result = computeJobMatch(baseResume, '')
    expect(result.pct).toBe(0)
    expect(result.matched).toEqual([])
  })
})
