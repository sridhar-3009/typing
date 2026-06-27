import { useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Keyboard, BarChart2, Users, Settings as SettingsIcon, Trophy, UserCircle, LogIn } from 'lucide-react'
import { AppProvider } from './context/AppContext.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { ToastProvider } from './components/Toast.jsx'
import HomePage         from './pages/HomePage.jsx'
import LessonPage       from './pages/LessonPage.jsx'
import StatsPage        from './pages/StatsPage.jsx'
import MultiplayerPage  from './pages/MultiplayerPage.jsx'
import ProfilePage      from './pages/ProfilePage.jsx'
import LeaderboardPage  from './pages/LeaderboardPage.jsx'
import Settings         from './components/Settings.jsx'
import AuthModal        from './components/AuthModal.jsx'

const NAV = [
  { to: '/lesson',      icon: Keyboard,  label: 'Practice'     },
  { to: '/stats',       icon: BarChart2, label: 'Stats'        },
  { to: '/leaderboard', icon: Trophy,    label: 'Leaderboard'  },
  { to: '/multiplayer', icon: Users,     label: 'Race'         },
]

function NavBar({ onOpenSettings, onOpenAuth }) {
  const { user, logout } = useAuth()
  return (
    <header style={{ background: 'rgba(10,10,10,0.92)', borderBottom: '1px solid #1e1e1e', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 40 }}>
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <NavLink to="/" className="font-mono font-bold text-xl tracking-tight text-white select-none">
          type<span style={{ color: '#888' }}>fast</span>
        </NavLink>
        <nav className="flex items-center gap-0.5">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}>
              {({ isActive }) => (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-sans transition-all cursor-pointer"
                  style={{ color: isActive ? '#fff' : '#666', background: isActive ? '#1e1e1e' : 'transparent' }}>
                  <Icon size={14} /> {label}
                </span>
              )}
            </NavLink>
          ))}

          {/* Profile or sign-in */}
          {user ? (
            <NavLink to="/profile">
              {({ isActive }) => (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-sans transition-all cursor-pointer ml-1"
                  style={{ color: isActive ? '#fff' : '#666', background: isActive ? '#1e1e1e' : 'transparent' }}>
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold"
                    style={{ background: '#2a2a2a', color: '#aaa' }}>
                    {user.username?.slice(0, 2).toUpperCase()}
                  </div>
                  {user.username}
                </span>
              )}
            </NavLink>
          ) : (
            <button onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-sans transition-all ml-1"
              style={{ color: '#555' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#ccc')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#555')}>
              <LogIn size={14} /> Sign in
            </button>
          )}

          <button onClick={onOpenSettings}
            className="flex items-center px-2.5 py-1.5 rounded-lg transition-all ml-1"
            style={{ color: '#555' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#ccc')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#555')}>
            <SettingsIcon size={15} />
          </button>
        </nav>
      </div>
    </header>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname}
        initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.15 }}
        className="flex-1">
        <Routes location={location}>
          <Route path="/"            element={<HomePage />}        />
          <Route path="/lesson"      element={<LessonPage />}      />
          <Route path="/stats"       element={<StatsPage />}       />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/multiplayer" element={<MultiplayerPage />} />
          <Route path="/profile"     element={<ProfilePage />}     />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

function AppShell() {
  const [showSettings, setShowSettings] = useState(false)
  const [showAuth,     setShowAuth]     = useState(false)
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0a0a0a' }}>
      <NavBar onOpenSettings={() => setShowSettings(true)} onOpenAuth={() => setShowAuth(true)} />
      <AnimatedRoutes />
      <AnimatePresence>
        {showSettings && <Settings onClose={() => setShowSettings(false)} />}
        {showAuth     && <AuthModal onClose={() => setShowAuth(false)} />}
      </AnimatePresence>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </ToastProvider>
      </AppProvider>
    </AuthProvider>
  )
}
