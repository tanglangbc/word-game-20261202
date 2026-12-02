// Boot Ladderlight: deal a round from ?seed=N, wire input, run the clock,
// and stage a screenshot scene when ?shot= is given.
import { SCREEN_HOWTO, SCREEN_PLAY } from './config.js';
import { bindInput, handleKey } from './input.js';
import { mulberry32, seedFromUrl } from './random.js';
import { buildKeys, renderChrome, renderLadder } from './render.js';
import { stageShot } from './shots.js';
import { newWorld, submit, tick, typeLetter } from './world.js';

const params = new URL(window.location.href).searchParams;
const seed = seedFromUrl(window.location.href);
let roundNo = 0;
let world = newWorld(mulberry32(seed));

function redraw() {
  renderLadder(world);
  renderChrome(world);
}

const actions = {
  start() {
    if (world.screen === SCREEN_HOWTO) {
      world.screen = SCREEN_PLAY;
      world.message = `Climb from "${world.from}" to "${world.to}" — it means: ${world.to}.`;
    }
  },
  toggleHowto() {
    world.screen = world.screen === SCREEN_HOWTO ? SCREEN_PLAY : SCREEN_HOWTO;
  },
  newLadder() {
    roundNo += 1;
    // Replace the round in place: the input handlers close over this object.
    Object.assign(world, newWorld(mulberry32(seed * 1000 + roundNo)));
    world.screen = SCREEN_PLAY;
    redraw();
  },
};

buildKeys((key) => handleKey(world, key, redraw, actions));
bindInput(world, redraw, actions);

const shot = params.get('shot');
if (shot) {
  stageShot(shot, world);
  redraw();
} else {
  redraw();
  setInterval(() => {
    tick(world);
    redraw();
  }, 1000);
}

// Test hooks: the playtest drives the real game through these.
window.__ladder = {
  world: () => world,
  screen: () => world.screen,
  submitWord(word) {
    world.input = '';
    for (const letter of word) typeLetter(world, letter);
    const landed = submit(world);
    redraw();
    return landed;
  },
};
