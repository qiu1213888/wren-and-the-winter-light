// The dialogue bar: a queue of {speaker, text} lines, revealed one
// character at a time. Clicking (or any key) finishes the current line;
// clicking again moves to the next. The bar sits above the satchel so the
// player always sees who is speaking while they play.

export const TYPE_MS_PER_CHAR = 18;

export function say(state, speaker, text) {
  state.dialogue.push({ speaker, text });
  if (!state.dialogueOpen) openNext(state);
}

export function sayMany(state, lines) {
  for (const [speaker, text] of lines) state.dialogue.push({ speaker, text });
  if (!state.dialogueOpen) openNext(state);
}

function openNext(state) {
  const line = state.dialogue[0];
  if (!line) {
    state.dialogueOpen = false;
    state.dialogueShown = '';
    return;
  }
  state.dialogueOpen = true;
  state.dialogueShown = '';
  state.dialogueDone = false;
  state.dialogueStartedAt = state.time;
}

// Advance the typewriter by dt seconds; call every frame.
export function tickDialogue(state, dt) {
  if (!state.dialogueOpen) return;
  const line = state.dialogue[0];
  if (!line || state.dialogueDone) return;
  const chars = Math.floor(((state.time - state.dialogueStartedAt) * 1000) / TYPE_MS_PER_CHAR);
  state.dialogueShown = line.text.slice(0, chars);
  if (chars >= line.text.length) {
    state.dialogueShown = line.text;
    state.dialogueDone = true;
  }
}

// A click / keypress while the bar is open: finish the line, or move on.
export function advanceDialogue(state) {
  if (!state.dialogueOpen) return false;
  const line = state.dialogue[0];
  if (!line) return false;
  if (!state.dialogueDone) {
    state.dialogueShown = line.text;
    state.dialogueDone = true;
    return true;
  }
  state.dialogue.shift();
  openNext(state);
  return true;
}

export function currentLine(state) {
  return state.dialogueOpen ? state.dialogue[0] : null;
}
