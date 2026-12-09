import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import NavBar from './NavBar'
import { renderWithRouter } from '../test/test-utils'

describe('NavBar', () => {
  it('renders main navigation links', () => {
    renderWithRouter(<NavBar />)
    expect(screen.getAllByRole('link', { name: /^home$/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /^dashboard$/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /^editor$/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /^docs$/i }).length).toBeGreaterThan(0)
  })

  it('renders the open editor action', () => {
    renderWithRouter(<NavBar />)
    expect(screen.getAllByRole('button', { name: /open editor/i }).length).toBeGreaterThan(0)
  })
})
