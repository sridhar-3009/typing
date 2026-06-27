const rooms = new Map()

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

function createRoom(hostId, hostName) {
  let code
  do { code = generateCode() } while (rooms.has(code))

  const room = {
    code,
    players: [{ id: hostId, name: hostName, ready: false, progress: 0, finished: false, wpm: 0, accuracy: 0 }],
    state: 'waiting', // waiting | countdown | racing | finished
    text: null,
    finishOrder: [],
    createdAt: Date.now(),
  }
  rooms.set(code, room)
  return room
}

function joinRoom(code, playerId, playerName) {
  const room = rooms.get(code)
  if (!room) return { error: 'Room not found' }
  if (room.state !== 'waiting') return { error: 'Race already started' }
  if (room.players.length >= 5) return { error: 'Room is full (max 5 players)' }
  if (room.players.find((p) => p.id === playerId)) return { room } // already in room

  room.players.push({ id: playerId, name: playerName, ready: false, progress: 0, finished: false, wpm: 0, accuracy: 0 })
  return { room }
}

function removePlayer(playerId) {
  for (const [code, room] of rooms.entries()) {
    const idx = room.players.findIndex((p) => p.id === playerId)
    if (idx !== -1) {
      room.players.splice(idx, 1)
      if (room.players.length === 0) rooms.delete(code)
      return { code, room: rooms.get(code) }
    }
  }
  return null
}

function getRoom(code) {
  return rooms.get(code)
}

function getRoomForPlayer(playerId) {
  for (const [code, room] of rooms.entries()) {
    if (room.players.find((p) => p.id === playerId)) return { code, room }
  }
  return null
}

function setPlayerReady(playerId, code) {
  const room = rooms.get(code)
  if (!room) return null
  const player = room.players.find((p) => p.id === playerId)
  if (player) player.ready = true
  return room
}

function allReady(room) {
  return room.players.length >= 1 && room.players.every((p) => p.ready)
}

module.exports = { createRoom, joinRoom, removePlayer, getRoom, getRoomForPlayer, setPlayerReady, allReady }
