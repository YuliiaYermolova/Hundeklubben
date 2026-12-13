import '@fontsource-variable/manrope'
import '@fontsource/fraunces/600.css'
import './styles.css'
import {
  CalendarDays,
  Check,
  CircleCheck,
  Dog,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Mail,
  PawPrint,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  UserRound,
  X,
  createIcons
} from 'lucide'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc
} from 'firebase/firestore'
import { auth, db, isConfigured } from './firebase'

const icons = {
  CalendarDays,
  Check,
  CircleCheck,
  Dog,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Mail,
  PawPrint,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  UserRound,
  X
}

const $ = (id) => document.getElementById(id)
const views = ['loadingView', 'configView', 'authView', 'appView']
let authMode = 'login'
let currentUser = null
let dogs = []
let editingDogId = null
let unsubscribeDogs = null
let toastTimer = null

function refreshIcons() {
  createIcons({ icons, attrs: { 'stroke-width': 1.8 } })
}

function showView(viewId) {
  views.forEach((id) => {
    $(id).hidden = id !== viewId
  })
}

function showToast(message, isError = false) {
  clearTimeout(toastTimer)
  $('toastMessage').textContent = message
  $('toast').classList.toggle('error', isError)
  $('toast').hidden = false
  toastTimer = setTimeout(() => {
    $('toast').hidden = true
  }, 5000)
}

function errorMessage(error) {
  const messages = {
    'auth/invalid-credential': 'Feil e-post eller passord.',
    'auth/email-already-in-use': 'Denne e-posten er allerede registrert.',
    'auth/invalid-email': 'Skriv inn en gyldig e-postadresse.',
    'auth/weak-password': 'Passordet må ha minst 6 tegn.',
    'auth/popup-closed-by-user': 'Google-innloggingen ble avbrutt.',
    'auth/unauthorized-domain': 'Dette domenet må legges til under Authorized domains i Firebase Authentication.',
    'auth/operation-not-allowed': 'Denne innloggingsmetoden er ikke slått på i Firebase.',
    'auth/network-request-failed': 'Nettverksfeil. Kontroller internettforbindelsen.',
    'permission-denied': 'Du har ikke tilgang. Kontroller at Firestore-reglene er publisert.'
  }
  return messages[error.code] || 'Noe gikk galt. Prøv igjen.'
}

function setButtonLoading(button, loading, loadingText) {
  if (loading) {
    button.dataset.originalText = button.textContent.trim()
    button.disabled = true
    button.textContent = loadingText
  } else {
    button.disabled = false
    button.textContent = button.dataset.originalText || button.textContent
  }
}

function setAuthMode(mode) {
  authMode = mode
  const isRegister = mode === 'register'
  $('loginTab').setAttribute('aria-selected', String(!isRegister))
  $('registerTab').setAttribute('aria-selected', String(isRegister))
  $('nameGroup').hidden = !isRegister
  $('nameInput').required = isRegister
  $('passwordInput').autocomplete = isRegister ? 'new-password' : 'current-password'
  $('authTitle').textContent = isRegister ? 'Bli medlem' : 'Velkommen tilbake'
  $('authDescription').textContent = isRegister
    ? 'Lag en konto for å registrere hundene dine.'
    : 'Logg inn for å se hundene dine.'
  $('authSubmit').textContent = isRegister ? 'Opprett konto' : 'Logg inn'
  $('authError').hidden = true
}

async function saveProfile(user) {
  const profileRef = doc(db, 'users', user.uid)
  const profile = await getDoc(profileRef)
  if (!profile.exists()) {
    await setDoc(profileRef, {
      name: user.displayName || user.email.split('@')[0],
      email: user.email,
      createdAt: serverTimestamp()
    })
  }
}

function renderDogs() {
  $('dogLoading').hidden = true
  $('dogCount').textContent = String(dogs.length)
  $('dogCountLabel').textContent = dogs.length === 1 ? 'hund' : 'hunder'
  $('dogList').replaceChildren()

  if (dogs.length === 0) {
    const empty = document.createElement('div')
    empty.className = 'empty-state'
    empty.innerHTML = '<i data-lucide="dog" aria-hidden="true"></i><h3>Ingen hunder ennå</h3><p>Bruk skjemaet til å legge til din første hund.</p>'
    $('dogList').append(empty)
    refreshIcons()
    return
  }

  dogs.forEach((dog) => {
    const item = $('dogTemplate').content.cloneNode(true)
    const card = item.querySelector('.dog-card')
    card.dataset.id = dog.id
    item.querySelector('.dog-name').textContent = dog.name
    item.querySelector('.dog-breed').textContent = dog.breed
    item.querySelector('.dog-age').textContent = `${dog.age} år`
    item.querySelector('.edit-dog').setAttribute('aria-label', `Rediger ${dog.name}`)
    item.querySelector('.delete-dog').setAttribute('aria-label', `Slett ${dog.name}`)
    $('dogList').append(item)
  })
  refreshIcons()
}

function subscribeToDogs() {
  if (unsubscribeDogs) unsubscribeDogs()
  $('dogLoading').hidden = false
  $('dogList').replaceChildren()
  const dogsRef = collection(db, 'users', currentUser.uid, 'dogs')
  unsubscribeDogs = onSnapshot(dogsRef, (snapshot) => {
    dogs = snapshot.docs.map((dogDoc) => ({ id: dogDoc.id, ...dogDoc.data() }))
    dogs.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0))
    renderDogs()
  }, (error) => {
    $('dogLoading').hidden = true
    showToast(errorMessage(error), true)
  })
}

function resetDogForm() {
  editingDogId = null
  $('dogForm').reset()
  $('dogFormTitle').textContent = 'Legg til en hund'
  $('dogSubmit').innerHTML = '<i data-lucide="plus" aria-hidden="true"></i><span>Legg til hund</span>'
  $('cancelEditButton').hidden = true
  $('dogFormError').hidden = true
  refreshIcons()
}

function startEditing(dog) {
  editingDogId = dog.id
  $('dogNameInput').value = dog.name
  $('dogAgeInput').value = dog.age
  $('dogBreedInput').value = dog.breed
  $('dogFormTitle').textContent = `Rediger ${dog.name}`
  $('dogSubmit').innerHTML = '<i data-lucide="check" aria-hidden="true"></i><span>Lagre endringer</span>'
  $('cancelEditButton').hidden = false
  $('dogFormError').hidden = true
  $('dogNameInput').focus()
  $('dogForm').scrollIntoView({ behavior: 'smooth', block: 'center' })
  refreshIcons()
}

$('loginTab').addEventListener('click', () => setAuthMode('login'))
$('registerTab').addEventListener('click', () => setAuthMode('register'))
$('reloadButton').addEventListener('click', () => window.location.reload())
$('closeToast').addEventListener('click', () => { $('toast').hidden = true })
$('cancelEditButton').addEventListener('click', resetDogForm)

$('authForm').addEventListener('submit', async (event) => {
  event.preventDefault()
  const form = event.currentTarget
  if (!form.reportValidity()) return
  $('authError').hidden = true
  setButtonLoading($('authSubmit'), true, authMode === 'register' ? 'Oppretter konto …' : 'Logger inn …')

  try {
    const email = $('emailInput').value.trim()
    const password = $('passwordInput').value
    if (authMode === 'register') {
      const credential = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(credential.user, { displayName: $('nameInput').value.trim() })
      $('userName').textContent = $('nameInput').value.trim()
      await saveProfile(credential.user)
      showToast('Kontoen din er opprettet.')
    } else {
      await signInWithEmailAndPassword(auth, email, password)
    }
    form.reset()
  } catch (error) {
    $('authError').textContent = errorMessage(error)
    $('authError').hidden = false
  } finally {
    setButtonLoading($('authSubmit'), false)
    setAuthMode(authMode)
  }
})

$('googleButton').addEventListener('click', async () => {
  $('authError').hidden = true
  $('googleButton').disabled = true
  try {
    const credential = await signInWithPopup(auth, new GoogleAuthProvider())
    await saveProfile(credential.user)
  } catch (error) {
    $('authError').textContent = errorMessage(error)
    $('authError').hidden = false
  } finally {
    $('googleButton').disabled = false
  }
})

$('logoutButton').addEventListener('click', async () => {
  try {
    await signOut(auth)
    resetDogForm()
    showToast('Du er logget ut.')
  } catch (error) {
    showToast(errorMessage(error), true)
  }
})

$('dogForm').addEventListener('submit', async (event) => {
  event.preventDefault()
  const form = event.currentTarget
  if (!form.reportValidity()) return
  const name = $('dogNameInput').value.trim()
  const breed = $('dogBreedInput').value.trim()
  const age = Number($('dogAgeInput').value)
  if (!name || !breed || !Number.isFinite(age) || age < 0 || age > 40) {
    $('dogFormError').textContent = 'Kontroller at alle feltene er fylt inn og at alderen er mellom 0 og 40 år.'
    $('dogFormError').hidden = false
    return
  }

  $('dogFormError').hidden = true
  $('dogSubmit').disabled = true
  try {
    if (editingDogId) {
      await updateDoc(doc(db, 'users', currentUser.uid, 'dogs', editingDogId), { name, age, breed })
      showToast(`${name} er oppdatert.`)
    } else {
      await addDoc(collection(db, 'users', currentUser.uid, 'dogs'), {
        name,
        age,
        breed,
        createdAt: serverTimestamp()
      })
      showToast(`${name} er lagt til.`)
    }
    resetDogForm()
  } catch (error) {
    $('dogFormError').textContent = errorMessage(error)
    $('dogFormError').hidden = false
  } finally {
    $('dogSubmit').disabled = false
  }
})

$('dogList').addEventListener('click', async (event) => {
  const button = event.target.closest('button')
  if (!button) return
  const card = button.closest('.dog-card')
  const dog = dogs.find((item) => item.id === card.dataset.id)
  if (!dog) return

  if (button.classList.contains('edit-dog')) {
    startEditing(dog)
    return
  }

  if (button.classList.contains('delete-dog') && window.confirm(`Vil du slette ${dog.name}?`)) {
    button.disabled = true
    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'dogs', dog.id))
      if (editingDogId === dog.id) resetDogForm()
      showToast(`${dog.name} er slettet.`)
    } catch (error) {
      button.disabled = false
      showToast(errorMessage(error), true)
    }
  }
})

refreshIcons()

if (!isConfigured) {
  showView('configView')
} else {
  showView('loadingView')
  onAuthStateChanged(auth, (user) => {
    currentUser = user
    if (user) {
      $('userEmail').textContent = user.email
      $('userName').textContent = user.displayName || user.email.split('@')[0]
      showView('appView')
      subscribeToDogs()
    } else {
      if (unsubscribeDogs) unsubscribeDogs()
      unsubscribeDogs = null
      dogs = []
      setAuthMode('login')
      $('authForm').reset()
      showView('authView')
    }
  }, (error) => {
    showView('authView')
    showToast(errorMessage(error), true)
  })
}
