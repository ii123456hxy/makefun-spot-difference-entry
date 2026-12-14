// Level definitions for Twin Postcards.
// Each scene is painted by scenes.js in a 560x420 coordinate space. The left
// panel paints the scene plain; the right panel paints it with every
// difference id below switched on. A difference's x/y/r is where the player
// may click (on either panel) to claim it: r is a generous click radius.

export const PANEL_W = 560;
export const PANEL_H = 420;

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Seaside Harbor',
    timeSeconds: 180,
    hints: 3,
    differences: [
      { id: 'bird-missing', x: 430, y: 78, r: 30, label: 'A gull has flown off' },
      { id: 'lighthouse-stripe', x: 95, y: 188, r: 34, label: 'The lighthouse stripe changed colour' },
      { id: 'boat-flag', x: 288, y: 202, r: 28, label: 'The boat lost its flag' },
      { id: 'house-window-lit', x: 478, y: 248, r: 26, label: 'A window light came on' },
      { id: 'buoy-colour', x: 175, y: 365, r: 30, label: 'The buoy changed colour' },
      { id: 'fish-missing', x: 366, y: 350, r: 32, label: 'The jumping fish is gone' },
      { id: 'pier-number', x: 352, y: 316, r: 28, label: 'The pier number changed' },
    ],
  },
  {
    id: 'cabin',
    name: 'Mountain Cabin',
    timeSeconds: 210,
    hints: 3,
    differences: [
      { id: 'smoke-missing', x: 258, y: 148, r: 34, label: 'The chimney smoke vanished' },
      { id: 'cabin-window-dark', x: 212, y: 272, r: 28, label: 'The cabin window went dark' },
      { id: 'scarf-colour', x: 450, y: 290, r: 28, label: 'The snowman swapped scarves' },
      { id: 'moon-crescent', x: 482, y: 64, r: 34, label: 'The moon waned to a crescent' },
      { id: 'pine-missing', x: 68, y: 262, r: 38, label: 'A pine tree is missing' },
      { id: 'rabbit-missing', x: 96, y: 358, r: 30, label: 'The rabbit hopped away' },
      { id: 'sled-colour', x: 372, y: 360, r: 32, label: 'The sled was repainted' },
      { id: 'big-star-missing', x: 118, y: 58, r: 26, label: 'The brightest star faded' },
    ],
  },
  {
    id: 'market',
    name: 'Dusk Market',
    timeSeconds: 240,
    hints: 3,
    differences: [
      { id: 'bulb-missing', x: 189, y: 105, r: 26, label: 'A festoon bulb went out' },
      { id: 'awning-colour', x: 109, y: 250, r: 38, label: 'The awning stripes changed colour' },
      { id: 'cat-missing', x: 456, y: 126, r: 30, label: 'The roof cat slipped away' },
      { id: 'bakery-sign', x: 280, y: 211, r: 40, label: 'The bakery sign has a typo' },
      { id: 'lantern-colour', x: 518, y: 270, r: 28, label: 'The lantern changed colour' },
      { id: 'fruit-colour', x: 69, y: 296, r: 34, label: 'Oranges became green apples' },
      { id: 'window-lit', x: 90, y: 164, r: 26, label: 'An upstairs window lit up' },
      { id: 'basket-flowers', x: 418, y: 342, r: 30, label: 'The bicycle basket lost its flowers' },
      { id: 'clock-hands', x: 280, y: 156, r: 32, label: 'The clock tells a different time' },
    ],
  },
];
