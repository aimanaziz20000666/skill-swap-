import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { ErrorNote } from '../components/ui'

const DEMO = { email: 'ayesha@demo.college', password: 'demo1234' }

export default function Login() {
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function go(body) {
    setBusy(true)
    setError('')
    try {
      await login(body)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return (
    <div className="wrap max-w-md py-14">
      <h1 className="text-4xl font-bold">Welcome back</h1>
      <form className="mt-8 space-y-4" onSubmit={(e) => { e.preventDefault(); go(form) }}>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" required autoComplete="email" className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" type="password" required autoComplete="current-password" className="field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <ErrorNote>{error}</ErrorNote>
        <button className="btn btn-main w-full" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
      </form>
      <button className="btn btn-line mt-3 w-full" disabled={busy} onClick={() => go(DEMO)}>Use the demo account</button>
      <p className="mt-6 text-soft">New here? <Link to="/signup" className="font-semibold text-teach underline">Create an account</Link></p>
    </div>
  )
}
