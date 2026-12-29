import { Link, NavLink, Outlet } from 'react-router-dom'
import { ArrowLeftRight, LogOut, Search, UserRound } from 'lucide-react'
import { useAuth } from '../AuthContext'

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold">
      <img src="/favicon.svg" alt="" className="size-8" /> SkillSwap
    </Link>
  )
}

function Tab({ to, icon: Icon, label, count }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `relative flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-4 py-1.5 text-xs font-semibold sm:flex-none sm:flex-row sm:gap-2 sm:text-sm ${isActive ? 'bg-teach-tint text-teach-dark' : 'text-soft hover:text-ink'}`
      }
    >
      <Icon className="size-5 sm:size-4" /> {label}
      {count > 0 && (
        <span className="absolute top-0.5 left-1/2 ml-2 grid h-5 min-w-5 place-items-center rounded-full bg-learn px-1.5 text-xs font-bold text-ink sm:static sm:ml-0">
          {count}<span className="sr-only"> new requests</span>
        </span>
      )}
    </NavLink>
  )
}

export default function Layout() {
  const { user, logout, requests } = useAuth()
  return (
    <div className={`flex min-h-dvh flex-col ${user ? 'pb-20 sm:pb-0' : ''}`}>
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Logo />
          {user ? (
            <>
              <nav className="fixed inset-x-0 bottom-0 z-20 flex gap-1 border-t border-line bg-white p-2 sm:static sm:border-0 sm:p-0">
                <Tab to="/discover" icon={Search} label="Find students" />
                <Tab to="/swaps" icon={ArrowLeftRight} label="My swaps" count={requests} />
                <Tab to="/profile" icon={UserRound} label="Profile" />
              </nav>
              <button
                className="btn px-3 text-sm text-soft hover:text-ink"
                onClick={logout}
              >
                <LogOut className="size-4" /> Log out
              </button>
            </>
          ) : (
            <nav className="flex gap-1 sm:gap-2">
              <Link to="/login" className="btn px-3 hover:text-teach sm:px-5">Log in</Link>
              <Link to="/signup" className="btn btn-main px-4 sm:px-5">Join</Link>
            </nav>
          )}
        </div>
      </header>
      <main className="flex flex-1 flex-col"><Outlet /></main>
    </div>
  )
}
