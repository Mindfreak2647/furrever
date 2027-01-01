import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { auth, db } from './firebase'
import { petsPath, usePets, type Pet } from './pets'
import { ART } from './petArt'

type Props = { go: (view: string, add?: boolean) => void; ask: (text: string) => void }
type Event = { icon: string; title: string; pet: string; date: string }

const today = () => new Date().toLocaleDateString('en-CA')
const inDays = (d: string) => Math.round((+new Date(d) - +new Date(today())) / 86400000)
function nextYearly(d: string) {
  const year = new Date().getFullYear()
  const next = `${year}${d.slice(4)}`
  return next >= today() ? next : `${year + 1}${d.slice(4)}`
}

function useRecords(pets: Pet[]) {
  const [all, setAll] = useState<Record<string, Pet[]>>({})
  const ids = pets.map((p) => p.id).join()
  useEffect(() => {
    const stops = ids.split(',').filter(Boolean).map((id) =>
      onSnapshot(collection(db, `${petsPath()}/${id}/records`), (s) =>
        setAll((a) => ({ ...a, [id]: s.docs.map((d) => ({ id: d.id, ...d.data() }) as Pet) }))))
    return () => stops.forEach((stop) => stop())
  }, [ids])
  return all
}

const FIELDS = ['breed', 'age', 'sex', 'weight', 'nature', 'vaccinated', 'health', 'food', 'routine']

export default function Dashboard({ go, ask }: Props) {
  const pets = usePets()
  const records = useRecords(pets)
  const [chosen, setChosen] = useState('')
  const [bell, setBell] = useState(false)
  const pet = pets.find((p) => p.id === chosen) || pets[0]
  const mine = pet ? records[pet.id] || [] : []
  const name = auth.currentUser?.displayName?.split(' ')[0]
  const score = pet ? Math.round((100 * FIELDS.filter((f) => pet[f]).length) / FIELDS.length) : 0

  const events: Event[] = pets.flatMap((p) => [
    ...(records[p.id] || []).filter((r) => r.due).map((r) => ({ icon: '💉', title: r.title, pet: p.name, date: r.due })),
    ...(p.birthday ? [{ icon: '🎂', title: 'Birthday', pet: p.name, date: nextYearly(p.birthday) }] : []),
  ]).sort((a, b) => a.date.localeCompare(b.date))
  const urgent = events.filter((e) => inDays(e.date) <= 14)
  const photos = pets.filter((p) => p.photo && !p.sample)

  const row = (e: Event) => (
    <div className="event" key={e.pet + e.title + e.date}>
      <span>{e.icon}</span>
      <div><b>{e.title}</b><small>for {e.pet} · {inDays(e.date) < 0 ? 'overdue' : `in ${inDays(e.date)} days`}</small></div>
      <time>{new Date(e.date + 'T00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</time>
    </div>
  )
  const head = (title: string, link?: string, to?: string) => (
    <div className="head"><h3>{title}</h3>{link && <button className="link" onClick={() => go(to!)}>{link} →</button>}</div>
  )

  return (
    <section className="dash">
      <style>{CSS}</style>
      <header className="top">
        <div><h2>Welcome back{name ? `, ${name}` : ''}! 💜</h2><p>Because love lasts forever.</p></div>
        <div className="right">
          <button className="bell" aria-label="Notifications" onClick={() => setBell(!bell)}>🔔{!!urgent.length && <i>{urgent.length}</i>}</button>
          {auth.currentUser?.photoURL
            ? <img src={auth.currentUser.photoURL} alt="" referrerPolicy="no-referrer" />
            : <span className="initial">{(name || 'F')[0]}</span>}
          {bell && <div className="box pop">{urgent.length ? urgent.map(row) : <p>No new notifications.</p>}</div>}
        </div>
      </header>

      <div className="grid wide">
        <article className="box spot">
          <div className="pic" style={{ backgroundImage: `url(${pet?.photo || ART.banner})` }} />
          <div className="info">
            {pet ? <>
              <h2>🐾 {pet.name}</h2>
              <p><span className="tag">{pet.species}{pet.breed && ` • ${pet.breed}`}</span> {pet.age} {pet.sex}</p>
              <p>{pet.nature ? `${pet.nature} and loved.` : `Tell us about ${pet.name}'s personality.`}</p>
              <button onClick={() => go('My Pets')}>View Profile →</button>
              {pets.length > 1 && <p>{pets.map((p) => (
                <button className="link" key={p.id} onClick={() => setChosen(p.id)}>{p.name}</button>))}</p>}
            </> : <>
              <h2>Meet your first companion</h2>
              <p>Add a pet to fill your dashboard.</p>
              <button onClick={() => go('My Pets', true)}>Add a Pet →</button>
            </>}
          </div>
        </article>
        <article className="box soft">
          {head('💜 Pet Health Snapshot', 'View Details', 'Health Passport')}
          <div className="snap">
            <div className="ring" style={{ background: `conic-gradient(var(--royal) ${score}%, var(--pale) 0)` }}><b>{score}%</b></div>
            <ul>
              <li>Vaccinations: {pet?.vaccinated || 'not added'}</li>
              <li>{mine.length} health records</li>
              <li>{pet?.health || 'No conditions noted'}</li>
            </ul>
          </div>
          <small>Profile completeness, not a medical score.</small>
        </article>
      </div>

      <nav className="quick">
        {[['🐾', 'Add a Pet'], ['💜', 'Pawfect Match'], ['🏡', 'Adoption Hub'], ['💬', 'Care Companion'], ['📰', 'Pet Corner'], ['🖼️', 'Memories'], ['🛒', 'Pet Store']].map(([i, t]) => (
          <button key={t} onClick={() => (t === 'Add a Pet' ? go('My Pets', true) : go(t))}>{i} {t}</button>
        ))}
      </nav>

      <div className="grid three">
        <article className="box">
          {head('📅 Upcoming Events', 'View All', 'Health Passport')}
          {events.length ? events.slice(0, 3).map(row) : <p>No events yet. Add a due date in Health Passport or a birthday in the profile.</p>}
        </article>
        <article className="box">
          {head('✨ Care Insights')}
          <h4>{!pet ? 'Add a pet to get care ideas.' : pet.activity === 'High' ? `${pet.name} is very active!` : `A little care idea for ${pet.name}`}</h4>
          <p>{pet?.activity === 'High' ? 'Try puzzle toys and short training games.' : 'A few minutes of play every day helps your bond.'}</p>
          {pet && <button onClick={() => ask(`Give me three care tips for ${pet.name}, my ${pet.species}.`)}>Get More Insights →</button>}
        </article>
        <article className="box">
          {head('🖼️ Recent Memories', 'View All', 'Memories')}
          {photos.length
            ? <div className="photos">{photos.slice(0, 3).map((p) => <img key={p.id} src={p.photo} alt={p.name} />)}</div>
            : <p>Your pet photos will appear here.</p>}
        </article>
      </div>

      <div className="grid wide">
        <article className="box corner" style={{ backgroundImage: `linear-gradient(90deg, var(--ivory) 45%, transparent 75%), url(${ART.banner})` }}>
          {head('📰 Pet Corner')}
          <h3>Simple ways to keep your pet happy</h3>
          <p>Fresh water, daily play, and regular vet visits.</p>
          <button onClick={() => go('Pet Corner')}>Read More →</button>
        </article>
        <article className="box">
          {head('📊 Quick Stats')}
          <div className="stats">
            <div>🐾<b>{pets.length}</b>Pets</div>
            <div>🩺<b>{Object.values(records).flat().length}</b>Records</div>
            <div>⭐<b>{events.length}</b>Events</div>
          </div>
        </article>
      </div>
    </section>
  )
}

const CSS = `
.dash { overflow-y: auto; min-height: 0; padding: 24px 32px; display: flex; flex-direction: column; gap: 16px; background: var(--mist); }
.dash > * { flex-shrink: 0; }
.dash h2, .dash h3, .dash h4 { font-family: Lora, Georgia, serif; margin: 0; color: var(--plum); }
.dash p { margin: 8px 0; }
.dash .top { display: flex; justify-content: space-between; align-items: center; padding: 0; border: 0; text-align: left; font: inherit; color: inherit; }
.top h2 { font-size: 30px; }
.right { display: flex; gap: 14px; align-items: center; position: relative; }
.right > img, .initial { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; background: var(--royal); color: var(--ivory); }
.dash button.bell { background: var(--ivory); border-radius: 50%; width: 52px; height: 52px; padding: 0; position: relative; }
.bell i { position: absolute; top: 0; right: 0; background: var(--royal); border-radius: 10px; padding: 0 6px; font-size: 12px; font-style: normal; }
.pop { position: absolute; top: 60px; right: 0; width: 300px; z-index: 5; }
.grid { display: grid; gap: 16px; }
.wide { grid-template-columns: 2fr 1.3fr; }
.three { grid-template-columns: repeat(3, 1fr); }
.box { background: var(--ivory); border: 1px solid var(--pale); border-radius: 20px; padding: 18px; box-shadow: 0 6px 18px rgba(36,25,54,.06); }
.soft { background: var(--pale); }
.spot { display: grid; grid-template-columns: 1.2fr 1fr; padding: 0; overflow: hidden; min-height: 260px; }
.pic { background: var(--pale) center / cover; }
.info { padding: 20px; }
.tag { background: var(--pale); border-radius: 999px; padding: 4px 12px; color: var(--plum); font-weight: 700; }
.head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.dash button.link { background: none; color: var(--royal); padding: 0 6px; }
.snap { display: flex; gap: 18px; align-items: center; }
.ring { width: 120px; height: 120px; border-radius: 50%; display: grid; place-items: center; flex-shrink: 0; }
.ring b { width: 94px; height: 94px; border-radius: 50%; background: var(--ivory); display: grid; place-items: center; font-size: 26px; }
.snap ul { list-style: none; padding: 0; line-height: 2; }
.quick { display: flex; flex-direction: row; flex-wrap: wrap; gap: 10px; padding: 0; }
.dash .quick button { flex: 1; background: var(--ivory); color: var(--plum); border: 1px solid var(--pale); border-radius: 999px; text-align: center; white-space: nowrap; }
.event { display: flex; gap: 10px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--pale); }
.event div { flex: 1; display: flex; flex-direction: column; }
.event time { background: var(--pale); border-radius: 10px; padding: 6px 8px; font-weight: 700; font-size: 13px; }
.photos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.photos img { width: 100%; aspect-ratio: 4/5; object-fit: cover; border-radius: 12px; }
.corner { background-size: cover; background-position: right center; min-height: 180px; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); text-align: center; }
.stats div { display: flex; flex-direction: column; gap: 6px; }
.stats b { font-size: 26px; }
@media (max-width: 1000px) { .wide, .three, .spot { grid-template-columns: 1fr; } .pic { min-height: 200px; } }
`
