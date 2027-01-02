import { useState } from 'react'
import { signOut } from 'firebase/auth'
import { auth } from './firebase'
import { Tricks, Store } from './pages'
import About from './About'
import MyPets from './MyPets'
import { Chat, useChat } from './chat'
import { HealthPassport, AdoptionHub } from './sections'
import Dashboard from './Dashboard'
import Memories from './Memories'
import { describe, usePets } from './pets'

const MENU: [string, string][] = [
  ['Home', '🏠'], ['My Pets', '🐾'], ['Pawfect Match', '💞'], ['Adoption Hub', '🏡'],
  ['Care Companion', '💬'], ['Health Passport', '🩺'], ['Behaviour Insights', '🧠'], ['Trick & Train', '🎓'],
  ['Pet Corner', '📰'], ['Memories', '🖼️'],
  ['Pet Store', '🛍️'], ['About Us', '💜'],
]

const MATCH = `You are Pawfect Match, helping someone decide what kind of pet suits them before adopting. Ask one short, friendly question at a time about household, children, existing pets, home and space, city and climate, working hours, time for exercise, experience, budget, travel, grooming and long-term commitment. After enough answers, give suitable species and breeds, why they fit, care duties, challenges, approximate costs in INR labelled as estimates, and whether they are ready or should wait. Never guarantee a breed's temperament. Plain text, no Markdown.`

export default function App() {
  const [view, setView] = useState('Home')
  const [adding, setAdding] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const pets = usePets()
  const care = useChat(`You are Care Companion, an everyday pet-care assistant. Personalise answers using these registered pets: ${pets.map(describe).join(' | ') || 'none yet'}. Never diagnose or give medicine doses. If it may be an emergency, start with 🔴 and say to see a vet now. Plain text, no Markdown.`)
  const match = useChat(MATCH)

  function go(next: string, add = false) {
    setAdding(add)
    setView(next)
    setMenuOpen(false)
  }

  function ask(text: string) {
    go('Care Companion')
    care.send(text)
  }

  return (
    <div className="layout">
      <aside>
        <header>
          <img src="/images/logo.png" alt="Furrever" />
          <button className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen} aria-controls="menu" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? '✕' : '☰'}
          </button>
        </header>
        <div id="menu" className={menuOpen ? 'menu open' : 'menu'}>
        <nav>
          {MENU.map(([item, icon]) => (
            <button key={item} className={item === view ? 'on' : ''} onClick={() => go(item)}>
              <span aria-hidden="true">{icon}</span> {item}
            </button>
          ))}
        </nav>
        <button style={{ margin: 'auto 16px 0', background: 'var(--gold)', color: 'var(--plum)' }} onClick={() => go('Premium')}>👑 Go Premium</button>
        <details className="profile">
          <summary>
            {auth.currentUser?.photoURL && <img src={auth.currentUser.photoURL} alt="" referrerPolicy="no-referrer" />}
            <span>{auth.currentUser?.displayName || 'My account'}</span>
          </summary>
          <small>{auth.currentUser?.email}</small>
          <button onClick={() => signOut(auth)}>Sign out</button>
        </details>
        <img className="side-art" src="/images/side-pets.png" alt="Because love lasts forever" />
        </div>
      </aside>

      {view === 'Home' && <Dashboard go={go} ask={ask} />}
      {['Behaviour Insights', 'Premium'].includes(view) && (
        <section className="page"><h2>{view}</h2><p className="card">This is coming soon.</p></section>
      )}
      {view === 'Memories' && <Memories />}
      {view === 'Pet Corner' && (
        <section className="page"><h2>Pet Corner</h2><div className="card"><b>Simple ways to keep your pet happy</b>
          <ul><li>Keep fresh water available.</li><li>Play or enrich a little every day.</li><li>Feed food suited to the species and age.</li><li>Book regular vet check-ups.</li></ul></div></section>
      )}
      {view === 'My Pets' && <MyPets key={String(adding)} startAdd={adding} onAsk={ask} onExplore={() => go('Home')} />}
      {view === 'Adoption Hub' && <AdoptionHub />}
      {view === 'Health Passport' && <HealthPassport />}
      {view === 'Trick & Train' && <Tricks onAsk={ask} />}
      {view === 'Pet Store' && <Store />}
      {view === 'About Us' && <About onHome={() => go('Home')} />}

      <Chat chat={match} hidden={view !== 'Pawfect Match'}
        greeting="Hi! Let's find the pet that suits your life. Tell me a little about your home and who lives there." />
      <Chat chat={care} hidden={view !== 'Care Companion'}
        greeting="Hi, I'm Furrever, your assistant for your pet's needs. How may I help you today?" />
    </div>
  )
}
