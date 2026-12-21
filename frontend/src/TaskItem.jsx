import { useState } from 'react'
import { CheckIcon } from './icons'
import { LabelPill } from './labels'

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

// label is the task's label object, or undefined when the task has none
export default function TaskItem({ task, label, onToggle, onOpen }) {
  // True while the task is moving to the other list: the checkbox flips right
  // away and the row fades out, instead of waiting for the server to answer.
  const [leaving, setLeaving] = useState(false)
  const checked = task.completed !== leaving
  const showCompletedAt = task.completed && task.completedAt

  async function handleToggle() {
    setLeaving(true)
    const ok = await onToggle(task)
    if (!ok) setLeaving(false)
  }

  return (
    <li className={`task${checked ? ' done' : ''}${leaving ? ' leaving' : ''}`}>
      <button
        className="check"
        role="checkbox"
        aria-checked={checked}
        aria-label={checked ? 'Mark as open' : 'Mark as completed'}
        onClick={handleToggle}
        disabled={leaving}
      >
        <CheckIcon />
      </button>

      <button className="task-body" onClick={() => onOpen(task)}>
        <span className="task-subject">{task.subject}</span>
        {task.description && <span className="task-description">{task.description}</span>}
        {(label || showCompletedAt) && (
          <span className="task-meta">
            {label && <LabelPill label={label} />}
            {showCompletedAt && <span>Completed {formatDate(task.completedAt)}</span>}
          </span>
        )}
      </button>
    </li>
  )
}
