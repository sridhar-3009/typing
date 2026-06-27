import { createContext, useContext, useReducer, useEffect } from 'react'

const STORAGE_KEY = 'keybr_data'

const defaultState = {
  sessions: [],
  unlockedLetters: ['f', 'j'],
  consecutiveHighAccuracy: 0,
  settings: {
    layout: 'qwerty',
    theme: 'dark',
    soundEnabled: true,
    soundVolume: 0.5,
    fontSize: 'medium',
    showKeyboard: true,
    showFingerGuide: true,
    lessonLength: 'medium',
  },
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState
    const saved = JSON.parse(raw)
    return {
      ...defaultState,
      ...saved,
      settings: { ...defaultState.settings, ...(saved.settings || {}) },
    }
  } catch {
    return defaultState
  }
}

function saveToStorage(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      sessions: state.sessions,
      unlockedLetters: state.unlockedLetters,
      consecutiveHighAccuracy: state.consecutiveHighAccuracy,
      settings: state.settings,
    }))
  } catch {}
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_SESSION': {
      const sessions = [action.payload, ...state.sessions].slice(0, 500)
      return { ...state, sessions }
    }
    case 'UNLOCK_LETTER': {
      if (state.unlockedLetters.includes(action.payload)) return state
      return { ...state, unlockedLetters: [...state.unlockedLetters, action.payload] }
    }
    case 'SET_CONSECUTIVE': {
      return { ...state, consecutiveHighAccuracy: action.payload }
    }
    case 'UPDATE_SETTING': {
      return {
        ...state,
        settings: { ...state.settings, [action.key]: action.value },
      }
    }
    case 'UPDATE_SETTINGS': {
      return { ...state, settings: { ...state.settings, ...action.payload } }
    }
    case 'RESET_PROGRESS': {
      return { ...defaultState, settings: state.settings }
    }
    default:
      return state
  }
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, loadFromStorage)

  useEffect(() => {
    saveToStorage(state)
  }, [state])

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('dark', 'light', 'high-contrast')
    if (state.settings.theme === 'dark') {
      root.classList.add('dark')
    } else if (state.settings.theme === 'high-contrast') {
      root.classList.add('dark', 'high-contrast')
    }
  }, [state.settings.theme])

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
