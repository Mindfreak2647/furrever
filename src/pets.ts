import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { auth, db } from './firebase'

export type Pet = { id: string } & Record<string, string>

function ageFrom(birthday: string) {
  const b = new Date(birthday + 'T00:00'), n = new Date()
  const months = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth() - (n.getDate() < b.getDate() ? 1 : 0)
  return months < 0 ? '' : `${Math.floor(months / 12)} years ${months % 12} months`
}

export const petsPath = () => `users/${auth.currentUser!.uid}/pets`

export function usePets() {
  const [pets, setPets] = useState<Pet[]>([])
  useEffect(() => onSnapshot(collection(db, petsPath()), (s) =>
    setPets(s.docs.map((d) => {
      const pet = { id: d.id, ...d.data() } as Pet
      return pet.birthday ? { ...pet, age: ageFrom(pet.birthday) } : pet
    }))
  ), [])
  return pets
}

export const describe = (p: Pet) =>
  Object.entries(p).filter(([k, v]) => v && !['id', 'photo', 'sample'].includes(k))
    .map(([k, v]) => `${k}: ${v}`).join(', ')