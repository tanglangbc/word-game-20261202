// The screenshot scenes behind ?shot=howto|play|end. Each one plays the real
// rules forward from a fresh round along its dealt solution, so the frame is
// what a short game really looks like and the same seed always gives the same
// frame. The clock is frozen for screenshots.
import { SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY } from './world.js';
import { submit, typeLetter } from './world.js';

/** Type and submit one word through the real input path. */
function playWord(world, word) {
  for (const letter of word) typeLetter(world, letter);
  submit(world);
}

/**
 * Set `world` to the named scene (howto, play or end; any other name is
 * howto) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    world.screen = SCREEN_PLAY;
    world.timeLeft = 62;
    const steps = Math.min(2, world.solution.length - 2);
    for (let i = 1; i <= steps; i += 1) playWord(world, world.solution[i]);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    world.screen = SCREEN_PLAY;
    world.timeLeft = 41;
    for (let i = 1; i < world.solution.length; i += 1) playWord(world, world.solution[i]);
    return { screen: SCREEN_END };
  }
  world.screen = SCREEN_HOWTO;
  return { screen: SCREEN_HOWTO };
}
