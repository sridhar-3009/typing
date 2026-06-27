export const LAYOUTS = {
  qwerty: {
    name: 'QWERTY',
    rows: [
      ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
      ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
      ['CapsLock', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
      ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
      ['Space'],
    ],
    // letter order for unlocking
    unlockOrder: [
      'f', 'j', 'd', 'k', 's', 'l', 'a', ';', 'g', 'h',
      'e', 'i', 'r', 'u', 't', 'o', 'n', 'p', 'c', 'm',
      'b', 'v', 'w', 'x', 'y', 'z', 'q',
    ],
  },
  dvorak: {
    name: 'Dvorak',
    rows: [
      ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '[', ']', 'Backspace'],
      ['Tab', "'", ',', '.', 'p', 'y', 'f', 'g', 'c', 'r', 'l', '/', '=', '\\'],
      ['CapsLock', 'a', 'o', 'e', 'u', 'i', 'd', 'h', 't', 'n', 's', '-', 'Enter'],
      ['Shift', ';', 'q', 'j', 'k', 'x', 'b', 'm', 'w', 'v', 'z', 'Shift'],
      ['Space'],
    ],
    unlockOrder: [
      'u', 'h', 'e', 't', 'o', 'n', 'a', 's', 'i', 'd',
      'r', 'c', 'l', 'g', 'f', 'p', 'y', 'm', 'b', 'v',
      'w', 'j', 'k', 'x', 'z', 'q',
    ],
  },
  colemak: {
    name: 'Colemak',
    rows: [
      ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
      ['Tab', 'q', 'w', 'f', 'p', 'g', 'j', 'l', 'u', 'y', ';', '[', ']', '\\'],
      ['CapsLock', 'a', 'r', 's', 't', 'd', 'h', 'n', 'e', 'i', 'o', "'", 'Enter'],
      ['Shift', 'z', 'x', 'c', 'v', 'b', 'k', 'm', ',', '.', '/', 'Shift'],
      ['Space'],
    ],
    unlockOrder: [
      't', 'n', 's', 'r', 'a', 'e', 'i', 'o', 'd', 'h',
      'f', 'l', 'u', 'g', 'p', 'w', 'm', 'c', 'y', 'b',
      'v', 'k', 'j', 'x', 'z', 'q',
    ],
  },
}

export const getLayout = (name) => LAYOUTS[name] || LAYOUTS.qwerty
