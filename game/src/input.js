// Keyboard and mouse input: letters, Enter, Backspace, L for Leap, N for a
// new ladder, H for the how-to panel.
import { backspace, submit, toggleLeap, typeLetter, SCREEN_HOWTO, SCREEN_PLAY } from './world.js';

/**
 * Handle one key. `redraw` repaints after the world changes; `actions` holds
 * the start / new-ladder / how-to callbacks the page owns.
 */
export function handleKey(world, key, redraw, actions) {
  if (key === 'Enter') {
    if (world.screen === SCREEN_HOWTO) {
      actions.start();
    } else if (world.screen === SCREEN_PLAY) {
      submit(world);
    }
    redraw();
    return;
  }
  // Letters always type: shortcuts live on keys no word needs, so typing a
  // word that holds an L, N or H never fires a command by accident.
  if (key === 'Escape') {
    actions.toggleHowto();
    redraw();
    return;
  }
  if (world.screen !== SCREEN_PLAY) return;
  if (key === 'Backspace') backspace(world);
  else if (key === ' ') toggleLeap(world);
  else if (/^[a-zA-Z]$/.test(key)) typeLetter(world, key.toLowerCase());
  redraw();
}

/** Wire the page's keyboard and buttons to the world. */
export function bindInput(world, redraw, actions) {
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    // Enter / Space would otherwise re-click whichever button has focus.
    if (event.key === 'Enter' || event.key === ' ') event.preventDefault();
    handleKey(world, event.key, redraw, actions);
  });
  document.getElementById('btnSubmit').addEventListener('click', () => {
    submit(world);
    redraw();
  });
  document.getElementById('btnLeap').addEventListener('click', () => {
    toggleLeap(world);
    redraw();
  });
  document.getElementById('btnHow').addEventListener('click', () => {
    actions.toggleHowto();
    redraw();
  });
  document.getElementById('btnNew').addEventListener('click', () => {
    actions.newLadder();
    redraw();
  });
  document.getElementById('btnStart').addEventListener('click', () => {
    actions.start();
    redraw();
  });
}
