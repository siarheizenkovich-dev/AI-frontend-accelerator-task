import { SESSION_STATUSES } from './types'
import type { SessionStatus } from './types'

export type SessionFilterValue = 'All' | SessionStatus

interface SessionFilterProps {
  value: SessionFilterValue
  onChange: (value: SessionFilterValue) => void
}

export function SessionFilter({ value, onChange }: SessionFilterProps) {
  return (
    <label>
      Status{' '}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as SessionFilterValue)}
      >
        <option value="All">All</option>
        {SESSION_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
    </label>
  )
}
