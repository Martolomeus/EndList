import { PlusIcon, TagIcon } from './icons'

// A row of chips above the task list: "All" plus one chip per label.
// value is the selected label id, or null for all tasks.
export default function LabelFilter({ labels, value, onChange, onManage }) {
  if (labels.length === 0) {
    return (
      <div className="filter-bar">
        <button className="chip chip-quiet" onClick={onManage}>
          <PlusIcon className="chip-icon" />
          New label
        </button>
      </div>
    )
  }

  return (
    <div className="filter-bar">
      <div className="filter-chips" role="group" aria-label="Filter by label">
        <button className="chip" aria-pressed={value == null} onClick={() => onChange(null)}>
          All
        </button>
        {labels.map((label) => (
          <button
            key={label.id}
            className="chip"
            data-color={label.color}
            aria-pressed={value === label.id}
            onClick={() => onChange(value === label.id ? null : label.id)}
          >
            <span className="chip-dot" />
            {label.name}
          </button>
        ))}
      </div>

      <button className="chip chip-quiet" onClick={onManage} aria-label="Manage labels" title="Manage labels">
        <TagIcon className="chip-icon" />
        <span className="chip-manage-text">Labels</span>
      </button>
    </div>
  )
}
