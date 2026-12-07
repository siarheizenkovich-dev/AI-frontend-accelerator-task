export interface SessionFormValues {
  title: string
  startsAt: string
}

export interface SessionFormErrors {
  title?: string
  startsAt?: string
}

export const TITLE_ERROR = 'Title must be between 3 and 80 characters'
export const DATE_REQUIRED_ERROR = 'Date and time are required'
export const DATE_FUTURE_ERROR = 'Date and time must be in the future'

export function validateSessionForm(
  { title, startsAt }: SessionFormValues,
  now: Date = new Date(),
): SessionFormErrors {
  const errors: SessionFormErrors = {}

  const trimmedLength = title.trim().length
  if (trimmedLength < 3 || trimmedLength > 80) {
    errors.title = TITLE_ERROR
  }

  if (startsAt === '') {
    errors.startsAt = DATE_REQUIRED_ERROR
  } else if (new Date(startsAt).getTime() <= now.getTime()) {
    errors.startsAt = DATE_FUTURE_ERROR
  }

  return errors
}
