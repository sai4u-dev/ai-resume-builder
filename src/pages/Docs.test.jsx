import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Docs from './Docs'
import { renderWithRouter } from '../test/test-utils'

describe('Docs page', () => {
  it('renders getting started content and switches sections', async () => {
    const user = userEvent.setup()
    renderWithRouter(<Docs />)

    expect(screen.getByRole('heading', { name: /getting started/i })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /configuration/i }))
    expect(screen.getByRole('heading', { name: /configuration/i })).toBeInTheDocument()
    expect(screen.getAllByText(/VITE_API_BASE/i).length).toBeGreaterThan(0)
  })
})
