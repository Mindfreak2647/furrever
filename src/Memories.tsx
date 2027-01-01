import { useEffect, useState, type FormEvent } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from './firebase'
import { usePets } from './pets'

type Memory = { id: string; petId: string; title: string; date: string; note: string; photo: string }
const FILTERS = ['All Pets', 'This Year', 'This Month', 'Custom']
const today = () => new Date().toLocaleDateString('en-CA')
const nice = (d: string) => new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

async function shrink(file: File) {
  const img = await createImageBitmap(file)
  const scale = Math.min(1, 900 / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = img.width * scale
  canvas.height = img.height * scale
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.75)
}

export default function Memories() {
  const pets = usePets()
  const path = `users/${auth.currentUser!.uid}/memories`
  const [memories, setMemories] = useState<Memory[]>([])
  const [filter, setFilter] = useState('All Pets')
  const [range, setRange] = useState({ from: '', to: '' })
  const [petId, setPetId] = useState('')
  const [adding, setAdding] = useState(false)
  const [open, setOpen] = useState<Memory | null>(null)
  const [all, setAll] = useState(false)
  const blank = { petId: '', title: '', date: today(), note: '', photo: '' }
  const [form, setForm] = useState(blank)
  const [busy, setBusy] = useState(false)
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  useEffect(() => onSnapshot(collection(db, path), (s) =>
    setMemories(s.docs.map((d) => ({ id: d.id, ...d.data() }) as Memory)
      .sort((a, b) => a.date.localeCompare(b.date)))), [path])

  const inRange = (d: string) =>
    filter === 'This Year' ? d.slice(0, 4) === today().slice(0, 4)
    : filter === 'This Month' ? d.slice(0, 7) === today().slice(0, 7)
    : filter === 'Custom' ? (!range.from || d >= range.from) && (!range.to || d <= range.to)
    : true
  const shown = memories.filter((m) => (!petId || m.petId === petId) && inRange(m.date))
  const petName = (id: string) => pets.find((p) => p.id === id)?.name || ''

  const timeline = [
    ...shown.map((m) => ({ key: m.id, title: m.title, date: m.date, photo: m.photo, icon: '📸' })),
    ...pets.filter((p) => !petId || p.id === petId).flatMap((p) => [
      p.adopted?.includes('-') ? { key: 'a' + p.id, title: `${p.name}'s Adoption Day`, date: p.adopted, photo: '', icon: '🏠' } : null,
      p.birthday ? { key: 'b' + p.id, title: `${p.name} was born`, date: p.birthday, photo: '', icon: '🎂' } : null,
    ]).filter((e) => e !== null).filter((e) => inRange(e.date)),
  ].sort((a, b) => a.date.localeCompare(b.date))

  const years = [...new Set(memories.map((m) => m.date.slice(0, 4)))].sort().slice(-5)
  const count = (y: string) => memories.filter((m) => m.date.startsWith(y)).length
  const gallery = [...shown].reverse()

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!form.photo || !form.petId) return alert('Please choose a pet and a photo.')
    setBusy(true)
    try {
      await addDoc(collection(db, path), form)
      setForm(blank)
      setAdding(false)
    } catch {
      alert('Could not save this memory.')
    }
    setBusy(false)
  }

  return (
    <section className="mem">
      <style>{CSS}</style>
      <header className="memtop">
        <div><h2>Memories Timeline</h2><p>A journey of love, one moment at a time ❤️</p></div>
        <div className="chips">
          {FILTERS.map((f) => (
            <button key={f} className={f === filter ? 'on' : ''} onClick={() => { setFilter(f); if (f === 'All Pets') setPetId('') }}>{f}</button>
          ))}
          <select value={petId} onChange={(e) => setPetId(e.target.value)} aria-label="Pet">
            <option value="">Every pet</option>
            {pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button className="on" onClick={() => setAdding(!adding)}>+ Add Memory</button>
        </div>
      </header>

      {filter === 'Custom' && (
        <div className="chips">
          <input type="date" aria-label="From" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
          <input type="date" aria-label="To" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
        </div>
      )}

      {adding && (
        <form className="mbox form" onSubmit={save}>
          {!pets.length && <p>Add a pet in My Pets first.</p>}
          <select required value={form.petId} onChange={(e) => set('petId', e.target.value)}>
            <option value="">Which pet?</option>
            {pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input required placeholder="Title, e.g. First walk" value={form.title} onChange={(e) => set('title', e.target.value)} />
          <input required type="date" max={today()} value={form.date} onChange={(e) => set('date', e.target.value)} />
          <input placeholder="Caption (optional)" value={form.note} onChange={(e) => set('note', e.target.value)} />
          <input type="file" accept="image/png,image/jpeg" onChange={async (e) => {
            const file = e.target.files?.[0]
            if (file) try { set('photo', await shrink(file)) } catch { alert('Could not read that image.') }
          }} />
          <button disabled={busy || !form.photo}>{busy ? 'Saving…' : 'Save Memory'}</button>
        </form>
      )}

      <div className="memrow">
        <div className="mbox">
          {timeline.length ? (
            <div className="line">
              {timeline.map((t, i) => (
                <div className={i === timeline.length - 1 ? 'stop last' : 'stop'} key={t.key}>
                  {t.photo ? <img src={t.photo} alt="" /> : <span>{t.icon}</span>}
                  <b>{t.title}</b><small>{nice(t.date)}</small>
                </div>
              ))}
            </div>
          ) : <p>Your story starts here. Add your first memory 🐾</p>}
        </div>
        <div className="mbox insight">
          <h3>Insights</h3>
          <div className="bars">
            {years.map((y) => (
              <div key={y}><i style={{ height: `${(100 * count(y)) / Math.max(...years.map(count))}px` }} />{y}</div>
            ))}
          </div>
          <p className="cap">📷 You've captured {memories.length} {memories.length === 1 ? 'memory' : 'memories'} so far!</p>
        </div>
      </div>

      <div className="mbox">
        <div className="memtop"><h3>Memory Gallery</h3>
          {gallery.length > 4 && <button className="link" onClick={() => setAll(!all)}>{all ? 'Show less' : 'View All →'}</button>}</div>
        <div className="gallery">
          {(all ? gallery : gallery.slice(0, 4)).map((m) => (
            <button key={m.id} onClick={() => setOpen(m)}><img src={m.photo} alt={m.title} /></button>
          ))}
          {!all && gallery.length > 4 && <button className="more" onClick={() => setAll(true)}>+{gallery.length - 4}<br />more</button>}
        </div>
        {!gallery.length && <p>No photos for this view yet.</p>}
      </div>

      {open && (
        <div className="viewer" onClick={() => setOpen(null)}>
          <div className="mbox" onClick={(e) => e.stopPropagation()}>
            <img src={open.photo} alt={open.title} />
            <h3>{open.title}</h3>
            <p>{petName(open.petId)} · {nice(open.date)}<br />{open.note}</p>
            <a href={open.photo} download={`${open.title}.jpg`}>Download</a>{' '}
            <button className="link" onClick={() => { if (confirm('Delete this memory?')) { deleteDoc(doc(db, path, open.id)); setOpen(null) } }}>Delete</button>{' '}
            <button onClick={() => setOpen(null)}>Close</button>
          </div>
        </div>
      )}
    </section>
  )
}

const CSS = `
.mem { overflow-y: auto; min-height: 0; padding: 24px 32px; display: flex; flex-direction: column; gap: 16px; background: var(--mist); }
.mem > * { flex-shrink: 0; }
.mem h2, .mem h3 { font-family: Lora, Georgia, serif; margin: 0; }
.mem p { margin: 6px 0; }
.memtop { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chips select, .chips input { width: auto; padding: 8px 12px; }
.mem .chips button { background: var(--pale); color: var(--plum); }
.mem .chips button.on { background: var(--royal); color: var(--ivory); }
.mbox { background: var(--ivory); border: 1px solid var(--pale); border-radius: 20px; padding: 18px; }
.form { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
.memrow { display: grid; grid-template-columns: minmax(0, 3fr) minmax(220px, 1fr); gap: 16px; }
.line { display: flex; gap: 28px; overflow-x: auto; padding: 24px 8px; min-height: 230px; align-items: center; background: linear-gradient(var(--violet), var(--violet)) 0 40% / 100% 3px no-repeat; }
.stop { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; min-width: 130px; }
.stop img, .stop span { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; display: grid; place-items: center; font-size: 34px; background: var(--ivory); border: 4px solid var(--pale); }
.stop.last img, .stop.last span { width: 110px; height: 110px; border-color: var(--gold); box-shadow: 0 0 24px var(--gold); }
.bars { display: flex; align-items: flex-end; justify-content: space-around; height: 140px; font-size: 13px; }
.bars div { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.bars i { width: 20px; border-radius: 6px 6px 0 0; background: linear-gradient(var(--violet), var(--royal)); }
.cap { background: var(--pale); border-radius: 14px; padding: 12px; }
.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; margin-top: 12px; }
.mem .gallery button { padding: 0; overflow: hidden; aspect-ratio: 4/5; background: var(--plum); }
.gallery img { width: 100%; height: 100%; object-fit: cover; }
.more { font-size: 24px; }
.mem button.link { background: none; color: var(--royal); padding: 4px; }
.viewer { position: fixed; inset: 0; background: rgba(36,25,54,.8); display: grid; place-items: center; padding: 20px; z-index: 20; }
.viewer img { max-width: min(600px, 80vw); max-height: 60vh; border-radius: 14px; display: block; margin-bottom: 10px; }
@media (max-width: 1000px) { .memrow { grid-template-columns: 1fr; } }
`