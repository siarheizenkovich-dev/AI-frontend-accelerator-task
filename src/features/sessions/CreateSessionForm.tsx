import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { createSession } from './sessionsApi'
import type { Session } from './types'
import { validateSessionForm } from './validation'
import type { SessionFormErrors } from './validation'

interface CreateSessionFormProps {
  onCreated: (session: Session) => void
}

export function CreateSessionForm({ onCreated }: CreateSessionFormProps) {
  const [title, setTitle] = useState('')
  const [startsAt, setStartsAt] = useState('')
  const [errors, setErrors] = useState<SessionFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current) return

    const validationErrors = validateSessionForm({ title, startsAt })
    setErrors(validationErrors)
    setSubmitError(null)
    if (validationErrors.title || validationErrors.startsAt) return

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      const created = await createSession({
        title: title.trim(),
        startsAt: new Date(startsAt).toISOString(),
      })
      onCreated(created)
    } catch {
      setSubmitError('Could not create session. Try again.')
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <form className="session-form" onSubmit={handleSubmit} noValidate>
      <label>
        Title
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
      </label>
      {errors.title ? (
        <p id="title-error" className="session-error">
          {errors.title}
        </p>
      ) : null}

      <label>
        Date and time
        <input
          type="datetime-local"
          value={startsAt}
          onChange={(event) => setStartsAt(event.target.value)}
          aria-invalid={errors.startsAt ? true : undefined}
          aria-describedby={errors.startsAt ? 'starts-at-error' : undefined}
        />
      </label>
      {errors.startsAt ? (
        <p id="starts-at-error" className="session-error">
          {errors.startsAt}
        </p>
      ) : null}

      {submitError ? (
        <p role="alert" className="session-error">
          {submitError}
        </p>
      ) : null}

      <button type="submit" disabled={isSubmitting}>
        Save session
      </button>
    </form>
  )
}
