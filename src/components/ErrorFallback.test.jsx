import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ErrorFallback from './ErrorFallback'

describe('ErrorFallback', () => {
  it('renders error message and calls reset on home action', async () => {
    const reset = vi.fn()
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <ErrorFallback resetErrorBoundary={reset} />
      </MemoryRouter>,
    )

    expect(screen.getByText(/an unexpected/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /back to home/i }))
    expect(reset).toHaveBeenCalled()
  })
})
