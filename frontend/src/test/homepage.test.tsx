import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import { initI18n } from '../lib/i18n'
import { HomePage } from '../pages/HomePage'

describe('HomePage', () => {
  beforeAll(() => {
    initI18n()
  })

  it('renders hero text', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(screen.getByText('Aethos_io — A Living Office of AI Agents')).toBeInTheDocument()
  })
})
