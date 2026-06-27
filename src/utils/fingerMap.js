// Fingers: 0=left pinky, 1=left ring, 2=left middle, 3=left index,
//          4=right index, 5=right middle, 6=right ring, 7=right pinky, 8=thumb

export const FINGER_COLORS = {
  0: { bg: 'bg-violet-500',  border: 'border-violet-400', text: 'Left Pinky',   hex: '#8b5cf6', shadow: '#4c1d95', glow: '#8b5cf6' },
  1: { bg: 'bg-blue-500',    border: 'border-blue-400',   text: 'Left Ring',    hex: '#3b82f6', shadow: '#1e3a8a', glow: '#3b82f6' },
  2: { bg: 'bg-cyan-500',    border: 'border-cyan-400',   text: 'Left Middle',  hex: '#06b6d4', shadow: '#164e63', glow: '#06b6d4' },
  3: { bg: 'bg-emerald-500', border: 'border-emerald-400',text: 'Left Index',   hex: '#10b981', shadow: '#064e3b', glow: '#10b981' },
  4: { bg: 'bg-amber-400',   border: 'border-amber-300',  text: 'Right Index',  hex: '#fbbf24', shadow: '#78350f', glow: '#fbbf24' },
  5: { bg: 'bg-orange-500',  border: 'border-orange-400', text: 'Right Middle', hex: '#f97316', shadow: '#7c2d12', glow: '#f97316' },
  6: { bg: 'bg-rose-500',    border: 'border-rose-400',   text: 'Right Ring',   hex: '#f43f5e', shadow: '#881337', glow: '#f43f5e' },
  7: { bg: 'bg-fuchsia-500', border: 'border-fuchsia-400',text: 'Right Pinky',  hex: '#d946ef', shadow: '#701a75', glow: '#d946ef' },
  8: { bg: 'bg-slate-500',   border: 'border-slate-400',  text: 'Thumb',        hex: '#64748b', shadow: '#1e293b', glow: '#64748b' },
}

// Subtle tint colors for always-on finger coloring (used as inline style bg)
export const FINGER_TINTS = {
  0: 'rgba(139,92,246,0.10)',
  1: 'rgba(59,130,246,0.10)',
  2: 'rgba(6,182,212,0.10)',
  3: 'rgba(16,185,129,0.10)',
  4: 'rgba(251,191,36,0.10)',
  5: 'rgba(249,115,22,0.10)',
  6: 'rgba(244,63,94,0.10)',
  7: 'rgba(217,70,239,0.10)',
  8: 'rgba(100,116,139,0.08)',
}

// Pastel dot colors for the legend
export const FINGER_LEGEND_COLORS = {
  0: '#c4b5fd', 1: '#93c5fd', 2: '#67e8f9', 3: '#6ee7b7',
  4: '#fde68a', 5: '#fed7aa', 6: '#fda4af', 7: '#f0abfc', 8: '#cbd5e1',
}

const QWERTY_FINGER_MAP = {
  '`': 0, '1': 0, '2': 1, '3': 2, '4': 3, '5': 3,
  '6': 4, '7': 4, '8': 5, '9': 6, '0': 7, '-': 7, '=': 7,
  'q': 0, 'w': 1, 'e': 2, 'r': 3, 't': 3,
  'y': 4, 'u': 4, 'i': 5, 'o': 6, 'p': 7, '[': 7, ']': 7, '\\': 7,
  'a': 0, 's': 1, 'd': 2, 'f': 3, 'g': 3,
  'h': 4, 'j': 4, 'k': 5, 'l': 6, ';': 7, "'": 7,
  'z': 0, 'x': 1, 'c': 2, 'v': 3, 'b': 3,
  'n': 4, 'm': 4, ',': 5, '.': 6, '/': 7,
  ' ': 8, 'Tab': 0, 'CapsLock': 0, 'Backspace': 7,
  'Enter': 7, 'Shift': 0,
}

const DVORAK_FINGER_MAP = {
  "'": 0, ',': 1, '.': 2, 'p': 3, 'y': 3,
  'f': 4, 'g': 4, 'c': 5, 'r': 6, 'l': 7, '/': 7, '=': 7,
  'a': 0, 'o': 1, 'e': 2, 'u': 3, 'i': 3,
  'd': 4, 'h': 4, 't': 5, 'n': 6, 's': 7, '-': 7,
  ';': 0, 'q': 1, 'j': 2, 'k': 3, 'x': 3,
  'b': 4, 'm': 4, 'w': 5, 'v': 6, 'z': 7,
  ' ': 8, '1': 0, '2': 1, '3': 2, '4': 3, '5': 3,
  '6': 4, '7': 4, '8': 5, '9': 6, '0': 7,
}

const COLEMAK_FINGER_MAP = {
  'q': 0, 'w': 1, 'f': 2, 'p': 3, 'g': 3,
  'j': 4, 'l': 4, 'u': 5, 'y': 6, ';': 7, '[': 7, ']': 7,
  'a': 0, 'r': 1, 's': 2, 't': 3, 'd': 3,
  'h': 4, 'n': 4, 'e': 5, 'i': 6, 'o': 7, "'": 7,
  'z': 0, 'x': 1, 'c': 2, 'v': 3, 'b': 3,
  'k': 4, 'm': 4, ',': 5, '.': 6, '/': 7,
  ' ': 8,
}

export const FINGER_MAPS = {
  qwerty: QWERTY_FINGER_MAP,
  dvorak: DVORAK_FINGER_MAP,
  colemak: COLEMAK_FINGER_MAP,
}

export const getFingerForKey = (key, layout = 'qwerty') => {
  const map = FINGER_MAPS[layout] || QWERTY_FINGER_MAP
  return map[key.toLowerCase()] ?? 8
}

export const getFingerColor = (finger) => FINGER_COLORS[finger] ?? FINGER_COLORS[8]
export const getFingerTint  = (finger) => FINGER_TINTS[finger]  ?? FINGER_TINTS[8]
