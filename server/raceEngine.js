// Pronounceable pseudo-word generator for race text (pure Node.js, no imports)
const VOWELS = new Set(['a', 'e', 'i', 'o', 'u'])
const isVowel = (c) => VOWELS.has(c)

const RACE_LETTERS = ['a', 'e', 'i', 'o', 'u', 's', 't', 'r', 'n', 'l', 'd', 'h', 'c', 'm', 'f', 'p', 'g']

function canAppend(word, letter) {
  if (word.length === 0) return true
  const last = word[word.length - 1]
  const secondLast = word.length > 1 ? word[word.length - 2] : null
  const vl = isVowel(letter), lv = isVowel(last)
  if (vl && lv && secondLast && isVowel(secondLast)) return false
  if (!vl && !lv && secondLast && !isVowel(secondLast)) return false
  return true
}

function generateWord() {
  const len = 3 + Math.floor(Math.random() * 5)
  let word = ''
  for (let i = 0; i < len * 3 && word.length < len; i++) {
    const pool = RACE_LETTERS.filter((l) => canAppend(word, l))
    if (!pool.length) break
    word += pool[Math.floor(Math.random() * pool.length)]
  }
  return word || 'the'
}

function generateRaceText(wordCount = 50) {
  return Array.from({ length: wordCount }, generateWord).join(' ')
}

module.exports = { generateRaceText }
