import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { auth, db } from './firebase'

export type Pet = { id: string } & Record<string, string>

export const petsPath = () => `users/${auth.currentUser!.uid}/pets`

export function usePets() {
  const [pets, setPets] = useState<Pet[]>([])
  useEffect(() => onSnapshot(collection(db, petsPath()), (s) =>
    setPets(s.docs.map((d) => ({ id: d.id, ...d.data() }) as Pet))
  ), [])
  return pets
}

export const describe = (p: Pet) =>
  Object.entries(p).filter(([k, v]) => v && !['id', 'photo', 'sample'].includes(k))
    .map(([k, v]) => `${k}: ${v}`).join(', ')