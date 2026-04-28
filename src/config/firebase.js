import { initializeApp } from 'firebase/app'
import { getAuth }       from 'firebase/auth'
import { getFirestore }  from 'firebase/firestore'

const firebaseConfig = {
  apiKey:            "AIzaSyDbPtArr-YEdFfcqlmVV5_HlI4bmbhNTJ0",
  authDomain:        "flavr-1e1a7.firebaseapp.com",
  projectId:         "flavr-1e1a7",
  storageBucket:     "flavr-1e1a7.firebasestorage.app",
  messagingSenderId: "288203866452",
  appId:             "1:288203866452:web:cde9366f489c05b77f48c1",
  measurementId:     "G-WNLK3TT91J",
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db   = getFirestore(app)
