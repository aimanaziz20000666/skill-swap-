import { useState } from 'react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import { ErrorNote } from './ui'

function Choice({ legend, name, options, matches, value, onChange, kind }) {
  const on = kind === 'teach' ? 'has-checked:border-teach has-checked:bg-teach has-checked:text-white' : 'has-checked:border-learn has-checked:bg-learn'
  return (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((s) => (
          <label key={s} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line px-4 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teach ${on}`}>
            <input type="radio" name={name} className="sr-only" checked={value === s} onChange={() => onChange(s)} />
            {s}
            {matches.includes(s) && <span className="text-xs font-normal">match</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default function RequestForm({ student, onSent }) {
  const { user } = useAuth()
  const { canTeachMe, canLearnFromMe } = student.match
  const mine = user.teaches.filter((s) => canLearnFromMe.includes(s))
  const [want, setWant] = useState(canTeachMe[0] ?? student.teaches[0])
  const [offer, setOffer] = useState(mine[0] ?? user.teaches[0])
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { swap } = await api('/swaps', { method: 'POST', body: { to: student.id, want, offer, note } })
      onSent(swap)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  const first = student.name.split(' ')[0]
  return (
    <form onSubmit={submit} className="space-y-6">
      <Choice legend={`${first} teaches me`} name="want" kind="learn" options={student.teaches} matches={canTeachMe} value={want} onChange={setWant} />
      <Choice legend={`I teach ${first}`} name="offer" kind="teach" options={user.teaches} matches={mine} value={offer} onChange={setOffer} />
      <div>
        <label htmlFor="note" className="label">Message (optional)</label>
        <textarea id="note" className="field" rows={3} maxLength={300} placeholder={`Hi ${first}, can we meet this week?`} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <ErrorNote>{error}</ErrorNote>
      <button className="btn btn-main w-full" disabled={busy}>{busy ? 'Sending...' : 'Send swap request'}</button>
    </form>
  )
}
