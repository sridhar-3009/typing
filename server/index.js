const express = require('express')
const http    = require('http')
const { Server } = require('socket.io')
const cors    = require('cors')
const { router: authRouter, authMiddleware } = require('./auth')
const sessionsRouter = require('./sessions')
const { createRoom, joinRoom, removePlayer, getRoom, setPlayerReady, allReady } = require('./roomManager')
const { generateRaceText } = require('./raceEngine')

const app = express()
app.use(cors())
app.use(express.json())

// ── REST API ──────────────────────────────────────────────────────────────────
app.get('/health', (_, res) => res.json({ ok: true, ts: Date.now() }))
app.use('/api/auth',     authRouter)
app.use('/api/sessions', sessionsRouter)

// ── Socket.io ─────────────────────────────────────────────────────────────────
const server = http.createServer(app)
const io     = new Server(server, { cors: { origin: '*', methods: ['GET', 'POST'] } })

const countdownTimers = new Map()
function broadcastPlayers(roomCode, room) { io.to(roomCode).emit('players_updated', { players: room.players }) }

io.on('connection', (socket) => {
  socket.on('create_room', ({ name }) => {
    const room = createRoom(socket.id, name)
    socket.join(room.code)
    socket.emit('room_created', { roomCode: room.code, players: room.players })
    broadcastPlayers(room.code, room)
  })

  socket.on('join_room', ({ roomCode, name }) => {
    const result = joinRoom(roomCode, socket.id, name)
    if (result.error) { socket.emit('room_error', { message: result.error }); return }
    socket.join(roomCode)
    socket.emit('room_joined', { roomCode, players: result.room.players })
    broadcastPlayers(roomCode, result.room)
  })

  socket.on('player_ready', ({ roomCode }) => {
    const room = getRoom(roomCode)
    if (!room) return
    setPlayerReady(socket.id, roomCode)
    broadcastPlayers(roomCode, room)
    if (allReady(room) && !countdownTimers.has(roomCode)) {
      room.state = 'countdown'
      let count = 3
      const timer = setInterval(() => {
        io.to(roomCode).emit('countdown', { count })
        count--
        if (count < 0) {
          clearInterval(timer)
          countdownTimers.delete(roomCode)
          const text = generateRaceText(50)
          room.text = text
          room.state = 'racing'
          io.to(roomCode).emit('race_start', { text })
        }
      }, 1000)
      countdownTimers.set(roomCode, timer)
    }
  })

  socket.on('progress_update', ({ roomCode, progress }) => {
    const room = getRoom(roomCode)
    if (!room) return
    const player = room.players.find((p) => p.id === socket.id)
    if (player) player.progress = progress
    broadcastPlayers(roomCode, room)
  })

  socket.on('player_finished', ({ roomCode, wpm, accuracy }) => {
    const room = getRoom(roomCode)
    if (!room) return
    const player = room.players.find((p) => p.id === socket.id)
    if (player) { player.finished = true; player.wpm = wpm; player.accuracy = accuracy; player.progress = 100; room.finishOrder.push({ ...player }) }
    broadcastPlayers(roomCode, room)
    if (room.players.every((p) => p.finished)) {
      io.to(roomCode).emit('race_end', { leaderboard: [...room.players].sort((a, b) => b.wpm - a.wpm) })
      room.state = 'finished'
    }
  })

  socket.on('disconnect', () => {
    const removed = removePlayer(socket.id)
    if (removed?.code && removed.room) broadcastPlayers(removed.code, removed.room)
  })
})

const PORT = process.env.PORT || 3001
server.listen(PORT, () => console.log(`TypeFast server running on :${PORT}`))
