import type { Target } from '../../shared/types';

const TARGETS: Target[] = [
  { robot: 'red',    row: 1,  col: 3,  symbol: 'moon'    },
  { robot: 'red',    row: 5,  col: 11, symbol: 'sun'     },
  { robot: 'red',    row: 10, col: 2,  symbol: 'star'    },
  { robot: 'red',    row: 13, col: 14, symbol: 'planet'  },
  { robot: 'blue',   row: 2,  col: 10, symbol: 'moon'    },
  { robot: 'blue',   row: 6,  col: 5,  symbol: 'sun'     },
  { robot: 'blue',   row: 9,  col: 13, symbol: 'star'    },
  { robot: 'blue',   row: 14, col: 3,  symbol: 'planet'  },
  { robot: 'green',  row: 3,  col: 12, symbol: 'moon'    },
  { robot: 'green',  row: 7,  col: 1,  symbol: 'sun'     },
  { robot: 'green',  row: 11, col: 9,  symbol: 'star'    },
  { robot: 'green',  row: 15, col: 6,  symbol: 'planet'  },
  { robot: 'yellow', row: 4,  col: 7,  symbol: 'moon'    },
  { robot: 'yellow', row: 8,  col: 14, symbol: 'sun'     },
  { robot: 'yellow', row: 12, col: 4,  symbol: 'star'    },
  { robot: 'yellow', row: 0,  col: 8,  symbol: 'planet'  },
  { robot: 'any',    row: 7,  col: 4,  symbol: 'vortex'  },
];

export function shuffleDeck(): Target[] {
  const deck = [...TARGETS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
