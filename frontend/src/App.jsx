import { useEffect, useState } from 'react'
import { api, labelApi } from './api'
import { CheckIcon } from './icons'
import { sortLabels } from './labels'
import TopBar from './TopBar'
import TaskItem from './TaskItem'
import TaskDialog from './TaskDialog'
import LabelFilter from './LabelFilter'
import LabelsDialog from './LabelsDialog'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export default function App() {
  const [tasks, setTasks] = useState([])
  const [labels, setLabels] = useState([]) // kept sorted by name
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'failed'
  const [view, setView] = useState('open') // 'open' | 'completed'
  const [labelFilter, setLabelFilter] = useState(null) // null = all tasks, otherwise a label id
  const [editing, setEditing] = useState(null) // null = dialog closed, {} = new task, task = edit
  const [managingLabels, setManagingLabels] = useState(false)
  const [error, setError] = useState(null)

  function load() {
    setStatus('loading')
    Promise.all([api.list(), labelApi.list()])
      .then(([taskData, labelData]) => {
        setTasks(taskData)
        setLabels(sortLabels(labelData))
        setStatus('ready')
      })
      .catch(() => setStatus('failed'))
  }

  useEffect(load, [])

  // Swap a task in the list for the version the server returned
  const replace = (updated) => setTasks((all) => all.map((t) => (t.id === updated.id ? updated : t)))

  // Returns true on success, so the row can undo its animation when it fails
  async function toggle(task) {
    setError(null)
    try {
      const request = task.completed ? api.uncomplete(task.id) : api.complete(task.id)
      // Wait a moment so the check animation finishes before the task moves lists
      const [updated] = await Promise.all([request, sleep(300)])
      replace(updated)
      return true
    } catch {
      setError('Could not update the task. Please try again.')
      return false
    }
  }

  // save and remove are called from the dialog, which shows its own error if they throw
  async function save(fields) {
    if (editing.id == null) {
      const created = await api.create(fields)
      setTasks((all) => [...all, created])
      setView('open')
    } else {
      replace(await api.update(editing.id, fields))
    }
  }

  async function remove(task) {
    await api.remove(task.id)
    setTasks((all) => all.filter((t) => t.id !== task.id))
  }

  // Label changes, called from the labels dialog (which also shows its own errors)
  async function createLabel(fields) {
    const created = await labelApi.create(fields)
    setLabels((all) => sortLabels([...all, created]))
  }

  async function updateLabel(id, fields) {
    const updated = await labelApi.update(id, fields)
    setLabels((all) => sortLabels(all.map((l) => (l.id === id ? updated : l))))
  }

  async function deleteLabel(label) {
    await labelApi.remove(label.id)
    setLabels((all) => all.filter((l) => l.id !== label.id))
    // The database clears label_id on those tasks (ON DELETE SET NULL); do the same here
    setTasks((all) => all.map((t) => (t.labelId === label.id ? { ...t, labelId: null } : t)))
    setLabelFilter((current) => (current === label.id ? null : current))
  }

  const labelsById = new Map(labels.map((l) => [l.id, l]))
  const activeLabel = labelsById.get(labelFilter)

  // Newest open tasks first, most recently completed tasks first
  const filtered = labelFilter == null ? tasks : tasks.filter((t) => t.labelId === labelFilter)
  const open = filtered.filter((t) => !t.completed).sort((a, b) => b.id - a.id)
  const completed = filtered
    .filter((t) => t.completed)
    .sort((a, b) => Date.parse(b.completedAt ?? 0) - Date.parse(a.completedAt ?? 0))
  const visible = view === 'open' ? open : completed

  return (
    <>
      <TopBar
        view={view}
        counts={{ open: open.length, completed: completed.length }}
        onViewChange={setView}
        // With a label filter on, a new task gets that label, so it shows up in the filtered list
        onAdd={() => setEditing({ labelId: labelFilter })}
      />

      <main className="container">
        {error && (
          <div className="banner" role="alert">
            <span>{error}</span>
            <button onClick={() => setError(null)} aria-label="Dismiss">×</button>
          </div>
        )}

        {status === 'loading' && <p className="loading">Loading tasks…</p>}

        {status === 'failed' && (
          <div className="empty">
            <h2>Could not load tasks</h2>
            <p>Check that the backend is running, then try again.</p>
            <button className="btn btn-ghost" onClick={load}>Retry</button>
          </div>
        )}

        {status === 'ready' && (
          <LabelFilter
            labels={labels}
            value={labelFilter}
            onChange={setLabelFilter}
            onManage={() => setManagingLabels(true)}
          />
        )}

        {status === 'ready' && visible.length === 0 && (
          <div className="empty">
            <div className="empty-icon"><CheckIcon /></div>
            {activeLabel ? (
              <>
                <h2>No {view} tasks labeled {activeLabel.name}</h2>
                <p>{view === 'open' ? 'Add one with the + button.' : 'Completed tasks with this label show up here.'}</p>
              </>
            ) : (
              <>
                <h2>{view === 'open' ? 'All clear' : 'Nothing completed yet'}</h2>
                <p>{view === 'open' ? 'Add a task with the + button.' : 'Tasks you check off will show up here.'}</p>
              </>
            )}
          </div>
        )}

        {status === 'ready' && visible.length > 0 && (
          <ul className="task-list">
            {visible.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                label={labelsById.get(task.labelId)}
                onToggle={toggle}
                onOpen={setEditing}
              />
            ))}
          </ul>
        )}
      </main>

      {editing && (
        <TaskDialog
          task={editing}
          labels={labels}
          onSave={save}
          onDelete={remove}
          onClose={() => setEditing(null)}
        />
      )}

      {managingLabels && (
        <LabelsDialog
          labels={labels}
          onCreate={createLabel}
          onUpdate={updateLabel}
          onDelete={deleteLabel}
          onClose={() => setManagingLabels(false)}
        />
      )}
    </>
  )
}
