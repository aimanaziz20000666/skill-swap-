import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import { Avatar, Chip, Empty, ErrorNote } from '../components/ui'

function SwapRow({ swap, children }) {
  const { partner } = swap
  return (
    <li className="flex flex-col gap-4 rounded-3xl border border-line p-5 md:flex-row md:items-center">
      <Link to={`/students/${partner.id}`} className="flex items-center gap-3 md:w-60">
        <Avatar name={partner.name} />
        <span className="min-w-0">
          <span className="block truncate font-display text-lg font-bold">{partner.name}</span>
          <span className="block truncate text-sm text-soft">{partner.department}</span>
        </span>
      </Link>
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span>You learn <Chip kind="learn">{swap.iLearn}</Chip></span>
          <span>You teach <Chip kind="teach">{swap.iTeach}</Chip></span>
        </div>
        {swap.status === 'pending' && swap.note && <p className="mt-2 text-soft">{swap.note}</p>}
      </div>
      <div className="flex gap-2">{children}</div>
    </li>
  )
}

function Section({ title, swaps, children }) {
  if (!swaps.length) return null
  return (
    <section>
      <h2 className="mb-3 text-2xl font-bold">{title}</h2>
      <ul className="space-y-3">{swaps.map((s) => <SwapRow key={s.id} swap={s}>{children(s)}</SwapRow>)}</ul>
    </section>
  )
}

export default function Swaps() {
  const { refreshRequests } = useAuth()
  const navigate = useNavigate()
  const [swaps, setSwaps] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const load = useCallback(() => api('/swaps').then((d) => setSwaps(d.swaps)).catch((e) => setError(e.message)), [])
  useEffect(() => { load() }, [load])

  async function answer(id, status) {
    setBusy(true)
    setError('')
    try {
      await api(`/swaps/${id}`, { method: 'PATCH', body: { status } })
      refreshRequests()
      if (status === 'accepted') return navigate(`/swaps/${id}`)
    } catch (e) {
      setError(e.message)
    }
    await load()
    setBusy(false)
  }
  const by = (status, sent) => (swaps ?? []).filter((s) => s.status === status && (sent === undefined || s.sentByMe === sent))
  return (
    <div className="wrap space-y-10 py-10">
      <h1 className="text-4xl font-bold">My swaps</h1>
      <ErrorNote>{error}</ErrorNote>
      <Section title="Waiting for your answer" swaps={by('pending', false)}>
        {(s) => (
          <>
            <button className="btn btn-main" disabled={busy} onClick={() => answer(s.id, 'accepted')}>Accept</button>
            <button className="btn btn-line" disabled={busy} onClick={() => answer(s.id, 'declined')}>Decline</button>
          </>
        )}
      </Section>
      <Section title="Active" swaps={by('accepted')}>
        {(s) => <Link to={`/swaps/${s.id}`} className="btn btn-main"><MessageCircle className="size-4" /> Open chat</Link>}
      </Section>
      <Section title="Sent by you" swaps={by('pending', true)}>
        {(s) => <button className="btn btn-line" disabled={busy} onClick={() => answer(s.id, 'cancelled')}>Cancel request</button>}
      </Section>
      {swaps?.length === 0 && (
        <Empty title="No swaps yet">
          Find someone who teaches what you want to learn.
          <div><Link to="/discover" className="btn btn-main mt-5">Find students</Link></div>
        </Empty>
      )}
    </div>
  )
}
