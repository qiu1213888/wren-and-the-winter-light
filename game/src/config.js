// Shared constants for Wren and the Winter Light.
// One place for the numbers every module agrees on: canvas size, walk speed,
// the palette each scene paints from, and the inventory layout.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 560; // where feet stand in the cottage and lamp room
export const CLIFF_GROUND_Y = 600;
export const WALK_SPEED = 260; // px per second
export const WREN_HOME_X = 640;

export const DIALOGUE_BAR = { x: 90, y: 566, w: 1100, h: 84 };
export const INVENTORY_BAR = { x: 90, y: 660, w: 1100, h: 48 };
export const INVENTORY_SLOTS = 6;

export const PALETTE = {
  ink: '#1c1410',
  parchment: '#f3e6c8',
  amber: '#ffb347',
  ember: '#ff7a2f',
  brass: '#c9a227',
  seaDeep: '#0d2438',
  seaNight: '#122f4a',
  duskOrange: '#e8804a',
  cottageWall: '#6b4a2f',
  cottageFloor: '#4a3220',
  lampGlass: '#cfe8ff',
};

// Item ids in the order the satchel first shows them.
export const ITEM_ORDER = ['oilCan', 'rag', 'driedFish', 'flint'];

export const SCENE_IDS = ['cottage', 'cliff', 'lamp'];
