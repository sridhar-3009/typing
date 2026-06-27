import { motion } from 'framer-motion'
import { BookOpen, AlignLeft, Hash, Zap, Home, Quote, MessageSquare, Code, Clock, Type } from 'lucide-react'

export const EXERCISE_MODES = [
  { id: 'letters',   label: 'Letters',   icon: BookOpen,      desc: 'Pseudo-words from unlocked letters',          group: 'Practice' },
  { id: 'words',     label: 'Words',     icon: AlignLeft,     desc: 'Top 300 most common English words',           group: 'Practice' },
  { id: 'sentences', label: 'Sentences', icon: MessageSquare, desc: 'Real English sentences with punctuation',     group: 'Practice' },
  { id: 'quotes',    label: 'Quotes',    icon: Quote,         desc: 'Famous quotes and phrases',                   group: 'Practice' },
  { id: 'homerow',   label: 'Home Row',  icon: Home,          desc: 'Intensive asdf / jkl; foundation training',  group: 'Drill'    },
  { id: 'numbers',   label: 'Numbers',   icon: Hash,          desc: 'Digit sequences for the number row',         group: 'Drill'    },
  { id: 'code',      label: 'Code',      icon: Code,          desc: 'Real code snippets: JS, Python, CSS, SQL',   group: 'Drill'    },
  { id: 'speed',     label: 'Burst',     icon: Zap,           desc: '8-word micro-bursts for max WPM gains',      group: 'Drill'    },
  { id: 'time15',    label: '15s',       icon: Clock,         desc: '15-second time attack',                      group: 'Timed'    },
  { id: 'time30',    label: '30s',       icon: Clock,         desc: '30-second time attack',                      group: 'Timed'    },
  { id: 'time60',    label: '1 min',     icon: Clock,         desc: 'Classic 1-minute speed test',                group: 'Timed'    },
  { id: 'time120',   label: '2 min',     icon: Clock,         desc: 'Extended 2-minute test',                     group: 'Timed'    },
  { id: 'custom',    label: 'Custom',    icon: Type,          desc: 'Paste your own text',                        group: 'Other'    },
]

const GROUPS = ['Practice', 'Drill', 'Timed', 'Other']

export default function ExerciseSelector({ mode, onChange }) {
  return (
    <div className="w-full max-w-3xl mx-auto space-y-1">
      {GROUPS.map((group) => {
        const modes = EXERCISE_MODES.filter((m) => m.group === group)
        return (
          <div key={group} className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[9px] uppercase tracking-widest font-sans w-14 text-right shrink-0"
              style={{ color: '#2a2a2a' }}>{group}</span>
            {modes.map(({ id, label, icon: Icon, desc }) => {
              const active = id === mode
              return (
                <motion.button key={id} whileTap={{ scale: 0.94 }} onClick={() => onChange(id)} title={desc}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-sans transition-all"
                  style={{
                    background: active ? '#fff' : '#111',
                    border: `1px solid ${active ? '#fff' : '#1e1e1e'}`,
                    color: active ? '#000' : '#444',
                    fontWeight: active ? 600 : 400,
                  }}>
                  <Icon size={11} /> {label}
                </motion.button>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
