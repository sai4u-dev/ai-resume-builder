import { describe, it, expect } from 'vitest'
import { DEFAULT_TEMPLATE, getTemplate, RESUME_TEMPLATES } from './resumeTemplates'

describe('resume templates', () => {
  it('exports a non-empty template list', () => {
    expect(RESUME_TEMPLATES.length).toBeGreaterThan(0)
  })

  it('returns a template by id', () => {
    const template = getTemplate('minimal')
    expect(template.id).toBe('minimal')
  })

  it('falls back to the default template for unknown ids', () => {
    expect(getTemplate('does-not-exist')).toEqual(DEFAULT_TEMPLATE)
  })
})
