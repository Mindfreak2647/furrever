import { getFirestore } from 'firebase/firestore'
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyDg-J5ZkxrVdD0Z14avbGcEPcjXdEqkI_g',
  authDomain: 'furrever-ab5ad.firebaseapp.com',
  projectId: 'furrever-ab5ad',
  storageBucket: 'furrever-ab5ad.firebasestorage.app',
  messagingSenderId: '442908238153',
  appId: '1:442908238153:web:9783be4a538dd4ced13a98',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const google = new GoogleAuthProvider()