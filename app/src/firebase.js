import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const config = {
  apiKey: 'AIzaSyBiPvPcKg2H5lVKIXamiFKRrm-5HXu0yPg',
  authDomain: 'hundeklubben-304ae.firebaseapp.com',
  projectId: 'hundeklubben-304ae',
  storageBucket: 'hundeklubben-304ae.firebasestorage.app',
  messagingSenderId: '536562085820',
  appId: '1:536562085820:web:38c5b20ff27895b35685b9'
}

export const isConfigured = Boolean(
  config.apiKey &&
  config.apiKey !== 'lim-inn-her' &&
  config.authDomain &&
  config.projectId &&
  config.projectId !== 'prosjektet-ditt' &&
  config.appId
)

let auth = null
let db = null

if (isConfigured) {
  const app = initializeApp(config)
  auth = getAuth(app)
  db = getFirestore(app)
}

export { auth, db }
