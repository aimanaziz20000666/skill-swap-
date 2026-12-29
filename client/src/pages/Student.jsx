import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock } from 'lucide-react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import RequestForm from '../components/RequestForm'
import { Avatar, ErrorNote, SkillRow } from '../components/ui'

export default function Student() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [s, setS] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    setS(null)
    api(`/students/${id}`).then((d) => setS(d.student)).catch((e) => setError(e.message))
  }, [id])

  if (!s) return <div className="wrap py-10"><ErrorNote>{error}</ErrorNote></div>
  const first = s.name.split(' ')[0]
  return (
    <div className="wrap py-8">
      <Link to="/discover" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-soft hover:text-ink"><ArrowLeft className="size-4" /> All students</Link>
      <div className="mt-4 grid items-start gap-10 lg:grid-cols-[1fr_26rem]">
        <div className="space-y-7">
          <div className="flex items-center gap-5">
            <Avatar name={s.name} className="size-20 text-2xl" />
            <div>
              <h1 className="text-4xl font-bold">{s.name}</h1>
              <p className="mt-1 text-soft">{s.department}, semester {s.semester}</p>
            </div>
          </div>
          {s.bio && <p className="max-w-prose text-lg">{s.bio}</p>}
          {s.availability && <p className="flex items-center gap-2 text-soft"><Clock className="size-4" /> Free: {s.availability}</p>}
          <SkillRow title={`${first} can teach`} kind="teach" skills={s.teaches} matches={s.match.canTeachMe} />
          <SkillRow title={`${first} wants to learn`} kind="learn" skills={s.learns} matches={s.match.canLearnFromMe} />
        </div>
        <aside className="rounded-3xl border border-line p-6">
          {s.id === user.id ? (
            <><h2 className="text-2xl font-bold">This is you</h2><Link to="/profile" className="btn btn-line mt-4 w-full">Edit profile</Link></>
          ) : s.swap ? (
            <>
              <h2 className="text-2xl font-bold">
                {s.swap.status === 'accepted' ? `You and ${first} are swapping` : s.swap.sentByMe ? 'Request sent' : `${first} sent you a request`}
              </h2>
              <p className="mt-2 text-soft">
                {s.swap.status === 'accepted' ? 'Open the chat to plan your next session.' : s.swap.sentByMe ? `Chat opens when ${first} accepts.` : 'Accept it to open the chat.'}
              </p>
              <Link to={s.swap.status === 'accepted' ? `/swaps/${s.swap.id}` : '/swaps'} className="btn btn-main mt-5 w-full">{s.swap.status === 'accepted' ? 'Open chat' : 'Go to my swaps'}</Link>
            </>
          ) : (
            <><h2 className="mb-5 text-2xl font-bold">Swap with {first}</h2><RequestForm key={s.id} student={s} onSent={() => navigate('/swaps')} /></>
          )}
        </aside>
      </div>
    </div>
  )
}
