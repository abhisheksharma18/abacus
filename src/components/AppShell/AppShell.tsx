import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/state/authState'
import type { ReactNode } from 'react'
import './AppShell.css'

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const { user, isGuest, signOut } = useAuth()
  const location = useLocation()

  return (
    <div className="shell">
      <header className="shell__header">
        <h1 className="shell__title">Abacus Kids</h1>
        <nav className="shell__nav">
          <Link
            to="/"
            className="shell__nav-link"
            aria-current={location.pathname === '/' ? 'page' : undefined}
          >
            Home
          </Link>
          <Link
            to="/customize"
            className="shell__nav-link"
            aria-current={location.pathname === '/customize' ? 'page' : undefined}
          >
            Customize
          </Link>
          {user && !isGuest ? (
            <>
              <span className="shell__user">Logged in as {user.email}</span>
              <button
                type="button"
                className="shell__nav-link"
                onClick={() => void signOut()}
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="shell__nav-link"
              aria-current={location.pathname === '/login' ? 'page' : undefined}
            >
              Sign in to save progress
            </Link>
          )}
        </nav>
      </header>
      <main className="shell__main">{children}</main>
      <footer className="shell__footer">Free play – Practice mode</footer>
    </div>
  )
}
