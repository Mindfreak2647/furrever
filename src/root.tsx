import { useEffect, useState, type FormEvent } from 'react'
import {
  browserLocalPersistence, browserSessionPersistence, createUserWithEmailAndPassword,
  onAuthStateChanged, sendPasswordResetEmail, setPersistence,
  signInWithEmailAndPassword, signInWithPopup, type User,
} from 'firebase/auth'
import { auth, google } from './firebase'
import App from './App'

export default function Root() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [isNew, setIsNew] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setReady(true) }), [])

  if (!ready) return null
  if (user) return <App />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setNote('')
    try {
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
      const action = isNew ? createUserWithEmailAndPassword : signInWithEmailAndPassword
      await action(auth, email, password)
    } catch {
      setNote(isNew
        ? 'Could not sign up. Use a new email and at least 6 characters.'
        : 'Email or password did not match.')
    }
  }

  async function reset() {
    if (!email) return setNote('Type your email first.')
    try {
      await sendPasswordResetEmail(auth, email)
      setNote('If that email has an account, a reset link is on its way.')
    } catch {
      setNote('Could not send the reset link. Check the email address.')
    }
  }

  return (
    <main className="landing">
      <section className="hero">
        <img src="/images/logo.png" alt="Furrever" />
        <p className="tagline">Because love lasts forever 💛</p>
        <p>Care ✦ Cherish ✦ Celebrate</p>
      </section>

      <form className="welcome" onSubmit={submit}>
        <div className="paw">🐾</div>
        <h2>{isNew ? 'Join Furrever!' : 'Welcome Back!'}</h2>
        <p>{isNew ? 'Create an account to begin your pet journey' : 'Sign in to continue your pet journey'}</p>

        <input type="email" required placeholder="✉  Email Address"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <div className="password">
          <input type={show ? 'text' : 'password'} required placeholder="🔒  Password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" aria-label="Show or hide password" onClick={() => setShow(!show)}>
            {show ? '🙈' : '👁'}
          </button>
        </div>

        <div className="row">
          <label><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember Me</label>
          {!isNew && <button type="button" className="link" onClick={reset}>Forgot Password?</button>}
        </div>

        <button className="primary">🐾 {isNew ? 'Sign Up' : 'Sign In'}</button>
        {note && <p role="alert">{note}</p>}

        <div className="or">or</div>
        <button type="button" className="google"
          onClick={() => signInWithPopup(auth, google).catch(() => setNote('Google sign-in did not finish.'))}>
          <b>G</b> Continue with Google
        </button>

        <p>
          {isNew ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button type="button" className="link" onClick={() => { setIsNew(!isNew); setNote('') }}>
            {isNew ? 'Sign In →' : 'Sign Up →'}
          </button>
        </p>
      </form>
    </main>
  )
}
