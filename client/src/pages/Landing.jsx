import { Link } from 'react-router-dom'
import { ArrowLeftRight, ArrowRight } from 'lucide-react'
import { useAuth } from '../AuthContext'
import { Avatar } from '../components/ui'

function Half({ name, detail, teaches, className, tone }) {
  return (
    <div className={`rounded-3xl p-6 sm:p-7 ${className}`}>
      <div className="flex items-center gap-3">
        <Avatar name={name} />
        <div>
          <p className="font-display text-lg font-bold">{name}</p>
          <p className={`text-sm ${tone}`}>{detail}</p>
        </div>
      </div>
      <p className={`mt-6 text-sm ${tone}`}>Teaches</p>
      <p className="font-display text-3xl font-bold sm:text-4xl">{teaches}</p>
    </div>
  )
}

const STEPS = [
  ['Write two lists', 'What you can teach, and what you want to learn. It takes a minute.'],
  ['Find your match', 'Students who teach what you need, and need what you teach, come first.'],
  ['Start swapping', 'Send a request. Once it is accepted, chat and fix a time to sit together.'],
]
const PAIRS = [
  ['Mathematics', 'MS Excel'],
  ['English Speaking', 'Video Editing'],
  ['Data Structures', 'CV Writing'],
  ['Graphic Design', 'Photography'],
]

export default function Landing() {
  const { user } = useAuth()
  const start = user ? '/discover' : '/signup'
  return (
    <>
      <section className="overflow-hidden bg-teach text-white">
        <div className="wrap grid items-center gap-12 py-14 lg:min-h-[34rem] lg:grid-cols-2 lg:py-20">
          <div>
            <h1 className="text-5xl leading-[1.02] font-bold sm:text-6xl">You teach me. I teach you.</h1>
            <p className="mt-5 max-w-md text-lg text-white/90">
              Good at something your classmate struggles with? They are probably good at something you need. Swap skills, no money involved.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={start} className="btn btn-learn">{user ? 'Find students' : 'Create your account'} <ArrowRight className="size-4" /></Link>
              {!user && <Link to="/login" className="btn border border-white/50 hover:bg-white/10">Log in</Link>}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <Half name="Ayesha Khan" detail="Computer Science, semester 4" teaches="Notes Making" tone="text-soft" className="mr-8 -rotate-3 bg-white pb-14! text-ink sm:mr-14" />
            <Half name="Hamza Ali" detail="Computer Science, semester 4" teaches="Python" tone="text-ink/75" className="-mt-6 ml-8 rotate-2 bg-learn pt-9! text-ink sm:ml-14" />
            <span className="absolute top-1/2 left-3/4 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink text-white">
              <ArrowLeftRight className="size-7" />
            </span>
          </div>
        </div>
      </section>

      <section className="wrap py-16 sm:py-20">
        <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {STEPS.map(([title, text]) => (
            <li key={title} className="border-t-2 border-ink pt-5">
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="mt-2 text-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-learn-tint">
        <div className="wrap grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">Everyone knows something</h2>
            <p className="mt-3 max-w-sm text-soft">It does not have to be coding. These are all fair swaps.</p>
            <Link to={start} className="btn btn-main mt-6">{user ? 'See your matches' : 'Add your skills'}</Link>
          </div>
          <ul className="space-y-3">
            {PAIRS.map(([a, b]) => (
              <li key={a} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl bg-white px-4 py-4 font-display font-bold sm:px-6 sm:text-xl">
                <span className="text-teach">{a}</span>
                <ArrowLeftRight className="size-5 text-soft" />
                <span className="text-right text-learn-dark">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <footer className="wrap mt-auto py-8 text-sm text-soft">SkillSwap, a college project built for our class.</footer>
    </>
  )
}
