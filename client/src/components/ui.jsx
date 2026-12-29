import { useId, useState } from 'react'
import { AlertCircle, Plus, X } from 'lucide-react'

const COLOURS = ['#2443e8', '#0f766e', '#b4235a', '#7a4a12', '#14172b', '#b8480a', '#1f6f3f', '#6b2fa0']

export function Avatar({ name, className = 'size-12 text-base' }) {
  const sum = [...name].reduce((n, c) => n + c.charCodeAt(0), 0)
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: COLOURS[sum % COLOURS.length] }}
      className={`grid shrink-0 place-items-center rounded-2xl font-display font-bold text-white ${className}`}
    >
      {initials}
    </span>
  )
}

// kind: "teach" (blue) or "learn" (orange). A solid chip marks a skill that matches yours.
export function Chip({ kind, solid, children }) {
  const style = {
    teach: solid ? 'bg-teach text-white' : 'bg-teach-tint text-teach-dark',
    learn: solid ? 'bg-learn text-ink' : 'bg-learn-tint text-learn-dark',
  }[kind]
  return <span className={`inline-block rounded-lg px-2.5 py-1 text-sm font-medium ${style}`}>{children}</span>
}

export function SkillRow({ title, kind, skills, matches = [] }) {
  return (
    <div>
      <p className="mb-1.5 text-sm text-soft">{title}</p>
      <div className="flex flex-wrap gap-1.5">
        {skills.map((s) => <Chip key={s} kind={kind} solid={matches.includes(s)}>{s}</Chip>)}
      </div>
    </div>
  )
}

export function ErrorNote({ children }) {
  if (!children) return null
  return (
    <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
      <AlertCircle className="mt-0.5 size-4 shrink-0" /> {children}
    </p>
  )
}

export function Empty({ title, children }) {
  return (
    <div className="rounded-3xl border border-dashed border-line px-6 py-14 text-center">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mx-auto mt-2 max-w-md text-soft">{children}</div>
    </div>
  )
}

// Pick from suggestions or type a new skill.
export function SkillPicker({ label, kind, value, onChange, suggestions }) {
  const id = useId()
  const [text, setText] = useState('')
  const taken = (s) => value.some((v) => v.toLowerCase() === s.toLowerCase())
  const full = value.length >= 8
  const add = (s) => {
    const skill = s.trim()
    if (skill && !taken(skill) && !full) onChange([...value, skill])
    setText('')
  }
  const options = suggestions
    .filter((s) => !taken(s) && s.toLowerCase().includes(text.trim().toLowerCase()))
    .slice(0, 8)

  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {value.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {value.map((s) => (
            <button
              key={s}
              type="button"
              aria-label={`Remove ${s}`}
              onClick={() => onChange(value.filter((v) => v !== s))}
              className={`flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium ${kind === 'teach' ? 'bg-teach text-white' : 'bg-learn text-ink'}`}
            >
              {s} <X className="size-3.5" />
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <input
          id={id}
          className="field"
          value={text}
          maxLength={40}
          disabled={full}
          placeholder={full ? 'You have added the maximum of 8' : 'Type a skill or pick one below'}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add(text)
            }
          }}
        />
        <button type="button" className="btn btn-line" disabled={!text.trim() || full} onClick={() => add(text)}>Add</button>
      </div>
      {!full && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {options.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="flex min-h-9 items-center gap-1 rounded-lg border border-line px-2.5 text-sm hover:border-ink"
            >
              <Plus className="size-3.5 text-soft" /> {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
