import { useEffect, useState, type FormEvent } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import { ART } from './petArt'

// Page styles live here so this is the only file to copy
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

type Pet = { id: string } & Record<string, string>

const SPECIES: [string, string][] = [
  ['Dog', '🐶'], ['Cat', '🐱'], ['Bird', '🦜'], ['Rabbit', '🐰'],
  ['Fish', '🐠'], ['Reptile', '🦎'], ['Small mammal', '🐹'], ['Other', '🐾'],
]

const BREEDS: Record<string, string[]> = {
  Dog: ['Indian pariah dog', 'Labrador Retriever', 'Golden Retriever', 'German Shepherd', 'Indian Spitz', 'Pug', 'Beagle', 'Shih Tzu', 'Rottweiler', 'Siberian Husky', 'Pomeranian', 'Dachshund', 'Rajapalayam dog', 'Mudhol Hound'],
  Cat: ['Persian cat', 'Siamese cat', 'Maine Coon', 'Bengal cat', 'British Shorthair', 'Ragdoll', 'Himalayan cat', 'Bombay cat'],
  Bird: ['Budgerigar', 'Cockatiel', 'Lovebird', 'Indian ringneck parrot', 'African grey parrot', 'Zebra finch'],
  Rabbit: ['Holland Lop', 'Netherland Dwarf rabbit', 'Lionhead rabbit', 'Flemish Giant rabbit', 'Angora rabbit'],
  Fish: ['Goldfish', 'Siamese fighting fish', 'Guppy', 'Angelfish', 'Koi'],
  Reptile: ['Red-eared slider', 'Indian star tortoise', 'Leopard gecko', 'Bearded dragon'],
  'Small mammal': ['Golden hamster', 'Roborovski hamster', 'Guinea pig', 'Gerbil', 'Fancy mouse'],
}

// Optional details, filled in later
const DETAILS: [string, [string, string][]][] = [
  ['The basics', [['age', 'Age'], ['birthday', 'Birthday'], ['sex', 'Sex'], ['weight', 'Weight']]],
  ['Personality and behaviour', [['nature', 'Personality'], ['activity', 'Activity level'], ['likes', 'Favourite things']]],
  ['Health profile', [['vaccinated', 'Vaccination status'], ['health', 'Allergies or conditions']]],
  ['Food and nutrition', [['food', 'Usual food'], ['meals', 'Meals per day']]],
  ['Daily lifestyle', [['routine', 'Daily routine'], ['bath', 'Last bath or grooming']]],
  ['Adoption and background', [['adopted', 'Adoption date'], ['story', 'Their story']]],
]
const KEYS = ['breed', 'photo', ...DETAILS.flatMap(([, f]) => f.map(([k]) => k))]
const completion = (p: Pet) =>
  Math.round((100 * (2 + KEYS.filter((k) => p[k] && !(k === 'photo' && p.sample)).length)) / (2 + KEYS.length))

const STEPS = ['Meet Your Companion', 'The Basics', 'Personality & Behaviour', 'Health Profile', 'Food & Nutrition', 'Daily Lifestyle', 'Adoption & Background', 'Review & Create']
const DATES = ['birthday', 'adopted']

const getJson = (url: string) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null)

// A sample picture of the same kind of pet, used when no photo is uploaded
async function samplePhoto(species: string, breed: string) {
  const known = breed && breed !== 'Mixed breed' && breed !== 'Not sure'
  if (species === 'Dog' && known) {
    const list: Record<string, string[]> = (await getJson('https://dog.ceo/api/breeds/list/all'))?.message || {}
    const squash = (t: string) => t.toLowerCase().replace(/ /g, '')
    const paths = Object.entries(list).flatMap(([main, subs]) =>
      subs.length ? subs.map((s) => [`${s}${main}`, `${main}/${s}`]) : [[main, main]])
    const match = paths.find(([name]) => name === squash(breed))
    if (match) {
      const data = await getJson(`https://dog.ceo/api/breed/${match[1]}/images/random`)
      if (data?.message) return data.message as string
    }
  }
  for (const title of [known ? breed : '', species]) {
    if (!title) continue
    const data = await getJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`)
    if (data?.type === 'standard' && data.thumbnail) return data.thumbnail.source as string
  }
  return ''
}

async function shrink(file: File) {
  const img = await createImageBitmap(file)
  const scale = Math.min(1, 500 / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = img.width * scale
  canvas.height = img.height * scale
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.8)
}

type Props = { startAdd?: boolean; onAsk: (text: string) => void; onExplore?: () => void }

export default function MyPets({ startAdd, onAsk, onExplore }: Props) {
  const path = `users/${auth.currentUser!.uid}/pets`
  const [pets, setPets] = useState<Pet[]>([])
  const [screen, setScreen] = useState(startAdd ? 'add' : 'list') // list, add, done, or a pet's id
  const [form, setForm] = useState<Record<string, string>>({})
  const [newPet, setNewPet] = useState<Pet | null>(null)
  const [saved, setSaved] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [step, setStep] = useState(0)
  const [more, setMore] = useState(false)
  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }))

  useEffect(() => onSnapshot(collection(db, path), (s) =>
    setPets(s.docs.map((d) => ({ id: d.id, ...d.data() }) as Pet))
  ), [path])

  function open(next: string, values: Record<string, string> = {}) {
    setForm(values)
    setError('')
    setStep(0)
    setMore(false)
    setScreen(next)
  }

  async function pickPhoto(file?: File) {
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024)
      return setError('Please choose a JPG or PNG up to 5 MB.')
    try {
      set('photo', await shrink(file))
      setError('')
    } catch {
      setError('Could not read that image.')
    }
  }

  const speciesName = () => (form.species === 'Other' ? (form.other || '').trim() : form.species)

  function missing() {
    if (!(form.name || '').trim()) return "Please enter your pet's name."
    if (!speciesName()) return 'Please choose a species.'
    return ''
  }

  function goNext(e: FormEvent) {
    e.preventDefault()
    const problem = missing()
    setError(problem)
    if (problem) return
    if (step < STEPS.length - 1) setStep(step + 1)
    else register()
  }

  async function register() {
    const problem = missing()
    if (problem) return setError(problem)
    const name = form.name.trim()
    const species = speciesName()
    setBusy(true)
    try {
      const pet: Record<string, string> = { name, species, breed: (form.breed || '').trim() }
      for (const [, fields] of DETAILS) for (const [key] of fields) if (form[key]) pet[key] = form[key].trim()
      pet.photo = form.photo || (await samplePhoto(species, pet.breed))
      if (!form.photo && pet.photo) pet.sample = 'yes'
      const ref = await addDoc(collection(db, path), pet)
      setNewPet({ ...pet, id: ref.id })
      open('done')
    } catch {
      setError('Could not save your pet. Please try again.')
    }
    setBusy(false)
  }

  // Saves each answer as soon as you leave the box
  async function autoSave(key: string, value: string) {
    try {
      await updateDoc(doc(db, path, screen), { [key]: value })
      setSaved('Saved ✓')
    } catch {
      setSaved('Could not save. Please try again.')
    }
  }

  const hello = (
    <p className="hello">Hello, {auth.currentUser?.displayName?.split(' ')[0] || 'there'}! <span>Happy Pet Parenting 💜</span></p>
  )

  const shown = more ? SPECIES : SPECIES.slice(0, 5)

  if (screen === 'add') return (
    <section className="page pets addpet">
      <style>{STYLES}</style>
      <div className="who">
        {auth.currentUser?.photoURL
          ? <img src={auth.currentUser.photoURL} alt="" referrerPolicy="no-referrer" />
          : <span>🐾</span>}
        {hello}
      </div>

      <div className="sheet">
        <div className="banner" style={{ backgroundImage: `linear-gradient(90deg, var(--pale) 40%, transparent 68%), url(${ART.banner})` }}>
          <h2>🐾 Add a Pet</h2>
          <h3>Every little life deserves<br />a place in your heart.</h3>
          <p>Let's get to know your companion. We'll create a personalised profile to make caring for them easier.</p>
        </div>

        <ol className="steps">
          {STEPS.map((title, i) => (
            <li key={title} className={i === step ? 'now' : i < step ? 'past' : ''}>
              <button type="button" disabled={i > 0 && !!missing()} onClick={() => setStep(i)}>{i + 1}</button>
              <span>{title}</span>
            </li>
          ))}
        </ol>

        <form onSubmit={goNext} noValidate>
          <div className="title">
            <span>🐾</span>
            <div>
              <h3>{STEPS[step]}</h3>
              <p>{step === 0 ? 'Tell us about your pet. This helps us personalise your experience.'
                : step === 7 ? 'Check the details, then create the profile.'
                : 'Everything here is optional. Skip what you do not know.'}</p>
            </div>
          </div>

          {step === 0 && <>
            <div className="name-species">
              <label><b>Pet's Name <em>*</em></b>
                <input value={form.name || ''} placeholder="🐾  e.g. Bruno" onChange={(e) => set('name', e.target.value)} />
              </label>
              <div>
                <b>Species <em>*</em></b>
                <div className="species" role="radiogroup" aria-label="Species">
                  {shown.map(([name, icon]) => (
                    <button type="button" role="radio" aria-checked={form.species === name} key={name}
                      onClick={() => setForm((f) => ({ ...f, species: name, breed: '' }))}>
                      {ART[name] ? <img src={ART[name]} alt="" /> : <span>{icon}</span>}
                      {name}
                    </button>
                  ))}
                  {!more && (
                    <button type="button" onClick={() => setMore(true)}><span>🐾</span>More</button>
                  )}
                </div>
              </div>
            </div>
            {form.species === 'Other' && (
              <label><b>Which animal? <em>*</em></b>
                <input value={form.other || ''} onChange={(e) => set('other', e.target.value)} />
              </label>
            )}

            <div className="breed-row">
              <label><b>Breed</b>
                <input list="breeds" value={form.breed || ''} placeholder="🔍  Search breed..." onChange={(e) => set('breed', e.target.value)} />
                <datalist id="breeds">
                  {[...(BREEDS[form.species] || []), 'Mixed breed', 'Not sure'].map((x) => <option key={x} value={x} />)}
                </datalist>
              </label>
              <div>
                <b>Not sure?</b>
                <label className="check">
                  <input type="checkbox" checked={form.breed === 'Not sure'} onChange={(e) => set('breed', e.target.checked ? 'Not sure' : '')} />
                  I'm not sure
                </label>
              </div>
            </div>

            <b>Add a Photo <small>(Optional)</small></b>
            <div className="photo-row">
              <label className="drop">
                {form.photo ? <img className="pet-photo" src={form.photo} alt="Preview" /> : <span>📷</span>}
                <div>
                  <b>{form.photo ? 'Change photo' : 'Upload a photo or take a picture'}</b>
                  <small>JPG, PNG (Max 5MB)</small>
                </div>
                <input type="file" accept="image/png,image/jpeg" onChange={(e) => pickPhoto(e.target.files?.[0])} />
              </label>
              <p className="note">♡ A photo helps us create a more personalised profile!</p>
            </div>
          </>}

          {step > 0 && step < 7 && DETAILS[step - 1][1].map(([key, label]) => (
            <label key={key}><b>{label}</b>
              <input type={DATES.includes(key) ? 'date' : 'text'} value={form[key] || ''} onChange={(e) => set(key, e.target.value)} />
            </label>
          ))}

          {step === 7 && (
            <ul className="review">
              {form.photo && <img className="pet-photo" src={form.photo} alt="" />}
              <li><b>Name:</b> {form.name}</li>
              <li><b>Species:</b> {speciesName()}</li>
              <li><b>Breed:</b> {form.breed || 'Not added'}</li>
              {DETAILS.flatMap(([, f]) => f).filter(([k]) => form[k]).map(([k, label]) => (
                <li key={k}><b>{label}:</b> {form[k]}</li>
              ))}
            </ul>
          )}

          {error && <p role="alert"><b>{error}</b></p>}
          <div className="actions foot">
            <button type="button" className="ghost" onClick={() => (step ? setStep(step - 1) : open('list'))}>← Back</button>
            {step < 7 && <button type="button" className="quick" disabled={busy} onClick={register}>Skip the rest and add my pet</button>}
            <button disabled={busy}>{busy ? 'Adding…' : step < 7 ? 'Continue →' : 'Create Profile →'}</button>
          </div>
        </form>
      </div>
    </section>
  )

  if (screen === 'done') return (
    <section className="page pets">
      <style>{STYLES}</style>
      <div className="card center">
        <h2>🎉 Welcome, {newPet?.name}!</h2>
        <p>Your companion is registered. Complete the profile whenever you like.</p>
        <div className="actions">
          <button className="ghost" onClick={() => (onExplore ? onExplore() : open('list'))}>Explore Furrever</button>
          <button onClick={() => newPet && open(newPet.id, newPet)}>Complete Profile Now</button>
        </div>
      </div>
    </section>
  )

  const editing = pets.find((p) => p.id === screen)
  if (editing) return (
    <section className="page pets">
      <style>{STYLES}</style>
      <h2>{editing.name}'s profile</h2>
      <p>Everything here is optional and saves automatically. {saved}</p>
      <form className="register" onSubmit={(e) => e.preventDefault()}>
        {DETAILS.map(([title, fields]) => (
          <fieldset className="card" key={title}>
            <legend>{title}</legend>
            {fields.map(([key, label]) => (
              <label key={key}>{label}
                <input type={key === 'birthday' || key === 'adopted' ? 'date' : 'text'} value={form[key] || ''}
                  onChange={(e) => set(key, e.target.value)} onBlur={(e) => autoSave(key, e.target.value.trim())} />
              </label>
            ))}
          </fieldset>
        ))}
        {error && <p role="alert"><b>{error}</b></p>}
        <div className="actions">
          <button type="button" className="ghost" onClick={() => open('list')}>Skip for now</button>
          <button type="button" onClick={() => open('list')}>Done</button>
        </div>
      </form>
    </section>
  )

  return (
    <section className="page pets">
      <style>{STYLES}</style>
      {hello}
      <div className="actions">
        <h2>My Pets</h2>
        <button onClick={() => open('add')}>+ Add a Pet</button>
      </div>
      {!pets.length && <p className="card center">No pets yet. Add your first companion 🐾</p>}
      {pets.map((p) => (
        <div className="card pet" key={p.id}>
          {p.photo ? <img className="pet-photo" src={p.photo} alt={p.name} /> : <span className="pet-photo">🐾</span>}
          <div>
            <h3>{p.name}</h3>
            <p>{p.species}{p.breed && ` · ${p.breed}`}{p.sample && <small> · sample photo</small>}</p>
            <progress max={100} value={completion(p)} /> <small>Profile {completion(p)}% complete</small>
            <div className="row-buttons">
              <button onClick={() => open(p.id, p)}>Complete profile</button>
              <button className="ghost" onClick={() => onAsk(`Give me a simple daily care plan for my ${p.breed || ''} ${p.species} named ${p.name}${p.age ? `, aged ${p.age}` : ''}${p.health ? `. Health notes: ${p.health}` : ''}.`)}>Care plan</button>
              <button className="ghost" onClick={() => confirm(`Remove ${p.name}?`) && deleteDoc(doc(db, path, p.id))}>Remove</button>
            </div>
          </div>
        </div>
      ))}
    </section>
  )
}