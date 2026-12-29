import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { AboutFields, SkillFields } from '../components/ProfileFields'
import { ErrorNote } from '../components/ui'

const EMPTY = { name: '', email: '', password: '', department: '', semester: 1, bio: '', availability: '', teaches: [], learns: [] }

export default function Signup() {
  const { signup } = useAuth()
  const [form, setForm] = useState(EMPTY)
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (step === 1) return setStep(2)
    setBusy(true)
    try {
      await signup(form)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return (
    <div className="wrap max-w-xl py-12">
      <p className="text-sm text-soft">Step {step} of 2</p>
      <h1 className="mt-1 text-4xl font-bold">{step === 1 ? 'Create your account' : 'What do you know?'}</h1>
      <form className="mt-8 space-y-6" onSubmit={submit}>
        {step === 1 ? (
          <>
            <AboutFields form={form} set={set} />
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" type="email" required autoComplete="email" className="field" value={form.email} onChange={(e) => set({ email: e.target.value })} />
            </div>
            <div>
              <label htmlFor="password" className="label">Password (at least 6 characters)</label>
              <input id="password" type="password" required minLength={6} autoComplete="new-password" className="field" value={form.password} onChange={(e) => set({ password: e.target.value })} />
            </div>
          </>
        ) : (
          <SkillFields form={form} set={set} />
        )}
        <ErrorNote>{error}</ErrorNote>
        <div className="flex gap-3">
          {step === 2 && <button type="button" className="btn btn-line" onClick={() => { setError(''); setStep(1) }}>Back</button>}
          <button className="btn btn-main flex-1" disabled={busy}>{step === 1 ? 'Next: your skills' : busy ? 'Creating...' : 'Create account'}</button>
        </div>
      </form>
      <p className="mt-6 text-soft">Already joined? <Link to="/login" className="font-semibold text-teach underline">Log in</Link></p>
    </div>
  )
}
