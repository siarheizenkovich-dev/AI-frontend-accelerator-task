import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../../mocks/server'
import { SessionsPage } from './SessionsPage'

describe('SessionsPage list', () => {
  it('shows loading, then the sessions with title, status and start time', async () => {
    render(<SessionsPage />)

    expect(screen.getByText('Loading sessions…')).toBeInTheDocument()

    const items = await screen.findAllByRole('listitem')
    expect(screen.queryByText('Loading sessions…')).not.toBeInTheDocument()
    expect(items).toHaveLength(3)

    const first = within(items[0])
    expect(first.getByText('React fundamentals')).toBeInTheDocument()
    expect(first.getByText('Planned')).toBeInTheDocument()
    expect(first.getByText(new Date('2030-01-15T09:00:00.000Z').toLocaleString())).toBeInTheDocument()
  })

  it('does not render the Vite template content', async () => {
    render(<SessionsPage />)
    await screen.findAllByRole('listitem')
    expect(screen.queryByText(/Count is/)).not.toBeInTheDocument()
    expect(screen.queryByText('Get started')).not.toBeInTheDocument()
  })

  it('shows a plain error with Retry and recovers on retry', async () => {
    server.use(http.get('/api/sessions', () => new HttpResponse(null, { status: 500 })))
    const user = userEvent.setup()

    render(<SessionsPage />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Could not load sessions.')
    expect(alert).not.toHaveTextContent('500')
    expect(screen.queryByRole('list')).not.toBeInTheDocument()

    server.use(
      http.get('/api/sessions', async () => {
        await delay(100)
        return HttpResponse.json([
          { id: 'a', title: 'Alpha', status: 'Planned', startsAt: '2030-01-01T10:00:00.000Z' },
          { id: 'b', title: 'Bravo', status: 'Completed', startsAt: '2024-01-01T10:00:00.000Z' },
          { id: 'c', title: 'Charlie', status: 'Cancelled', startsAt: '2024-02-01T10:00:00.000Z' },
        ])
      }),
    )
    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(screen.getByText('Loading sessions…')).toBeInTheDocument()
    expect(await screen.findAllByRole('listitem')).toHaveLength(3)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('SessionsPage filter', () => {
  it('defaults to All and filters by a single status without refetching', async () => {
    let getCalls = 0
    server.use(
      http.get('/api/sessions', () => {
        getCalls += 1
        return HttpResponse.json([
          { id: 'a', title: 'Alpha', status: 'Planned', startsAt: '2030-01-01T10:00:00.000Z' },
          { id: 'b', title: 'Bravo', status: 'Completed', startsAt: '2024-01-01T10:00:00.000Z' },
        ])
      }),
    )
    const user = userEvent.setup()
    render(<SessionsPage />)

    const select = await screen.findByRole('combobox', { name: 'Status' })
    expect(select).toHaveValue('All')
    expect(screen.getAllByRole('listitem')).toHaveLength(2)

    await user.selectOptions(select, 'Completed')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Bravo')).toBeInTheDocument()
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument()

    await user.selectOptions(select, 'All')
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(getCalls).toBe(1)
  })

  it('offers exactly All and the three statuses', async () => {
    render(<SessionsPage />)
    const select = await screen.findByRole('combobox', { name: 'Status' })
    const options = within(select).getAllByRole('option').map((option) => option.textContent)
    expect(options).toEqual(['All', 'Planned', 'Completed', 'Cancelled'])
  })
})

function localDateTime(offsetDays: number): string {
  const date = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

async function openForm(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'Create session' }))
}

describe('SessionsPage create session', () => {
  it('opens a form with title and date/time fields', async () => {
    const user = userEvent.setup()
    render(<SessionsPage />)
    await openForm(user)

    expect(screen.getByLabelText('Title')).toBeInTheDocument()
    expect(screen.getByLabelText('Date and time')).toBeInTheDocument()
  })

  it('shows validation messages and sends no request for invalid input', async () => {
    let postCalls = 0
    server.use(
      http.post('/api/sessions', () => {
        postCalls += 1
        return new HttpResponse(null, { status: 500 })
      }),
    )
    const user = userEvent.setup()
    render(<SessionsPage />)
    await openForm(user)

    await user.type(screen.getByLabelText('Title'), 'ab')
    await user.click(screen.getByRole('button', { name: 'Save session' }))
    expect(screen.getByText('Title must be between 3 and 80 characters')).toBeInTheDocument()
    expect(screen.getByText('Date and time are required')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Date and time'), {
      target: { value: '2000-01-01T10:00' },
    })
    await user.click(screen.getByRole('button', { name: 'Save session' }))
    expect(screen.getByText('Date and time must be in the future')).toBeInTheDocument()
    expect(postCalls).toBe(0)
  })

  it('creates a session with a trimmed title and adds it to the list without refetching', async () => {
    let getCalls = 0
    let body: unknown
    server.use(
      http.get('/api/sessions', () => {
        getCalls += 1
        return HttpResponse.json([])
      }),
      http.post('/api/sessions', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json(
          { id: 'new', title: 'Brand new', status: 'Planned', startsAt: '2031-01-01T10:00:00.000Z' },
          { status: 201 },
        )
      }),
    )
    const user = userEvent.setup()
    render(<SessionsPage />)
    await openForm(user)

    await user.type(screen.getByLabelText('Title'), '  Brand new  ')
    const when = localDateTime(1)
    fireEvent.change(screen.getByLabelText('Date and time'), {
      target: { value: when },
    })
    await user.click(screen.getByRole('button', { name: 'Save session' }))

    const item = await screen.findByRole('listitem')
    expect(within(item).getByText('Brand new')).toBeInTheDocument()
    expect(within(item).getByText('Planned')).toBeInTheDocument()
    expect(body).toEqual({ title: 'Brand new', startsAt: new Date(when).toISOString() })
    expect(screen.queryByLabelText('Title')).not.toBeInTheDocument()
    expect(getCalls).toBe(1)
  })

  it('sends one request and disables the button while pending', async () => {
    let postCalls = 0
    server.use(
      http.post('/api/sessions', async () => {
        postCalls += 1
        await delay(100)
        return HttpResponse.json(
          { id: 'new', title: 'Once only', status: 'Planned', startsAt: '2031-01-01T10:00:00.000Z' },
          { status: 201 },
        )
      }),
    )
    const user = userEvent.setup()
    render(<SessionsPage />)
    await openForm(user)

    await user.type(screen.getByLabelText('Title'), 'Once only')
    fireEvent.change(screen.getByLabelText('Date and time'), {
      target: { value: localDateTime(1) },
    })
    const button = screen.getByRole('button', { name: 'Save session' })
    const form = button.closest('form')!
    fireEvent.submit(form)
    fireEvent.submit(form)

    expect(button).toBeDisabled()
    expect(await screen.findByText('Once only')).toBeInTheDocument()
    expect(postCalls).toBe(1)
  })

  it('hides a created session that does not match the active filter until the filter changes', async () => {
    const user = userEvent.setup()
    render(<SessionsPage />)

    await user.selectOptions(await screen.findByRole('combobox', { name: 'Status' }), 'Completed')
    await openForm(user)
    await user.type(screen.getByLabelText('Title'), 'Hidden for now')
    fireEvent.change(screen.getByLabelText('Date and time'), {
      target: { value: localDateTime(1) },
    })
    await user.click(screen.getByRole('button', { name: 'Save session' }))

    await screen.findByRole('button', { name: 'Create session' })
    expect(screen.queryByText('Hidden for now')).not.toBeInTheDocument()

    await user.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'All')
    expect(screen.getByText('Hidden for now')).toBeInTheDocument()
  })

  it('keeps the input and list when creation fails', async () => {
    server.use(http.post('/api/sessions', () => new HttpResponse(null, { status: 500 })))
    const user = userEvent.setup()
    render(<SessionsPage />)
    await openForm(user)

    await user.type(screen.getByLabelText('Title'), 'Will fail')
    const when = localDateTime(1)
    fireEvent.change(screen.getByLabelText('Date and time'), { target: { value: when } })
    await user.click(screen.getByRole('button', { name: 'Save session' }))

    expect(await screen.findByText('Could not create session. Try again.')).toBeInTheDocument()
    expect(screen.getByLabelText('Title')).toHaveValue('Will fail')
    expect(screen.getByLabelText('Date and time')).toHaveValue(when)
    expect(screen.getByRole('button', { name: 'Save session' })).toBeEnabled()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })
})
