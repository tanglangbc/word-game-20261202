// The round's state: the ladder dealt, the rungs played, the clock, the score.
import {
  FINISH_BONUS, LEAP_COST, POINTS_PER_RUNG, POINTS_PER_SECOND_LEFT, ROUND_SECONDS,
  SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY,
} from './config.js';
import { dealLadder, distance, gloss, isWord } from './ladder.js';

export { SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY };

/** A fresh round from a random source. */
export function newWorld(random) {
  const ladder = dealLadder(random);
  return {
    screen: SCREEN_HOWTO,
    from: ladder.from,
    to: ladder.to,
    par: ladder.par,
    solution: ladder.solution,
    rungs: [],
    input: '',
    leapArmed: false,
    leapUsed: false,
    score: 0,
    timeLeft: ROUND_SECONDS,
    over: false,
    won: false,
    message: '',
    messageKind: '',
    gold: false,
  };
}

/** The word the next rung builds on. */
export function currentWord(world) {
  return world.rungs.length > 0 ? world.rungs[world.rungs.length - 1].word : world.from;
}

function setMessage(world, text, kind) {
  world.message = text;
  world.messageKind = kind;
}

/** Type one letter into the current rung (four letters at most). */
export function typeLetter(world, letter) {
  if (world.screen !== SCREEN_PLAY || world.over) return;
  if (world.input.length < 4 && /^[a-z]$/.test(letter)) world.input += letter;
}

/** Erase the last typed letter. */
export function backspace(world) {
  if (world.screen !== SCREEN_PLAY || world.over) return;
  world.input = world.input.slice(0, -1);
}

/** Arm or disarm the once-per-round Leap (change two letters in one step). */
export function toggleLeap(world) {
  if (world.screen !== SCREEN_PLAY || world.over || world.leapUsed) return;
  world.leapArmed = !world.leapArmed;
  setMessage(world, world.leapArmed ? 'Leap armed: your next rung may change two letters (−50).' : 'Leap off.', '');
}

/** Submit the typed rung. Returns true when it lands. */
export function submit(world) {
  if (world.screen !== SCREEN_PLAY || world.over) return false;
  const word = world.input;
  const prev = currentWord(world);
  if (word.length !== 4) {
    setMessage(world, 'Four letters, please.', 'bad');
    return false;
  }
  if (!isWord(word)) {
    setMessage(world, `"${word}" is not in the word list.`, 'bad');
    return false;
  }
  if (world.rungs.some((r) => r.word === word) || word === world.from) {
    setMessage(world, `"${word}" is already on the ladder.`, 'bad');
    return false;
  }
  const allowed = world.leapArmed ? 2 : 1;
  if (distance(prev, word) !== allowed) {
    setMessage(world, world.leapArmed
      ? `A Leap changes exactly two letters of "${prev}".`
      : `Change exactly one letter of "${prev}".`, 'bad');
    return false;
  }
  const leap = world.leapArmed;
  world.rungs.push({ word, leap });
  world.score += POINTS_PER_RUNG - (leap ? LEAP_COST : 0);
  if (leap) {
    world.leapUsed = true;
    world.leapArmed = false;
  }
  world.input = '';
  if (word === world.to) {
    world.won = true;
    world.over = true;
    world.screen = SCREEN_END;
    const timeBonus = Math.max(0, Math.ceil(world.timeLeft)) * POINTS_PER_SECOND_LEFT;
    world.score += FINISH_BONUS + timeBonus;
    world.gold = world.rungs.length <= world.par;
    setMessage(world, `You reached "${world.to}"! ${gloss(world.to)}`, 'good');
  } else {
    setMessage(world, `"${word}" — ${gloss(word)}`, 'good');
  }
  return true;
}

/** One clock tick (a second). Ends the round at zero. */
export function tick(world) {
  if (world.screen !== SCREEN_PLAY || world.over) return;
  world.timeLeft -= 1;
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    world.over = true;
    world.screen = SCREEN_END;
    setMessage(world, `Time up! The target was "${world.to}" — ${gloss(world.to)}`, 'bad');
  }
}
