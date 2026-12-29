import { useState } from 'react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import { AboutFields, SkillFields } from '../components/ProfileFields'
import { Avatar, ErrorNote } from '../components/ui'

export default function Profile() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState(user)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const set = (patch) => { setSaved(false); setForm((f) => ({ ...f, ...patch })) }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const d = await api('/auth/me', { method: 'PUT', body: form })
      setUser(d.user)
      setForm(d.user)
      setSaved(true)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }
  return (
    <div className="wrap max-w-2xl py-10">
      <div className="flex items-center gap-4">
        <Avatar name={user.name} className="size-16 text-xl" />
        <div><h1 className="text-3xl font-bold">Your profile</h1><p className="text-soft">{user.email}</p></div>
      </div>
      <form onSubmit={submit} className="mt-8 space-y-6">
        <AboutFields form={form} set={set} />
        <SkillFields form={form} set={set} />
        <ErrorNote>{error}</ErrorNote>
        <div className="flex items-center gap-4">
          <button className="btn btn-main" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button>
          <span role="status" className="text-soft">{saved && 'Saved'}</span>
        </div>
      </form>
    </div>
  )
}
