import { useEffect, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from './firebase'

type Pet = { id: string } & Record<string, string>

// [key, question, choices]  (no choices = typed answer)
const QUESTIONS: [string, [string, string, string[]?][]][] = [
  ['About your pet', [
    ['name', "What is your pet's name?"],
    ['species', 'What kind of pet? (dog, cat, rabbit, parrot…)'],
    ['breed', 'Breed or type, if you know it'],
    ['age', 'How old? (e.g. 4 months)'],
    ['sex', 'Sex', ['Male', 'Female', 'Not sure']],
    ['weight', 'Approximate weight'],
  ]],
  ['Personality', [
    ['nature', 'Which describes them best?', ['Playful', 'Calm', 'Shy', 'Curious', 'Protective']],
    ['activity', 'How active are they?', ['Low', 'Medium', 'High']],
    ['likes', 'What do they love? (toys, games, treats)'],
  ]],
  ['Daily care', [
    ['food', 'What do they usually eat?'],
    ['meals', 'Meals per day', ['1', '2', '3', '4 or more', 'Free feeding']],
    ['bath', 'Last bath or grooming'],
  ]],
  ['Health', [
    ['vaccinated', 'Vaccinations up to date?', ['Yes', 'No', 'Not sure', 'Not applicable']],
    ['health', 'Allergies or health problems'],
  ]],
]

const describe = (p: Pet) =>
  Object.entries(p).filter(([k, v]) => k !== 'id' && k !== 'photo' && k !== 'sample' && v).map(([k, v]) => `${k}: ${v}`).join(', ')
type Ask = { onAsk: (text: string) => void }

function usePets() {
  const [pets, setPets] = useState<Pet[]>([])
  const path = `users/${auth.currentUser!.uid}/pets`
  useEffect(() => onSnapshot(collection(db, path), (s) =>
    setPets(s.docs.map((d) => ({ id: d.id, ...d.data() }) as Pet))
  ), [path])
  return { pets, path }
}

// Shrink the photo so it fits inside the pet's database record
async function shrink(file: File) {
  const img = await createImageBitmap(file)
  const scale = Math.min(1, 400 / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = img.width * scale
  canvas.height = img.height * scale
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.8)
}

const getJson = (url: string) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null)

const BREEDS: Record<string, string[]> = {
  Dog: ['Indian pariah dog', 'Labrador Retriever', 'Golden Retriever', 'German Shepherd', 'Indian Spitz', 'Pug', 'Beagle', 'Shih Tzu', 'Rottweiler', 'Siberian Husky', 'Pomeranian', 'Dachshund', 'Rajapalayam dog', 'Mudhol Hound'],
  Cat: ['Persian cat', 'Siamese cat', 'Maine Coon', 'Bengal cat', 'British Shorthair', 'Ragdoll', 'Himalayan cat', 'Bombay cat'],
  Rabbit: ['Holland Lop', 'Netherland Dwarf rabbit', 'Lionhead rabbit', 'Flemish Giant rabbit', 'Angora rabbit'],
  Bird: ['Budgerigar', 'Cockatiel', 'Lovebird', 'Indian ringneck parrot', 'African grey parrot', 'Zebra finch'],
  Fish: ['Goldfish', 'Siamese fighting fish', 'Guppy', 'Angelfish', 'Koi'],
  Hamster: ['Golden hamster', 'Roborovski hamster', 'Winter white dwarf hamster'],
  'Guinea pig': ['Abyssinian guinea pig', 'Peruvian guinea pig'],
  Turtle: ['Red-eared slider', 'Indian star tortoise'],
}

// Every dog.ceo breed as a readable name, mapped to its photo path
async function dogBreeds() {
  const list: Record<string, string[]> = (await getJson('https://dog.ceo/api/breeds/list/all'))?.message || {}
  const found: Record<string, string> = {}
  for (const [main, subs] of Object.entries(list)) {
    if (!subs.length) found[main] = main
    for (const sub of subs) found[`${sub} ${main}`] = `${main}/${sub}`
  }
  return found
}

const squash = (text: string) => text.toLowerCase().replace(/ /g, '')

// Random photo for a matching dog breed, otherwise the Wikipedia picture
async function samplePhoto(species = '', breed = '') {
  const kind = species.trim().toLowerCase()
  const name = breed.trim()
  if (kind === 'dog' && name) {
    const match = Object.entries(await dogBreeds()).find(([n]) => squash(n) === squash(name))
    if (match) {
      const data = await getJson(`https://dog.ceo/api/breed/${match[1]}/images/random`)
      if (data?.message) return data.message as string
    }
  }
  for (const title of [name, name && `${name} ${kind}`, kind]) {
    if (!title) continue
    const data = await getJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`)
    if (data?.type === 'standard' && data.thumbnail) return data.thumbnail.source as string
  }
  return ''
}

export function AddPet({ onAsk }: Ask) {
  const { pets, path } = usePets()
  const [form, setForm] = useState<Record<string, string>>({})
  const set = (key: string, value: string) => setForm({ ...form, [key]: value })

  const [saving, setSaving] = useState(false)
  const [sample, setSample] = useState('')
  const [dogs, setDogs] = useState<string[]>([])

  useEffect(() => {
    dogBreeds().then((found) => setDogs(Object.keys(found)))
  }, [])

  // Show a matching photo shortly after the type or breed changes
  useEffect(() => {
    let current = true
    setSample('')
    const timer = setTimeout(async () => {
      const url = form.species ? await samplePhoto(form.species, form.breed) : ''
      if (current) setSample(url)
    }, 600)
    return () => { current = false; clearTimeout(timer) }
  }, [form.species, form.breed])

  const kind = Object.keys(BREEDS).find((k) => squash(k) === squash(form.species || ''))
  const own = kind ? BREEDS[kind] : []
  const known = new Set(own.map(squash))
  const suggestions: Record<string, string[]> = {
    species: Object.keys(BREEDS),
    breed: kind === 'Dog' ? [...own, ...dogs.filter((d) => !known.has(squash(d)))] : own,
  }

  async function save() {
    setSaving(true)
    try {
      const pet = { ...form }
      if (!pet.photo) {
        pet.photo = sample || (await samplePhoto(pet.species, pet.breed))
        if (pet.photo) pet.sample = 'yes'
      }
      await addDoc(collection(db, path), pet)
      setForm({})
    } catch {
      alert('Could not save. Check your Firestore rules.')
    }
    setSaving(false)
  }

  return (
    <section className="page">
      <h2>Tell us about your pet</h2>
      <label className="card">
        Photo of your pet (optional)
        <input type="file" accept="image/*" key={form.photo ? 'set' : 'empty'}
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (!file) return
            try {
              const photo = await shrink(file)
              setForm((f) => ({ ...f, photo }))
            } catch {
              alert('Could not read that image. Try a JPG or PNG.')
            }
          }} />
        {form.photo && <img className="pet-photo" src={form.photo} alt="Preview" />}
      </label>
      {QUESTIONS.map(([title, questions]) => (
        <fieldset className="card" key={title}>
          <legend>{title}</legend>
          {questions.map(([key, label, choices]) => (
            <label key={key}>
              {label}
              {choices ? (
                <select value={form[key] || ''} onChange={(e) => set(key, e.target.value)}>
                  <option value="">Choose…</option>
                  {choices.map((c) => <option key={c}>{c}</option>)}
                </select>
              ) : (
                <>
                  <input value={form[key] || ''} onChange={(e) => set(key, e.target.value)}
                    list={suggestions[key] ? `${key}-options` : undefined} />
                  {suggestions[key] && (
                    <datalist id={`${key}-options`}>
                      {suggestions[key].map((s) => <option key={s} value={s} />)}
                    </datalist>
                  )}
                </>
              )}
            </label>
          ))}
        </fieldset>
      ))}
      {!form.photo && sample && (
        <div className="card">
          <img className="pet-photo" src={sample} alt="Sample" />
          <small>Sample photo of this kind of pet</small>
        </div>
      )}
      <button disabled={!form.name || !form.species || saving} onClick={save}>{saving ? 'Saving…' : 'Save pet'}</button>
      <button disabled={!form.species} onClick={() => onAsk(
        `Suggest 8 names with meanings, including some Indian names, for my new pet. ${describe({ ...form, id: '', name: '' })}`
      )}>Need a name? Suggest some</button>

      <h3>My pets</h3>
      {pets.map((p) => (
        <div className="card" key={p.id}>
          {p.photo && <img className="pet-photo" src={p.photo} alt={p.name} />}
          {p.sample && <small>Sample photo<br /></small>}
          <b>{p.name}</b> · {p.species} · {p.age}{' '}
          <button onClick={() => onAsk(`Give me a simple daily care plan for my pet. ${describe(p)}`)}>Care plan</button>{' '}
          <button onClick={() => confirm(`Remove ${p.name}?`) && deleteDoc(doc(db, path, p.id))}>Remove</button>
        </div>
      ))}
    </section>
  )
}

export function Tricks({ onAsk }: Ask) {
  const { pets } = usePets()
  return (
    <section className="page">
      <h2>Teach tricks</h2>
      {!pets.length && <p>Add a pet first.</p>}
      {pets.map((p) => (
        <div className="card" key={p.id}>
          <b>{p.name}</b> ({p.species}){' '}
          <button onClick={() => onAsk(
            `Suggest 5 tricks my pet can safely learn, easiest first, with short reward-based steps. If unsuited to tricks, suggest enrichment. ${describe(p)}`
          )}>Suggest tricks</button>{' '}
          <a target="_blank" rel="noreferrer"
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${p.species} trick training`)}`}>▶ Videos</a>
        </div>
      ))}
    </section>
  )
}

export function Store() {
  const items = ['Pet bed', 'Feeding bowls', 'Leash and harness', 'Pet carrier', 'Grooming kit', 'Chew toys', 'Cat litter tray', 'Bird cage', 'Aquarium filter']
  return (
    <section className="page">
      <h2>Pet Store</h2>
      <p>Links open a search on Amazon.in. Check size and safety for your pet.</p>
      {items.map((i) => (
        <a className="card" key={i} target="_blank" rel="noreferrer"
          href={`https://www.amazon.in/s?k=${encodeURIComponent(i + ' for pets')}`}>{i} →</a>
      ))}
    </section>
  )
}

export function About() {
  return (
    <section className="page">
      <h2>About us</h2>
      <p>Furrever helps pet parents look after their pets: saved profiles, trick training and an AI chat.</p>
      <p>It gives general guidance and is not a replacement for a vet.</p>
    </section>
  )
}