// The world: three painted rooms, their hotspots, and every line spoken.
// Puzzles are solved from the story, never by combining everything with
// everything: the gull wants fish, the hinge wants oil, the lens wants a
// rag, the lamp wants oil and then a spark. Bram and the gull remember
// what Wren did — their lines change as the flags change.

import { addItem, hasItem, removeItem, setFlag } from './state.js';
import { say, sayMany } from './dialogue.js';
import { playCreak, playLight, playNope, playPickup, playSuccess } from './audio.js';

export const SCENE_TITLES = {
  cottage: 'The Keeper’s Cottage',
  cliff: 'The Cliff Path',
  lamp: 'The Lamp Room',
};

function lookLine(state, text) {
  say(state, 'Wren', text);
}

// Every hotspot: where it is, what the cursor calls it, what happens when
// Wren reaches it, and what happens when an item is used on it.
// rect: [x, y, w, h] in scene space. walkTo: where Wren stands to use it.
function hs(id, label, verb, rect, walkTo, act, opts = {}) {
  return { id, label, verb, rect, walkTo, act, ...opts };
}

export const SCENES = {
  cottage: {
    groundY: 560,
    hotspots: [
      hs('oilCan', 'Brass oil can', 'Take', [770, 210, 90, 80], 820,
        (s) => {
          if (hasItem(s, 'oilCan')) return;
          setFlag(s, 'tookOil');
          addItem(s, 'oilCan');
          playPickup();
          sayMany(s, [
            ['Wren', 'Brass oil can, full to the brim. It sloshes like a small sea.'],
            ['Wren', 'Lamp oil, hinge oil, door oil — one can for every stuck thing in this house.'],
          ]);
        },
        { when: (s) => !hasItem(s, 'oilCan') }),
      hs('rag', 'Dry rag', 'Take', [900, 400, 110, 70], 950,
        (s) => {
          if (hasItem(s, 'rag')) return;
          setFlag(s, 'tookRag');
          addItem(s, 'rag');
          playPickup();
          say(s, 'Wren', 'A rag, stiff with salt — but clean enough for glass. The lens will thank me.');
        },
        { when: (s) => !hasItem(s, 'rag') }),
      hs('driedFish', 'Dried fish', 'Take', [1120, 190, 80, 110], 1150,
        (s) => {
          if (hasItem(s, 'driedFish')) return;
          setFlag(s, 'tookFish');
          addItem(s, 'driedFish');
          playPickup();
          say(s, 'Wren', 'Dried fish, hard as a plank. Something out there would kill for this.');
        },
        { when: (s) => !hasItem(s, 'driedFish') }),
      hs('bram', 'Old Bram', 'Talk to', [270, 380, 130, 180], 420,
        (s) => {
          const f = s.flags;
          if (!f.metBram) {
            setFlag(s, 'metBram');
            sayMany(s, [
              ['Bram', 'Wren. There you are. The great lamp is dark, and the winter fleet sails home tonight.'],
              ['Bram', 'My knee won’t climb the tower anymore. But yours will. Oil’s on the shelf, rag’s on the table.'],
              ['Bram', 'And take the dried fish by the door. The gull on the cliff steals anything shiny — she’ll want a trade.'],
              ['Wren', 'Then I’ll light it, Bram. Before dawn, I promise.'],
            ]);
          } else if (f.lampLit) {
            say(s, 'Bram', 'There she burns! I can see her from the window, girl. The fleet will find us.');
          } else if (f.doorOiled) {
            say(s, 'Bram', 'The door’s open, then. Soot off the lens first, oil in the bowl, and then the spark. In that order, mind.');
          } else if (f.fedGull) {
            say(s, 'Bram', 'You fed that thief? Ha! She only ever wanted lunch. The flint’s yours now — don’t lose it to the wind.');
          } else if (f.tookOil) {
            say(s, 'Bram', 'Oil in hand. Good. Now the cliff, and mind the gull — she guards her nest like it’s gold.');
          } else {
            say(s, 'Bram', 'Oil on the shelf, rag on the table, fish by the door. That’s the whole of it, Wren. The rest is climbing.');
          }
        }),
      hs('fireplace', 'Fireplace', 'Look at', [60, 300, 200, 260], 200,
        (s) => lookLine(s, 'The fire pops and sighs. Bram keeps it burning all winter, “so the house remembers it’s a home.”')),
      hs('window', 'Window', 'Look at', [470, 170, 150, 150], 540,
        (s) => {
          setFlag(s, 'lookedWindow');
          lookLine(s, 'Night presses against the glass. Somewhere out there, forty ships are looking for one light.');
        }),
      hs('doorOut', 'Door to the cliff', 'Go out', [1150, 300, 110, 260], 1190,
        (s) => { goScene(s, 'cliff', 150); }),
    ],
  },

  cliff: {
    groundY: 600,
    hotspots: [
      hs('nest', 'Gull’s nest', 'Look in', [280, 500, 170, 70], 365,
        (s) => {
          const f = s.flags;
          if (f.tookFlint) {
            say(s, 'Wren', 'Only feathers and a shiny button now. The gull keeps her treasures close.');
          } else if (f.fedGull) {
            setFlag(s, 'tookFlint');
            addItem(s, 'flint');
            playPickup();
            sayMany(s, [
              ['Wren', 'There — in the nest, under the feathers. A flint striker! She really does collect shiny things.'],
              ['Wren', 'Cold, sharp, and eager to spark. This is the last piece.'],
            ]);
          } else {
            playNope();
            say(s, 'Wren', 'The gull snaps at my hand! Something glints in the nest, but she won’t let me near it. She wants a trade.');
          }
        }),
      hs('gull', 'The grey gull', 'Talk to', [300, 430, 130, 110], 370,
        (s) => {
          if (s.flags.fedGull) {
            say(s, 'Wren', 'The gull eyes me, full and almost friendly. Thieves make the best neighbours, sometimes.');
          } else {
            say(s, 'Wren', 'The grey gull, queen of the cliff. She guards her nest like it holds the crown jewels.');
          }
        },
        {
          use: (s, item) => {
            if (item === 'driedFish' && !s.flags.fedGull) {
              setFlag(s, 'fedGull');
              removeItem(s, 'driedFish');
              playSuccess();
              sayMany(s, [
                ['Wren', 'Here — one dried fish, for the queen of the cliff.'],
                ['Wren', 'She snatches it and gulps it down whole… and look, she’s dropped something shiny in the nest!'],
              ]);
              return true;
            }
            return false;
          },
        }),
      hs('rustedDoor', 'Lamp-room door', 'Open', [1060, 430, 130, 170], 1120,
        (s) => {
          if (s.flags.doorOiled) {
            goScene(s, 'lamp', 1080);
          } else {
            playNope();
            say(s, 'Wren', 'Rusted shut. Three winters of salt wind have welded it closed. It needs oil — good oil, on the hinges.');
          }
        },
        {
          use: (s, item) => {
            if (item === 'oilCan' && !s.flags.doorOiled) {
              setFlag(s, 'doorOiled');
              playCreak();
              sayMany(s, [
                ['Wren', 'Oil on the hinges… there. Hear that? It sighs like a sailor standing up.'],
                ['Wren', 'The lamp room is open. Up the tower, then.'],
              ]);
              return true;
            }
            return false;
          },
        }),
      hs('spyglass', 'Brass spyglass', 'Look through', [600, 420, 110, 140], 650,
        (s) => {
          setFlag(s, 'lookedSpyglass');
          say(s, 'Wren', 'Through the glass: forty little lights on the black water, waiting. The fleet, holding its breath for ours.');
        }),
      hs('pathBack', 'Path to the cottage', 'Go back', [10, 470, 110, 130], 80,
        (s) => { goScene(s, 'cottage', 1180); }),
    ],
  },

  lamp: {
    groundY: 560,
    hotspots: [
      hs('lens', 'The great lens', 'Look at', [520, 170, 240, 300], 640,
        (s) => {
          if (s.flags.lensClean) {
            say(s, 'Wren', 'The glass is clear as winter water. It will throw the light for miles.');
          } else {
            say(s, 'Wren', 'The great lens, black with soot. No light could get through that — it would scatter and die.');
          }
        },
        {
          use: (s, item) => {
            if (item === 'rag' && !s.flags.lensClean) {
              setFlag(s, 'lensClean');
              playSuccess();
              say(s, 'Wren', 'Soot, soot, and — there. Clear glass, catching the starlight. Now it can carry a flame.');
              return true;
            }
            return false;
          },
        }),
      hs('lamp', 'The lamp bowl', 'Look at', [550, 470, 180, 90], 640,
        (s) => {
          const f = s.flags;
          if (f.lampLit) {
            say(s, 'Wren', 'Burning bright and steady. The whole sea can see us now.');
          } else if (f.lampFilled) {
            say(s, 'Wren', 'Full of oil, waiting for a spark. One strike of the flint and the night changes.');
          } else {
            say(s, 'Wren', 'The lamp bowl is dry as bone. It needs oil before anything else.');
          }
        },
        {
          use: (s, item) => {
            const f = s.flags;
            if (item === 'oilCan' && !f.lampFilled) {
              setFlag(s, 'lampFilled');
              playSuccess();
              say(s, 'Wren', 'Oil, glugging into the bowl. Careful, careful — not a drop wasted.');
              return true;
            }
            if (item === 'flint' && f.lampFilled && !f.lampLit) {
              if (!f.lensClean) {
                playNope();
                say(s, 'Wren', 'Not yet — the lens is still soot-black. Strike now and the light would scatter and die.');
                return true;
              }
              setFlag(s, 'lampLit');
              s.won = true;
              s.winAt = performance.now();
              playLight();
              sayMany(s, [
                ['Wren', '…There. Oh — there it is!'],
                ['Wren', 'The light is lit. The fleet turns for home.'],
              ]);
              return true;
            }
            return false;
          },
        }),
      hs('lampWindow', 'Tower window', 'Look out', [80, 150, 150, 170], 200,
        (s) => lookLine(s, 'From up here the whole coast is a black ribbon, and the fleet’s lights blink back at us like an answer.')),
      hs('stairs', 'Stairs down', 'Go down', [1050, 380, 140, 180], 1100,
        (s) => { goScene(s, 'cliff', 1000); }),
    ],
  },
};

function goScene(state, scene, x) {
  state.scene = scene;
  state.wrenX = x;
  state.walkTarget = null;
  state.walking = false;
  state.hover = null;
  state.selectedItem = null;
}

// Hotspots currently clickable in this scene (items already taken hide).
export function visibleHotspots(state) {
  return SCENES[state.scene].hotspots.filter((h) => !h.when || h.when(state));
}

export function hotspotAt(state, x, y) {
  for (const h of visibleHotspots(state)) {
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
  }
  return null;
}

// Using an item on a hotspot: the hotspot's own `use` answers first;
// anything else gets a story-flavoured refusal, never a silent nothing.
const REFUSALS = {
  oilCan: 'Oil won’t help there. Save it for hinges and lamps.',
  rag: 'The rag is for glass, not for that.',
  driedFish: 'That wants a trade, not a fish. The gull is the only customer.',
  flint: 'A spark needs something to catch. Not that.',
};

export function useItemOn(state, itemId, hotspot) {
  if (hotspot.use && hotspot.use(state, itemId)) return;
  playNope();
  say(state, 'Wren', REFUSALS[itemId] ?? 'That doesn’t work here.');
}

// The opening lines, spoken once the title card is dismissed.
export function openingLines(state) {
  sayMany(state, [
    ['Bram', 'Wren. There you are. The great lamp is dark, and the winter fleet sails home tonight.'],
    ['Bram', 'My knee won’t climb the tower anymore. But yours will. Oil’s on the shelf, rag’s on the table.'],
    ['Wren', 'Then I’ll light it, Bram. Before dawn, I promise.'],
  ]);
  setFlag(state, 'metBram');
}
