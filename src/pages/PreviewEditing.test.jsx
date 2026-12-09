import { describe, it, expect, beforeEach, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ResumeBuilder from './PreviewEditing'
import { renderWithRouter } from '../test/test-utils'

vi.mock('../lib/api', () => ({
  api: {
    enhance: vi.fn().mockResolvedValue({ result: 'Improved summary text' }),
  },
}))

describe('ResumeBuilder page', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders editor and preview', () => {
    renderWithRouter(<ResumeBuilder />)
    expect(screen.getByText(/live preview/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /download/i })).toBeInTheDocument()
    expect(screen.getAllByText(/ats score/i).length).toBeGreaterThan(0)
  })

  it('updates resume name from personal form', async () => {
    const user = userEvent.setup()
    renderWithRouter(<ResumeBuilder />)

    const firstNameInput = screen.getByLabelText(/first name/i)
    await user.clear(firstNameInput)
    await user.type(firstNameInput, 'Jordan')

    expect(screen.getAllByText(/jordan/i).length).toBeGreaterThan(0)
  })

  it('switches to design tab and shows templates', async () => {
    const user = userEvent.setup()
    renderWithRouter(<ResumeBuilder />)

    await user.click(screen.getByRole('button', { name: /design/i }))
    expect(screen.getByText(/resume templates/i)).toBeInTheDocument()
  })
})
