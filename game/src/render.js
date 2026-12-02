// Drawing Ladderlight into the page: the ladder column, the HUD, the side
// panel, the on-screen keys and the end-of-round card.
import { gloss } from './ladder.js';
import { currentWord, SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY } from './world.js';

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

function tile(letter, cls) {
  const span = document.createElement('span');
  span.className = `tile${cls ? ` ${cls}` : ''}`;
  span.textContent = letter || '·';
  return span;
}

/** One ladder row: a tag, four letter tiles, and the word's meaning. */
function ladderRow(tag, word, prev, opts = {}) {
  const row = document.createElement('div');
  row.className = 'row';
  const label = document.createElement('span');
  label.className = 'tag';
  label.textContent = tag;
  row.appendChild(label);
  const tiles = document.createElement('div');
  tiles.className = 'tiles';
  for (let i = 0; i < 4; i += 1) {
    let cls = '';
    if (opts.leap) cls = 'leap';
    else if (opts.target) cls = 'target';
    else if (prev && word[i] !== prev[i]) cls = 'changed';
    else if (opts.input) cls = 'input';
    tiles.appendChild(tile(word[i], cls));
  }
  row.appendChild(tiles);
  const meaning = document.createElement('span');
  meaning.className = 'gloss';
  meaning.textContent = opts.glossText ?? gloss(word);
  row.appendChild(meaning);
  return row;
}

/** Redraw the whole ladder column from the world. */
export function renderLadder(world) {
  const pane = document.getElementById('ladder');
  pane.replaceChildren();
  pane.appendChild(ladderRow('Start', world.from, null, { glossText: gloss(world.from) }));
  let prev = world.from;
  world.rungs.forEach((rung, index) => {
    pane.appendChild(ladderRow(`Rung ${index + 1}`, rung.word, prev, { leap: rung.leap }));
    prev = rung.word;
  });
  if (!world.over) {
    const draft = (world.input + '····').slice(0, 4);
    pane.appendChild(ladderRow(world.leapArmed ? 'Leap…' : 'Your word', draft, prev, { input: true, glossText: '' }));
  }
  pane.appendChild(ladderRow('Target', world.to, null, { target: true }));
}

/** Redraw the HUD, the side panel, the message and the end card. */
export function renderChrome(world) {
  const time = document.getElementById('hudTime');
  time.textContent = String(Math.ceil(world.timeLeft));
  time.classList.toggle('low', world.timeLeft <= 15 && world.screen === SCREEN_PLAY);
  document.getElementById('hudScore').textContent = String(world.score);
  document.getElementById('hudSteps').textContent = String(world.rungs.length);
  document.getElementById('hudPar').textContent = String(world.par);
  document.getElementById('sideFrom').textContent = world.from;
  document.getElementById('sideTo').textContent = world.to;
  document.getElementById('sideClue').textContent = `It means: ${gloss(world.to)}`;
  const last = world.rungs[world.rungs.length - 1];
  document.getElementById('sideGloss').textContent = last
    ? `"${last.word}" — ${gloss(last.word)}`
    : 'Play your first rung to see its meaning here.';
  const msg = document.getElementById('msg');
  msg.textContent = world.message;
  msg.className = world.messageKind;
  document.getElementById('btnLeap').disabled = world.leapUsed || world.over;
  document.getElementById('btnLeap').classList.toggle('leapOn', world.leapArmed);
  document.getElementById('btnSubmit').disabled = world.over;
  const end = document.getElementById('end');
  // A finished round needs no keys: hide them so the end card fits on screen.
  const finished = world.screen === SCREEN_END;
  document.getElementById('keys').style.display = finished ? 'none' : '';
  document.getElementById('btns').style.display = finished ? 'none' : '';
  if (finished) {
    end.hidden = false;
    end.innerHTML = '';
    const h = document.createElement('h2');
    h.textContent = world.won
      ? (world.gold ? '★ Golden ladder! ★' : 'Ladder complete!')
      : "Time's up — ladder unclimbed";
    end.appendChild(h);
    const p = document.createElement('p');
    p.textContent = world.won
      ? `You climbed ${world.from} → ${world.to} in ${world.rungs.length} steps (par ${world.par}) and scored ${world.score}.`
      : `You reached "${currentWord(world)}" in ${world.rungs.length} steps; the target was "${world.to}". Score ${world.score}.`;
    end.appendChild(p);
    const again = document.createElement('p');
    again.textContent = 'Press the New ladder button for another round.';
    end.appendChild(again);
  } else {
    end.hidden = true;
  }
  document.getElementById('howto').classList.toggle('open', world.screen === SCREEN_HOWTO);
  const status = document.getElementById('status');
  status.textContent = world.screen === SCREEN_PLAY
    ? `Playing. ${currentWord(world)} to ${world.to}. ${world.rungs.length} rungs, score ${world.score}, ${Math.ceil(world.timeLeft)} seconds left.`
    : world.screen === SCREEN_END
      ? (world.won ? `Finished. Score ${world.score}.` : 'Round over.')
      : 'How to play.';
}

/** Build the on-screen keyboard once; keys call back into `onKey`. */
export function buildKeys(onKey) {
  const keys = document.getElementById('keys');
  for (const row of KEY_ROWS) {
    const div = document.createElement('div');
    div.className = 'krow';
    for (const letter of row) {
      const b = document.createElement('button');
      b.className = 'key';
      b.textContent = letter.toUpperCase();
      b.addEventListener('click', () => onKey(letter));
      div.appendChild(b);
    }
    if (row === 'zxcvbnm') {
      const back = document.createElement('button');
      back.className = 'key wide';
      back.textContent = '⌫ Back';
      back.addEventListener('click', () => onKey('Backspace'));
      div.appendChild(back);
      const enter = document.createElement('button');
      enter.className = 'key wide';
      enter.textContent = 'Enter ⏎';
      enter.addEventListener('click', () => onKey('Enter'));
      div.appendChild(enter);
    }
    keys.appendChild(div);
  }
}

export { SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY };
