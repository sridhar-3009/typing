export const ACHIEVEMENTS = [
  // Sessions
  { id: 'first_lesson',   label: 'First Keystroke',  icon: '🎯', desc: 'Complete your first lesson',       check: (s) => s.sessions >= 1      },
  { id: 'ten_sessions',   label: 'Regular',           icon: '📅', desc: 'Complete 10 sessions',             check: (s) => s.sessions >= 10     },
  { id: 'fifty_sessions', label: 'Committed',         icon: '🏆', desc: 'Complete 50 sessions',             check: (s) => s.sessions >= 50     },
  { id: '100_sessions',   label: 'Veteran',           icon: '🎖️', desc: 'Complete 100 sessions',            check: (s) => s.sessions >= 100    },
  // WPM milestones
  { id: 'wpm_30',         label: 'Finding Rhythm',   icon: '🐢', desc: 'Reach 30 WPM',                    check: (s) => s.bestWpm >= 30      },
  { id: 'wpm_50',         label: 'Speed Demon',       icon: '⚡', desc: 'Reach 50 WPM',                    check: (s) => s.bestWpm >= 50      },
  { id: 'wpm_70',         label: 'Flying Fingers',    icon: '🌪️', desc: 'Reach 70 WPM',                    check: (s) => s.bestWpm >= 70      },
  { id: 'wpm_80',         label: 'Fast Typist',       icon: '🔥', desc: 'Reach 80 WPM',                    check: (s) => s.bestWpm >= 80      },
  { id: 'wpm_100',        label: 'Century Club',      icon: '💯', desc: 'Break 100 WPM',                   check: (s) => s.bestWpm >= 100     },
  { id: 'wpm_120',        label: 'Speedster',         icon: '🚀', desc: 'Break 120 WPM',                   check: (s) => s.bestWpm >= 120     },
  { id: 'wpm_150',        label: 'Superhuman',        icon: '🌠', desc: 'Break 150 WPM',                   check: (s) => s.bestWpm >= 150     },
  // Accuracy
  { id: 'acc_90',         label: 'Sharp',             icon: '🎯', desc: '90%+ accuracy in a session',      check: (s) => s.lastAccuracy >= 90 },
  { id: 'acc_95',         label: 'Sharpshooter',      icon: '🏹', desc: '95%+ accuracy in a session',      check: (s) => s.lastAccuracy >= 95 },
  { id: 'acc_99',         label: 'Perfectionist',     icon: '💎', desc: '99%+ accuracy in a session',      check: (s) => s.lastAccuracy >= 99 },
  // Streaks
  { id: 'streak_3',       label: 'Hat Trick',         icon: '🎩', desc: '3-day practice streak',            check: (s) => s.streak >= 3        },
  { id: 'streak_7',       label: 'Week Warrior',      icon: '📆', desc: '7-day practice streak',            check: (s) => s.streak >= 7        },
  { id: 'streak_14',      label: 'Fortnight',         icon: '⭐', desc: '14-day practice streak',           check: (s) => s.streak >= 14       },
  { id: 'streak_30',      label: 'Devotee',           icon: '🌟', desc: '30-day practice streak',           check: (s) => s.streak >= 30       },
  // Letter progress
  { id: 'letters_10',     label: 'Alphabet Learner',  icon: '🔤', desc: 'Unlock 10 letters',               check: (s) => s.letters >= 10      },
  { id: 'letters_20',     label: 'Almost There',      icon: '📝', desc: 'Unlock 20 letters',               check: (s) => s.letters >= 20      },
  { id: 'letters_26',     label: 'Full Alphabet',     icon: '🅰️', desc: 'Unlock all 26 letters',           check: (s) => s.letters >= 27      },
  // Modes
  { id: 'quote_mode',     label: 'Quote Collector',   icon: '📜', desc: 'Complete a quotes exercise',      check: (s) => s.modes?.includes?.('quotes')    },
  { id: 'code_mode',      label: 'Code Typer',        icon: '💻', desc: 'Complete a code snippet exercise', check: (s) => s.modes?.includes?.('code')     },
  { id: 'time_mode',      label: 'Clock Beater',      icon: '⏱️', desc: 'Complete a time attack exercise', check: (s) => !!s.modes?.find?.((m) => m?.startsWith('time')) },
  { id: 'custom_mode',    label: 'Own Words',         icon: '✏️', desc: 'Type your own custom text',       check: (s) => s.modes?.includes?.('custom')   },
  // Words
  { id: 'words_1k',       label: 'Word Smith',        icon: '📖', desc: 'Type 1,000 total words',          check: (s) => s.totalWords >= 1000 },
  { id: 'words_10k',      label: 'Prolific',          icon: '📚', desc: 'Type 10,000 total words',         check: (s) => s.totalWords >= 10000 },
  { id: 'words_50k',      label: 'Marathon Typer',    icon: '🏅', desc: 'Type 50,000 total words',         check: (s) => s.totalWords >= 50000 },
]

export function checkNewAchievements(stats, already) {
  return ACHIEVEMENTS.filter((a) => !already.has(a.id) && a.check(stats)).map((a) => a.id)
}
