import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftRight, Search } from 'lucide-react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import { Avatar, Empty, ErrorNote, SkillRow } from '../components/ui'

const CATEGORIES = ['All', 'Coding', 'Study', 'Design', 'Communication', 'Other']
const STATUS = (swap) => (swap.status === 'accepted' ? 'Swapping with you' : swap.sentByMe ? 'Request sent' : 'Wants to swap with you')

function StudentCard({ s }) {
  const { perfect, canTeachMe, canLearnFromMe } = s.match
  return (
    <Link to={`/students/${s.id}`} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white transition-colors hover:border-teach">
      {perfect && (
        <p className="flex items-center gap-2 bg-teach px-5 py-2.5 text-sm font-semibold text-white">
          <ArrowLeftRight className="size-4" /> Perfect swap: you can teach each other
        </p>
      )}
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <Avatar name={s.name} />
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold">{s.name}</h2>
            <p className="truncate text-sm text-soft">{s.department}, semester {s.semester}</p>
          </div>
        </div>
        <SkillRow title="Can teach" kind="teach" skills={s.teaches} matches={canTeachMe} />
        <SkillRow title="Wants to learn" kind="learn" skills={s.learns} matches={canLearnFromMe} />
        {s.swap && <p className="mt-auto border-t border-line pt-3 text-sm font-semibold">{STATUS(s.swap)}</p>}
      </div>
    </Link>
  )
}

export default function Discover() {
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('All')
  const [students, setStudents] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    const timer = setTimeout(() => {
      api(`/students?${new URLSearchParams({ q, category })}`)
        .then((d) => { if (live) { setStudents(d.students); setError('') } })
        .catch((e) => live && setError(e.message))
    }, q ? 250 : 0)
    return () => { live = false; clearTimeout(timer) }
  }, [q, category])

  const perfect = students?.filter((s) => s.match.perfect).length ?? 0
  return (
    <div className="wrap py-10">
      <h1 className="text-4xl font-bold">Hi {user.name.split(' ')[0]}, who will you learn from?</h1>
      <p className="mt-2 text-soft">Solid colours show skills that match your lists. Best matches come first.</p>

      <div className="relative mt-6">
        <Search className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-soft" />
        <input type="search" aria-label="Search by skill or name" placeholder="Search a skill or a name, like Python" className="field min-h-14 pl-12" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)} className={`min-h-10 rounded-full border px-4 text-sm font-semibold ${category === c ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'}`}>{c}</button>
        ))}
      </div>

      <div className="mt-8"><ErrorNote>{error}</ErrorNote></div>
      {students && !error && (students.length ? (
        <>
          <p className="mb-4 text-sm text-soft" aria-live="polite">
            {students.length} {students.length === 1 ? 'student' : 'students'}{perfect > 0 && `, ${perfect} perfect ${perfect === 1 ? 'swap' : 'swaps'}`}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{students.map((s) => <StudentCard key={s.id} s={s} />)}</div>
        </>
      ) : (
        <Empty title="No one found">Try a shorter word, or choose another category.</Empty>
      ))}
    </div>
  )
}
