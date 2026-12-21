import { useEffect, useRef, useState } from 'react'
import { ColorPicker, LABEL_COLORS, LabelPill } from './labels'

// Name + color form, used both for a new label and for editing one.
// onSubmit / onDelete may throw; the form then shows an error and stays open.
function LabelForm({ label, onSubmit, onDelete, onCancel }) {
  const [name, setName] = useState(label.name ?? '')
  const [color, setColor] = useState(label.color)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const isNew = label.id == null

  async function run(action) {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch {
      setError('Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    run(() => onSubmit({ name: name.trim(), color }))
  }

  return (
    <form className="label-form" onSubmit={handleSubmit}>
      <input
        className="field"
        aria-label="Label name"
        placeholder={isNew ? 'New label, e.g. Work' : 'Label name'}
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={40}
        autoFocus={!isNew}
      />
      <div className="label-form-row">
        <ColorPicker name={`color-${label.id ?? 'new'}`} value={color} onChange={setColor} />
        <div className="label-form-actions">
          {onDelete && (
            <button type="button" className="btn btn-danger" disabled={busy} onClick={() => run(onDelete)}>
              Delete
            </button>
          )}
          {onCancel && (
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={busy || !name.trim()}>
            {isNew ? 'Add' : 'Save'}
          </button>
        </div>
      </div>
      {error && <p className="dialog-error" role="alert">{error}</p>}
    </form>
  )
}

// Lists all labels; click one to rename, recolor or delete it. New labels are added at the bottom.
export default function LabelsDialog({ labels, onCreate, onUpdate, onDelete, onClose }) {
  const dialog = useRef(null)
  const [editingId, setEditingId] = useState(null)
  // Bumped after adding a label, which remounts (and so empties) the "new label" form
  const [newFormKey, setNewFormKey] = useState(0)

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  const close = () => dialog.current.close()

  // Suggest a color that is not used yet, so new labels are easy to tell apart
  const nextColor = LABEL_COLORS.find((c) => !labels.some((l) => l.color === c.id))?.id ?? LABEL_COLORS[0].id

  return (
    <dialog
      ref={dialog}
      className="dialog"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && close()}
    >
      <div className="dialog-content">
        <h2>Labels</h2>

        {labels.length > 0 && (
          <ul className="label-list">
            {labels.map((label) =>
              editingId === label.id ? (
                <li key={label.id} className="label-row-editing">
                  <LabelForm
                    label={label}
                    onSubmit={async (fields) => {
                      await onUpdate(label.id, fields)
                      setEditingId(null)
                    }}
                    onDelete={async () => {
                      await onDelete(label)
                      setEditingId(null)
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                </li>
              ) : (
                <li key={label.id}>
                  <button className="label-row" onClick={() => setEditingId(label.id)}>
                    <LabelPill label={label} />
                    <span className="label-row-hint">Edit</span>
                  </button>
                </li>
              ),
            )}
          </ul>
        )}

        <LabelForm
          key={newFormKey}
          label={{ color: nextColor }}
          onSubmit={async (fields) => {
            await onCreate(fields)
            setNewFormKey((k) => k + 1)
          }}
        />

        <div className="dialog-actions">
          <button type="button" className="btn btn-ghost" onClick={close}>
            Done
          </button>
        </div>
      </div>
    </dialog>
  )
}
