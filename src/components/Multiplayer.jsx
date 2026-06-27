import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { io } from 'socket.io-client'
import { Users, Play, Copy, Check, Trophy, Wifi, WifiOff, RefreshCw } from 'lucide-react'
import TypingArea from './TypingArea.jsx'
import { useTypingEngine } from '../hooks/useTypingEngine.js'

const ANIMALS = ['Tiger', 'Fox', 'Wolf', 'Bear', 'Hawk', 'Lynx', 'Orca', 'Puma', 'Seal', 'Crow']
const COLORS = ['#4ade80', '#60a5fa', '#f59e0b', '#ec4899', '#a78bfa', '#34d399']

function randomAnimal() {
  return ANIMALS[Math.floor(Math.random() * ANIMALS.length)] + Math.floor(Math.random() * 99)
}

function PlayerBar({ player, isMe }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ backgroundColor: player.color }}
      />
      <span className={`text-sm font-sans flex-1 ${isMe ? 'text-white font-semibold' : 'text-gray-300'}`}>
        {player.name} {isMe && '(you)'}
      </span>
      <div className="flex-1 bg-gray-700 rounded-full h-2 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${player.progress || 0}%`, backgroundColor: player.color }}
        />
      </div>
      <span className="text-xs text-gray-400 font-mono w-12 text-right">
        {player.finished ? `${player.wpm} WPM` : `${Math.round(player.progress || 0)}%`}
      </span>
    </div>
  )
}

function Lobby({ socket, myName, onRoomJoined }) {
  const [roomCode, setRoomCode] = useState('')
  const [inputCode, setInputCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function createRoom() {
    setLoading(true)
    socket.emit('create_room', { name: myName })
  }

  function joinRoom() {
    if (!inputCode.trim()) return
    setLoading(true)
    socket.emit('join_room', { roomCode: inputCode.toUpperCase().trim(), name: myName })
  }

  useEffect(() => {
    socket.on('room_created', ({ roomCode, players }) => {
      setLoading(false)
      onRoomJoined(roomCode, players)
    })
    socket.on('room_joined', ({ roomCode, players }) => {
      setLoading(false)
      onRoomJoined(roomCode, players)
    })
    socket.on('room_error', ({ message }) => {
      setLoading(false)
      setError(message)
    })
    return () => {
      socket.off('room_created')
      socket.off('room_joined')
      socket.off('room_error')
    }
  }, [socket, onRoomJoined])

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white font-sans">Race Mode</h2>
        <p className="text-gray-400 text-sm mt-1">Compete with up to 5 players in real time</p>
      </div>

      <div className="bg-surface border border-white/5 rounded-2xl p-6 space-y-4">
        <button
          onClick={createRoom}
          disabled={loading}
          className="w-full bg-accent text-black font-semibold rounded-xl py-3 font-sans flex items-center justify-center gap-2 hover:bg-accent/90 transition-colors disabled:opacity-50"
        >
          <Play size={18} /> Create New Race
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-gray-500 text-xs font-sans">or join existing</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <div className="flex gap-2">
          <input
            value={inputCode}
            onChange={(e) => { setInputCode(e.target.value.toUpperCase()); setError('') }}
            placeholder="Enter room code"
            maxLength={6}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm font-mono text-white placeholder-gray-600 focus:outline-none focus:border-accent/50"
          />
          <button
            onClick={joinRoom}
            disabled={loading || !inputCode}
            className="bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-sans text-white transition-colors disabled:opacity-40"
          >
            Join
          </button>
        </div>

        {error && <p className="text-red-400 text-sm font-sans">{error}</p>}
      </div>
    </div>
  )
}

function WaitingRoom({ roomCode, players, myId, socket, onRaceStart }) {
  const [copied, setCopied] = useState(false)
  const [ready, setReady] = useState(false)
  const [countdown, setCountdown] = useState(null)

  function copyCode() {
    navigator.clipboard.writeText(roomCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleReady() {
    setReady(true)
    socket.emit('player_ready', { roomCode })
  }

  useEffect(() => {
    socket.on('countdown', ({ count }) => setCountdown(count))
    socket.on('race_start', ({ text }) => {
      setCountdown(null)
      onRaceStart(text)
    })
    return () => {
      socket.off('countdown')
      socket.off('race_start')
    }
  }, [socket, onRaceStart])

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center">
        <div className="text-gray-400 text-sm font-sans mb-2">Room Code</div>
        <div className="flex items-center justify-center gap-3">
          <span className="font-mono text-4xl font-bold text-white tracking-widest">{roomCode}</span>
          <button onClick={copyCode} className="text-gray-500 hover:text-accent transition-colors">
            {copied ? <Check size={20} className="text-accent" /> : <Copy size={20} />}
          </button>
        </div>
        <p className="text-gray-500 text-xs mt-1 font-sans">Share this code with friends</p>
      </div>

      <div className="bg-surface border border-white/5 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3 text-gray-400 text-xs font-sans uppercase tracking-wider">
          <Users size={13} /> Players ({players.length}/5)
        </div>
        <div className="space-y-2">
          {players.map((p) => (
            <div key={p.id} className="flex items-center gap-3 py-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
              <span className="text-sm font-sans text-gray-200">{p.name}</span>
              {p.id === myId && <span className="text-xs text-gray-500">(you)</span>}
              {p.ready && (
                <span className="ml-auto text-xs text-accent font-sans">Ready ✓</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {countdown !== null ? (
        <div className="text-center">
          <motion.div
            key={countdown}
            initial={{ scale: 1.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-7xl font-mono font-bold text-accent"
          >
            {countdown}
          </motion.div>
          <p className="text-gray-400 text-sm font-sans mt-2">Get ready!</p>
        </div>
      ) : (
        <button
          onClick={handleReady}
          disabled={ready}
          className={`w-full rounded-xl py-3 font-semibold font-sans flex items-center justify-center gap-2 transition-colors ${
            ready
              ? 'bg-accent/20 text-accent border border-accent/30 cursor-default'
              : 'bg-accent text-black hover:bg-accent/90'
          }`}
        >
          {ready ? '✓ Ready!' : 'Ready'}
        </button>
      )}
    </div>
  )
}

function RaceView({ text, players, myId, socket, roomCode, onRaceEnd }) {
  const charStatesRef = useRef([])
  const engine = useTypingEngine({
    text,
    onComplete: ({ wpm, accuracy, duration, errors, keyStats }) => {
      socket.emit('player_finished', { roomCode, wpm, accuracy })
      onRaceEnd({ wpm, accuracy, duration, errors })
    },
  })

  const progressRef = useRef(0)

  useEffect(() => {
    const progress = Math.round((engine.cursor / text.length) * 100)
    if (progress !== progressRef.current) {
      progressRef.current = progress
      socket.emit('progress_update', { roomCode, progress })
    }
  }, [engine.cursor, text.length, socket, roomCode])

  return (
    <div className="space-y-4 w-full max-w-3xl mx-auto">
      {/* Player progress bars */}
      <div className="bg-surface border border-white/5 rounded-xl p-4 space-y-1">
        {players.map((p) => (
          <PlayerBar key={p.id} player={p} isMe={p.id === myId} />
        ))}
      </div>

      <TypingArea
        text={text}
        charStates={engine.charStates}
        cursor={engine.cursor}
        onKeyPress={engine.handleKeyPress}
        isFinished={engine.isFinished}
      />
    </div>
  )
}

function PostRace({ leaderboard, myId, onPlayAgain }) {
  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center">
        <Trophy size={40} className="text-yellow-400 mx-auto mb-2" />
        <h2 className="text-2xl font-bold text-white font-sans">Race Over!</h2>
      </div>

      <div className="bg-surface border border-white/5 rounded-2xl p-5 space-y-2">
        {leaderboard.map((p, i) => (
          <div
            key={p.id}
            className={`flex items-center gap-3 py-2 px-3 rounded-lg ${
              p.id === myId ? 'bg-accent/10 border border-accent/20' : ''
            }`}
          >
            <span className="text-lg font-mono font-bold text-gray-400 w-6">
              {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`}
            </span>
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
            <span className="flex-1 text-sm font-sans text-gray-200">{p.name}</span>
            <span className="font-mono text-accent font-bold">{p.wpm} WPM</span>
            <span className="text-xs text-gray-500 font-mono">{p.accuracy}%</span>
          </div>
        ))}
      </div>

      <button
        onClick={onPlayAgain}
        className="w-full bg-accent text-black font-semibold rounded-xl py-3 font-sans flex items-center justify-center gap-2 hover:bg-accent/90 transition-colors"
      >
        <RefreshCw size={16} /> Play Again
      </button>
    </div>
  )
}

export default function Multiplayer() {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)
  const [myName] = useState(randomAnimal)
  const [myId, setMyId] = useState(null)
  const [phase, setPhase] = useState('lobby') // lobby | waiting | race | postrace
  const [roomCode, setRoomCode] = useState('')
  const [players, setPlayers] = useState([])
  const [raceText, setRaceText] = useState('')
  const [leaderboard, setLeaderboard] = useState([])

  useEffect(() => {
    const s = io('http://localhost:3001', { transports: ['websocket'] })
    setSocket(s)
    s.on('connect', () => { setConnected(true); setMyId(s.id) })
    s.on('disconnect', () => setConnected(false))
    s.on('players_updated', ({ players }) => setPlayers(players.map((p, i) => ({ ...p, color: COLORS[i % COLORS.length] }))))
    s.on('race_end', ({ leaderboard }) => {
      setLeaderboard(leaderboard.map((p, i) => ({ ...p, color: COLORS[i % COLORS.length] })))
      setPhase('postrace')
    })
    return () => s.disconnect()
  }, [])

  const handleRoomJoined = useCallback((code, initialPlayers) => {
    setRoomCode(code)
    setPlayers(initialPlayers.map((p, i) => ({ ...p, color: COLORS[i % COLORS.length] })))
    setPhase('waiting')
  }, [])

  const handleRaceStart = useCallback((text) => {
    setRaceText(text)
    setPhase('race')
  }, [])

  function handlePlayAgain() {
    setPhase('lobby')
    setRoomCode('')
    setPlayers([])
    setLeaderboard([])
  }

  if (!socket) return null

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-10">
      {/* Connection status */}
      <div className={`flex items-center gap-1.5 text-xs font-sans mb-8 ${connected ? 'text-accent' : 'text-red-400'}`}>
        {connected ? <Wifi size={13} /> : <WifiOff size={13} />}
        {connected ? `Connected as ${myName}` : 'Connecting to server…'}
      </div>

      <AnimatePresence mode="wait">
        {phase === 'lobby' && (
          <motion.div key="lobby" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
            <Lobby socket={socket} myName={myName} onRoomJoined={handleRoomJoined} />
          </motion.div>
        )}
        {phase === 'waiting' && (
          <motion.div key="waiting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
            <WaitingRoom
              roomCode={roomCode}
              players={players}
              myId={myId}
              socket={socket}
              onRaceStart={handleRaceStart}
            />
          </motion.div>
        )}
        {phase === 'race' && (
          <motion.div key="race" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
            <RaceView
              text={raceText}
              players={players}
              myId={myId}
              socket={socket}
              roomCode={roomCode}
              onRaceEnd={() => {}}
            />
          </motion.div>
        )}
        {phase === 'postrace' && (
          <motion.div key="postrace" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
            <PostRace leaderboard={leaderboard} myId={myId} onPlayAgain={handlePlayAgain} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
