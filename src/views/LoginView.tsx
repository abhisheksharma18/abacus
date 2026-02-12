import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/state/authState'
import './LoginView.css'

export function LoginView() {
  const { signIn, signUp, continueAsGuest, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)
    if (isSignUp) {
      const { error: err } = await signUp(email, password)
      if (err) setError(err)
      else setMessage('Check your email to confirm your account, then sign in.')
    } else {
      const { error: err } = await signIn(email, password)
      if (err) setError(err)
      else navigate('/')
    }
  }

  const handleGuest = () => {
    continueAsGuest()
    navigate('/')
  }

  if (loading) {
    return (
      <div className="login">
        <p className="login__message">Loading…</p>
      </div>
    )
  }

  return (
    <div className="login">
      <h2 className="login__heading">{isSignUp ? 'Create account' : 'Sign in'}</h2>
      <p className="login__sub">Sign in to save your progress on any device.</p>

      <form onSubmit={handleSubmit} className="login__form">
        <label className="login__label">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="login__input"
            required
            autoComplete="email"
          />
        </label>
        <label className="login__label">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login__input"
            required
            minLength={6}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
          />
        </label>
        {error && <p className="login__error" role="alert">{error}</p>}
        {message && <p className="login__message">{message}</p>}
        <button type="submit" className="login__submit">
          {isSignUp ? 'Sign up' : 'Sign in'}
        </button>
      </form>

      <button type="button" className="login__toggle" onClick={() => setIsSignUp((v) => !v)}>
        {isSignUp ? 'Already have an account? Sign in' : 'Need an account? Sign up'}
      </button>

      <div className="login__guest">
        <button type="button" className="login__guest-btn" onClick={handleGuest}>
          Continue as guest
        </button>
        <p className="login__guest-hint">Your progress will be saved on this device only.</p>
      </div>

      <Link to="/" className="login__back">
        Back to Home
      </Link>
    </div>
  )
}
