// ── Pseudo-word engine ────────────────────────────────────────────────────────
const VOWELS = new Set(['a', 'e', 'i', 'o', 'u'])
const isVowel = (c) => VOWELS.has(c)

function canAppend(word, letter) {
  if (!word.length) return true
  const last = word[word.length - 1]
  const prev = word.length > 1 ? word[word.length - 2] : null
  const vl = isVowel(letter), lv = isVowel(last)
  if (vl && lv && prev && isVowel(prev)) return false
  if (!vl && !lv && prev && !isVowel(prev)) return false
  return true
}

function pseudoWord(letters, minLen = 3, maxLen = 8) {
  if (!letters.length) return 'fjf'
  const vowels = letters.filter(isVowel)
  const consos = letters.filter((c) => !isVowel(c))
  const len = minLen + Math.floor(Math.random() * (maxLen - minLen + 1))
  let word = ''
  for (let attempts = 0; word.length < len && attempts < 300; attempts++) {
    const lastV = word.length ? isVowel(word[word.length - 1]) : null
    const pref = lastV === null ? letters
      : lastV ? (consos.length ? consos : letters)
      : (vowels.length ? vowels : letters)
    const pool = (Math.random() < 0.65 ? pref : letters).filter((l) => canAppend(word, l))
    if (!pool.length) break
    word += pool[Math.floor(Math.random() * pool.length)]
  }
  while (word.length < minLen) {
    const pool = letters.filter((l) => canAppend(word, l))
    if (!pool.length) break
    word += pool[Math.floor(Math.random() * pool.length)]
  }
  return word || letters[0].repeat(3)
}

let _lastPara = ''
export function generateParagraph(unlockedLetters, wordCount = 10) {
  if (!unlockedLetters?.length) return 'fjf jfj fjf jfj fjf jfj fjf jfj fjf jfj'
  const letters = unlockedLetters.map((l) => l.toLowerCase())
  let result = '', tries = 0
  do {
    result = Array.from({ length: wordCount }, () => pseudoWord(letters)).join(' ')
    tries++
  } while (result === _lastPara && tries < 5)
  _lastPara = result
  return result
}

// ── Common words ──────────────────────────────────────────────────────────────
const COMMON_WORDS = `the of and a to in is you that it he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part over new sound take only little work know place years live me back give most very after things our just name good sentence man think say great where help through much before line right too mean old any same tell boy follow came want show also around form three small set put end does another well large need large home us move try kind hand picture again change off play spell air away animal house point page letter mother answer found study still learn should America world high every near add food between own below country plant last school father keep tree never start city earth eye light thought head under story saw far sea draw left late run while press close night real life few north open seem together next white children begin got walk example ease paper group always music those both mark book often letter until mile river car feet care second enough plain girl usual young ready above ever red list though feel talk bird soon body dog family direct pose leave song measure door product black short numeral class wind question happen complete ship area half rock order fire south problem piece told knew pass since top whole king space heard best hour better true during hundred five remember step early hold west ground interest reach fast verb sing listen six table travel less morning ten simple several vowel toward war lay against pattern slow center love person money serve appear road map rain rule govern pull cold notice voice unit power town fine drive`
  .split(/\s+/).filter((w) => w.length >= 2 && /^[a-z]+$/.test(w))

export function generateCommonWords(wordCount = 40) {
  return Array.from({ length: wordCount }, () =>
    COMMON_WORDS[Math.floor(Math.random() * COMMON_WORDS.length)]
  ).join(' ')
}

// ── Quotes ────────────────────────────────────────────────────────────────────
const QUOTES = [
  'the quick brown fox jumps over the lazy dog',
  'to be or not to be that is the question',
  'all that glitters is not gold',
  'the only way to do great work is to love what you do',
  'in the middle of difficulty lies opportunity',
  'it always seems impossible until it is done',
  'life is what happens when you are busy making other plans',
  'the future belongs to those who believe in the beauty of their dreams',
  'do not watch the clock do what it does keep going',
  'if you can dream it you can do it',
  'success is not final failure is not fatal it is the courage to continue that counts',
  'the secret of getting ahead is getting started',
  'it does not matter how slowly you go as long as you do not stop',
  'our greatest glory is not in never falling but in rising every time we fall',
  'the best time to plant a tree was twenty years ago the second best time is now',
  'you miss one hundred percent of the shots you do not take',
  'whether you think you can or you think you cannot you are right',
  'the only limit to our realization of tomorrow will be our doubts of today',
  'hardships often prepare ordinary people for an extraordinary destiny',
  'keep your face always toward the sunshine and shadows will fall behind you',
  'not everything that is faced can be changed but nothing can be changed until it is faced',
  'the greatest glory in living lies not in never falling but in rising every time we fall',
  'tell me and I forget teach me and I may remember involve me and I learn',
  'the way to get started is to quit talking and begin doing',
  'your time is limited so do not waste it living someone else life',
]
let _lastQuoteIdx = -1
export function generateQuote() {
  let idx
  do { idx = Math.floor(Math.random() * QUOTES.length) } while (idx === _lastQuoteIdx)
  _lastQuoteIdx = idx
  return QUOTES[idx]
}

// ── Sentences (punctuation practice) ─────────────────────────────────────────
const SENTENCES = [
  "The sun rose slowly over the horizon, painting the sky in shades of orange and pink.",
  "She opened the old book carefully, its pages yellowed and fragile with age.",
  "He ran as fast as he could, but the train had already left the station.",
  "\"Are you sure about this?\" she asked, her voice barely above a whisper.",
  "The meeting was scheduled for Monday, but three people called in sick.",
  "After years of practice, he finally mastered the art of touch-typing.",
  "The dog barked loudly, waking everyone in the neighborhood at dawn.",
  "I can't believe how quickly the time has passed; it feels like yesterday.",
  "The recipe calls for two cups of flour, one egg, and a pinch of salt.",
  "She smiled and said, \"Thank you for everything you've done for us.\"",
  "The project deadline is Friday, so we need to finish by Thursday night.",
  "Walking through the forest, she noticed how quiet and peaceful it was.",
  "He checked his email three times before finally sending the report.",
  "The concert was amazing; the crowd sang along to every single song.",
  "\"Don't give up,\" she whispered. \"You're closer than you think.\"",
  "The old man sat by the window, watching the rain fall on the empty street.",
  "Learning to type faster requires consistent practice and good technique.",
  "She finished the last chapter and closed the book with a satisfied sigh.",
  "The committee voted unanimously to approve the new proposal yesterday.",
  "It was a cold, grey morning when he finally decided to change his life.",
]
let _lastSentIdx = -1
export function generateSentences(count = 3) {
  const result = []
  for (let i = 0; i < count; i++) {
    let idx
    do { idx = Math.floor(Math.random() * SENTENCES.length) } while (idx === _lastSentIdx || result.includes(SENTENCES[idx]))
    _lastSentIdx = idx
    result.push(SENTENCES[idx])
  }
  return result.join(' ')
}

// ── Home row ──────────────────────────────────────────────────────────────────
const HOME_LETTERS = ['a', 's', 'd', 'f', 'j', 'k', 'l']
export function generateHomeRow(wordCount = 30) {
  return Array.from({ length: wordCount }, () => pseudoWord(HOME_LETTERS, 3, 6)).join(' ')
}

// ── Numbers ───────────────────────────────────────────────────────────────────
export function generateNumbers(wordCount = 40) {
  return Array.from({ length: wordCount }, () => {
    const len = 1 + Math.floor(Math.random() * 5)
    return Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join('')
  }).join(' ')
}

// ── Code snippets ─────────────────────────────────────────────────────────────
const CODE_SNIPPETS = [
  `const sum = (a, b) => a + b;`,
  `function greet(name) { return "Hello, " + name + "!"; }`,
  `const nums = [1, 2, 3].map(x => x * 2).filter(x => x > 2);`,
  `async function loadData(url) { const res = await fetch(url); return res.json(); }`,
  `const unique = arr => [...new Set(arr)];`,
  `Object.entries(obj).forEach(([key, val]) => console.log(key, val));`,
  `const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };`,
  `if (x > 0 && y > 0) { return Math.sqrt(x * x + y * y); }`,
  `const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name));`,
  `try { const data = JSON.parse(raw); } catch (err) { console.error(err); }`,
  `const clamp = (val, min, max) => Math.min(Math.max(val, min), max);`,
  `export default function Button({ label, onClick }) { return <button onClick={onClick}>{label}</button>; }`,
  `const [count, setCount] = useState(0);`,
  `useEffect(() => { document.title = "Page " + page; }, [page]);`,
  `const router = express.Router(); router.get("/", (req, res) => res.json({ ok: true }));`,
  `SELECT name, email FROM users WHERE active = 1 ORDER BY created_at DESC LIMIT 10;`,
  `git commit -m "fix: resolve edge case in sorting algorithm"`,
  `npm install --save-dev typescript @types/node`,
  `def fibonacci(n): return n if n <= 1 else fibonacci(n-1) + fibonacci(n-2)`,
  `words = [w.strip() for w in text.split(",") if len(w.strip()) > 0]`,
]
let _lastCodeIdx = -1
export function generateCode() {
  let idx
  do { idx = Math.floor(Math.random() * CODE_SNIPPETS.length) } while (idx === _lastCodeIdx)
  _lastCodeIdx = idx
  return CODE_SNIPPETS[idx]
}

// ── Speed bursts ──────────────────────────────────────────────────────────────
export function generateSpeedBurst(unlockedLetters) {
  return generateParagraph(unlockedLetters, 8)
}

// ── Dispatcher ────────────────────────────────────────────────────────────────
const WORD_COUNTS = { short: 20, medium: 40, long: 70 }

export function getExerciseText(mode, unlockedLetters, lessonLength = 'medium', customText = '') {
  const wc = WORD_COUNTS[lessonLength] ?? 40
  if (mode?.startsWith('time')) return generateCommonWords(120) // long buffer for timed mode
  switch (mode) {
    case 'words':     return generateCommonWords(wc)
    case 'quotes':    return generateQuote()
    case 'sentences': return generateSentences(lessonLength === 'short' ? 2 : lessonLength === 'long' ? 5 : 3)
    case 'homerow':   return generateHomeRow(wc)
    case 'numbers':   return generateNumbers(wc)
    case 'code':      return generateCode()
    case 'speed':     return generateSpeedBurst(unlockedLetters)
    case 'custom':    return customText || generateCommonWords(wc)
    default:          return generateParagraph(unlockedLetters, wc)
  }
}
