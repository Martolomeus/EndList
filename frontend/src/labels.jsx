// The colors a label can have. The ids match the backend (ck_lbl_color in V2);
// the actual color values live in styles.css, so they can change for dark mode.
export const LABEL_COLORS = [
  { id: 'BLUE', name: 'Blue' },
  { id: 'GREEN', name: 'Green' },
  { id: 'YELLOW', name: 'Yellow' },
  { id: 'RED', name: 'Red' },
]

export const sortLabels = (labels) => [...labels].sort((a, b) => a.name.localeCompare(b.name))

export function LabelPill({ label }) {
  return (
    <span className="label-pill" data-color={label.color} title={label.name}>
      <span className="label-pill-name">{label.name}</span>
    </span>
  )
}

// A row of round color swatches. Real radio inputs, so keyboard and screen readers work.
export function ColorPicker({ name, value, onChange }) {
  return (
    <div className="swatches" role="radiogroup" aria-label="Color">
      {LABEL_COLORS.map((color) => (
        <label key={color.id} className="swatch" data-color={color.id} title={color.name}>
          <input
            type="radio"
            name={name}
            value={color.id}
            checked={value === color.id}
            onChange={() => onChange(color.id)}
            aria-label={color.name}
          />
        </label>
      ))}
    </div>
  )
}
