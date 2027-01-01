import { useEffect, useState, type FormEvent } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import { petsPath, usePets, type Pet } from './pets'

// Page styles live here, so no separate CSS file is needed
const STYLES = `
.page.pets { max-width: 860px; }
.pets h2, .pets h3 { font-family: Lora, Georgia, serif; margin: 0; }
.pets p { margin: 0; }
.hello { font-weight: 700; color: var(--plum); }
.hello span { display: block; font-weight: 400; color: var(--text); }
.banner { min-height: 230px; padding: 28px; display: flex; flex-direction: column; justify-content: center; gap: 10px; border-radius: 24px; border-bottom: 4px solid var(--gold); background: var(--pale) right center / auto 100% no-repeat; }
.banner p { max-width: 300px; }
.register { display: flex; flex-direction: column; gap: 16px; }
.species { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 10px; }
.species button { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px; background: var(--ivory); color: var(--plum); border: 2px solid var(--pale); }
.species button[aria-checked='true'] { border-color: var(--royal); background: var(--pale); }
.species img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 10px; }
.species span { font-size: 44px; line-height: 1.6; }
.register .check { flex-direction: row; align-items: center; gap: 8px; }
.register .check input { width: auto; }
.drop { align-items: center; text-align: center; padding: 18px; cursor: pointer; border: 2px dashed var(--violet); border-radius: 16px; background: var(--mist); }
.drop span { font-size: 30px; }
.drop input { max-width: 260px; border: 0; background: none; padding: 4px; }
.actions { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.pets button.ghost { background: var(--ivory); color: var(--royal); border: 1.5px solid var(--royal); }
.center { text-align: center; }
.pet { display: flex; flex-wrap: wrap; gap: 18px; align-items: center; }
.pet span.pet-photo { display: grid; place-items: center; font-size: 48px; background: var(--pale); }
.row-buttons { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
progress { accent-color: var(--royal); vertical-align: middle; }
.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
.pets button.tile { display: flex; flex-direction: column; align-items: center; gap: 4px; background: var(--ivory); color: var(--text); }
.tile span { font-size: 48px; }

/* Add a Pet, matched to the reference screen */
.page.pets.addpet { max-width: 980px; }
.who { display: flex; align-items: center; gap: 12px; }
.who img, .who > span { width: 46px; height: 46px; border-radius: 50%; background: var(--royal); display: grid; place-items: center; }
.sheet { background: var(--ivory); border: 1px solid var(--pale); border-radius: 24px; overflow: hidden; box-shadow: 0 10px 30px rgba(36,25,54,.08); }
.addpet .banner { min-height: 280px; border-radius: 0; }
.addpet .banner h2 { font-size: 40px; }
.addpet .banner h3 { color: var(--royal); font-size: 22px; }
.steps { display: flex; list-style: none; margin: 0; padding: 18px 8px 12px; overflow-x: auto; border-bottom: 1px solid var(--pale); }
.steps li { flex: 1; min-width: 80px; position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; text-align: center; color: var(--plum); }
.steps li + li::before { content: ''; position: absolute; top: 14px; right: calc(50% + 18px); width: calc(100% - 36px); border-top: 1.5px solid var(--violet); }
.pets .steps button { width: 30px; height: 30px; padding: 0; border-radius: 50%; background: var(--ivory); color: var(--royal); border: 1.5px solid var(--violet); }
.pets .steps .now button, .pets .steps .past button { background: var(--royal); color: var(--ivory); }
.steps .now span { font-weight: 700; }
.addpet form { display: flex; flex-direction: column; gap: 14px; padding: 22px; }
.addpet em { color: var(--royal); font-style: normal; }
.title { display: flex; gap: 14px; align-items: center; }
.title > span { font-size: 34px; }
.name-species { display: grid; grid-template-columns: minmax(150px, 1fr) 3fr; gap: 22px; align-items: start; }
.addpet .species { grid-template-columns: repeat(6, minmax(72px, 1fr)); margin-top: 6px; }
.breed-row { display: grid; grid-template-columns: 2fr 1fr; gap: 22px; align-items: start; }
.photo-row { display: grid; grid-template-columns: 2fr 1fr; gap: 22px; align-items: center; }
.addpet .drop { flex-direction: row; justify-content: center; flex-wrap: wrap; gap: 14px; background: var(--pale); }
.addpet .drop div { display: flex; flex-direction: column; text-align: left; }
.addpet .drop input { flex-basis: 100%; max-width: 240px; margin: auto; }
.note { font: 700 24px 'Dancing Script', cursive; color: var(--royal); transform: rotate(-5deg); }
.review { list-style: none; padding: 0; margin: 0; line-height: 2; }
.foot { border-top: 1px solid var(--pale); padding-top: 16px; }
.pets button.quick { background: none; color: var(--royal); text-decoration: underline; }
@media (max-width: 800px) {
  .name-species, .breed-row, .photo-row { grid-template-columns: 1fr; }
  .addpet .species { grid-template-columns: repeat(3, 1fr); }
}
.addpet .check { flex-direction: row; align-items: center; gap: 8px; margin-top: 16px; }
.addpet .check input { width: auto; }
.addpet label > b, .addpet form > b { margin-bottom: 4px; }
@media (min-width: 601px) and (max-width: 800px) {
  .layout { grid-template-columns: 200px minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); }
  .layout aside { max-height: none; }
  .layout nav { flex-direction: column; flex-wrap: nowrap; }
}
@media (min-width: 601px) and (max-width: 1100px) {
  .name-species { grid-template-columns: 1fr; }
}
`

// Days until the next yearly date (birthday, adoption day)
function daysUntil(date: string) {
  const today = new Date(new Date().toDateString())
  const [, m, d] = date.split('-').map(Number)
  const next = new Date(today.getFullYear(), m - 1, d)
  if (next < today) next.setFullYear(next.getFullYear() + 1)
  return Math.round((next.getTime() - today.getTime()) / 86400000)
}

function useRecords(petId: string) {
  const [records, setRecords] = useState<Pet[]>([])
  useEffect(() => {
    setRecords([])
    if (!petId) return
    return onSnapshot(collection(db, `${petsPath()}/${petId}/records`), (s) =>
      setRecords(s.docs.map((d) => ({ id: d.id, ...d.data() }) as Pet)
        .sort((a, b) => b.date.localeCompare(a.date))))
  }, [petId])
  return records
}

function Reminders({ pet }: { pet: Pet }) {
  const records = useRecords(pet.id)
  const today = new Date().toLocaleDateString('en-CA')
  const notes: string[] = []
  records.filter((r) => r.due).forEach((r) =>
    notes.push(`${r.due < today ? '⚠ Overdue' : '📅 Due'}: ${r.title} for ${pet.name} (${r.due})`))
  if (pet.birthday && daysUntil(pet.birthday) <= 30) notes.push(`🎂 ${pet.name}'s birthday in ${daysUntil(pet.birthday)} days`)
  if (pet.adopted?.includes('-') && daysUntil(pet.adopted) <= 30) notes.push(`💜 ${pet.name}'s adoption anniversary in ${daysUntil(pet.adopted)} days`)
  if (!pet.age) notes.push(`Add ${pet.name}'s age to receive age-appropriate care guidance.`)
  if (!pet.vaccinated) notes.push(`Add ${pet.name}'s vaccination details to organise the Health Passport.`)
  if (!pet.nature) notes.push(`Tell us about ${pet.name}'s personality to personalise advice.`)
  return <>{notes.map((n) => <p className="card" key={n}>{n}</p>)}</>
}

export function Home({ go }: { go: (view: string, add?: boolean) => void }) {
  const pets = usePets()
  return (
    <section className="page pets">
      <style>{STYLES}</style>
      <h2>Welcome, {auth.currentUser?.displayName?.split(' ')[0] || 'pet parent'}! 💜</h2>
      <p>Because love lasts forever.</p>
      <div className="row-buttons">
        <button onClick={() => go('My Pets', true)}>+ Add a Pet</button>
        <button onClick={() => go('Care Companion')}>Ask Care Companion</button>
        <button onClick={() => go('Health Passport')}>Health Passport</button>
      </div>
      <h3>Your pets</h3>
      {!pets.length && <p className="card center">Add your first companion to personalise this page 🐾</p>}
      <div className="tiles">
        {pets.map((p) => (
          <button className="card tile" key={p.id} onClick={() => go('My Pets')}>
            {p.photo ? <img className="pet-photo" src={p.photo} alt="" /> : <span>🐾</span>}
            <b>{p.name}</b>
            <small>{p.species}{p.breed && ` · ${p.breed}`}</small>
          </button>
        ))}
      </div>
      {!!pets.length && <h3>Reminders</h3>}
      {pets.map((p) => <Reminders key={p.id} pet={p} />)}
    </section>
  )
}

const TYPES = ['Vaccination', 'Deworming or prevention', 'Condition or diagnosis', 'Allergy', 'Medication', 'Surgery or procedure', 'Injury or hospital stay', 'Lab report or imaging', 'Vet visit']

export function HealthPassport() {
  const pets = usePets()
  const [petId, setPetId] = useState('')
  const records = useRecords(petId)
  const empty = { type: TYPES[0], title: '', date: '', due: '', notes: '', status: 'Completed', clinic: '', diagnosis: '', medicine: '' }
  const [editing, setEditing] = useState('')
  const [form, setForm] = useState(empty)
  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }))

  async function save(e: FormEvent) {
    e.preventDefault()
    try {
      const visit = form.type === 'Vet visit'
      const data = { ...form, due: visit && form.status === 'Scheduled' ? form.date : form.due }
      const path = `${petsPath()}/${petId}/records`
      if (editing) await updateDoc(doc(db, path, editing), data)
      else await addDoc(collection(db, path), data)
      setForm(empty)
      setEditing('')
    } catch {
      alert('Could not save the record.')
    }
  }

  return (
    <section className="page pets">
      <style>{STYLES}</style>
      <h2>Health Passport</h2>
      <p>Keep each pet's medical history in one place.</p>
      <select value={petId} onChange={(e) => { setPetId(e.target.value); setForm(empty); setEditing('') }}>
        <option value="">Choose a pet</option>
        {pets.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
      </select>
      {petId && (
        <form className="card register" onSubmit={save}>
          <label>Record type
            <select value={form.type} onChange={(e) => set('type', e.target.value)}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          {form.type === 'Vet visit' && <>
            <label>Status
              <select value={form.status} onChange={(e) => set('status', e.target.value)}>
                {['Scheduled', 'Completed', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label>Clinic and vet<input value={form.clinic} onChange={(e) => set('clinic', e.target.value)} /></label>
            {form.status === 'Completed' && <>
              <label>Diagnosis, as told by the vet<input value={form.diagnosis} onChange={(e) => set('diagnosis', e.target.value)} /></label>
              <label>Prescribed medicine and instructions<input value={form.medicine} onChange={(e) => set('medicine', e.target.value)} /></label>
            </>}
          </>}
          <label>Title<input required value={form.title} placeholder="e.g. Rabies vaccine" onChange={(e) => set('title', e.target.value)} /></label>
          <label>Date<input required type="date" value={form.date} onChange={(e) => set('date', e.target.value)} /></label>
          <label>Next due or follow-up (optional)<input type="date" value={form.due} onChange={(e) => set('due', e.target.value)} /></label>
          <label>Dose, treatment, vet or notes<input value={form.notes} onChange={(e) => set('notes', e.target.value)} /></label>
          <button>{editing ? 'Save changes' : 'Add record'}</button>
        </form>
      )}
      {petId && !records.length && <p>No records yet.</p>}
      {records.map((r) => (
        <div className="card" key={r.id}>
          <b>{r.title}</b> · {r.type}<br />
          {r.date}{r.status === 'Scheduled' ? ' · Scheduled' : r.due && ` · next due ${r.due}`}<br />
          {[r.clinic, r.diagnosis && `Diagnosis: ${r.diagnosis}`, r.medicine && `Medicine: ${r.medicine}`, r.notes].filter(Boolean).join(' · ')}{' '}
          <button onClick={() => { setForm({ ...empty, ...r, due: r.status === 'Scheduled' ? '' : r.due || '', status: r.status === 'Scheduled' ? 'Completed' : r.status || 'Completed' }); setEditing(r.id) }}>
            {r.status === 'Scheduled' ? 'Complete visit' : 'Edit'}
          </button>{' '}
          <button className="ghost" onClick={() => confirm('Delete this record?') && deleteDoc(doc(db, `${petsPath()}/${petId}/records`, r.id))}>Delete</button>
        </div>
      ))}
    </section>
  )
}

export function AdoptionHub() {
  const [city, setCity] = useState('')
  const search = (what: string) => `https://www.google.com/maps/search/${encodeURIComponent(`${what} ${city}`)}`
  return (
    <section className="page pets">
      <style>{STYLES}</style>
      <h2>Adoption Hub</h2>
      <p>Find real shelters and rescues near you. Verified listings inside Furrever are not available yet, so please check each organisation before you visit.</p>
      <input value={city} placeholder="Your city" onChange={(e) => setCity(e.target.value)} />
      {['Animal shelter', 'Pet adoption centre', 'Animal rescue NGO'].map((w) => (
        <a className="card" key={w} target="_blank" rel="noreferrer" href={search(w)}>{w} →</a>
      ))}
      <div className="card">
        <b>Before you adopt</b>
        <ul>
          <li>Ask about health, vaccination, sterilisation and temperament.</li>
          <li>Ask what documents and home checks the organisation needs.</li>
          <li>Meet the animal before you decide.</li>
          <li>Be wary of anyone asking for payment before a visit.</li>
        </ul>
      </div>
    </section>
  )
}