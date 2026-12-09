import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import Home from './Home'
import { renderWithRouter } from '../test/test-utils'

describe('Home page', () => {
  it('renders hero content and template section', () => {
    renderWithRouter(<Home />)
    expect(screen.getAllByRole('heading', { name: /your story/i }).length).toBeGreaterThan(0)
    expect(screen.getByText(/choose a template/i)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /build your resume/i }).length).toBeGreaterThan(0)
  })
})
