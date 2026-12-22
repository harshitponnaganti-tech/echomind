
/* Run with node --test tests/local.test.js. DOM and speech are simulated. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

class Element {
  constructor(id = '') {
    this.id = id; this.dataset = {}; this.style = { setProperty() {} };
    this.attrs = {}; this.handlers = {}; this.value = ''; this.children = [];
    const names = new Set();
    this.classList = { add: n => names.add(n), remove: n => names.delete(n),
      contains: n => names.has(n), toggle: (n, force) => {
        const on = force === undefined ? !names.has(n) : force;
        if (on) names.add(n); else names.delete(n); return on;
      } };
  }
  addEventListener(type, fn) { (this.handlers[type] ||= []).push(fn); }
  setAttribute(k, v) { this.attrs[k] = v; }
  querySelectorAll() { return []; }
  replaceChildren() { this.children = []; }
  appendChild(el) { this.children.push(el); }
  focus() { this.focused = true; }
  setSelectionRange(a, b) { this.selection = [a,b]; }
  closest() { return null; }
  fire(type, extra = {}) {
    for (const fn of this.handlers[type] || []) fn({ target: this, preventDefault() {}, stopPropagation() {}, ...extra });
  }
}
function boot(saved = {}) {
  const elements = new Map(), storage = { ...saved }, events = {};
  const el = id => { if (!elements.has(id)) elements.set(id, new Element(id)); return elements.get(id); };
  const document = { documentElement: new Element('root'), getElementById: el,
    createElement: () => new Element(), querySelectorAll: () => [], addEventListener() {} };
  const speech = { spoken: [], getVoices: () => [], cancel() {}, addEventListener() {},
    speak(u) { this.spoken.push(u.text); } };
  const window = { location: { hash: '' }, speechSynthesis: speech, scrollY: 0,
    matchMedia: () => ({ matches: false }), scrollTo() {},
    requestAnimationFrame: fn => fn(), addEventListener: (name, fn) => { events[name] = fn; } };
  const localStorage = { getItem: k => storage[k] || null, setItem: (k,v) => { storage[k] = v; }, removeItem: k => { delete storage[k]; } };
  const context = { document, window, localStorage, history: { replaceState() {} },
    SpeechSynthesisUtterance: function(text) { this.text = text; },
    setTimeout: () => 0, clearTimeout() {}, console };
  const app = read('app.js').replace(/\}\)\(\);\s*$/, `globalThis.hooks = {
    getState: () => state, rankedPhrases, instantSuggestions, insertInstantSuggestion,
    validateUsage, renderBoard, renderSentenceBuilder, recordHistory, setView, speakText
  };})();`);
  vm.runInNewContext(read('data.js') + '\n' + read('icons.js') + '\n' + app, context);
  return { ...context.hooks, el, storage, speech, window, events };
}
const plain = x => JSON.parse(JSON.stringify(x));

test('all categories and vocabulary remain available with local PNG assets', () => {
  const b = boot(); b.setView('board'); b.renderBoard();
  const html = b.el('board-groups-container').innerHTML;
  assert.equal((html.match(/data-card-id=/g) || []).length, 60);
  assert.equal((html.match(/category-group-title"/g) || []).length, 6);
  for (const match of html.matchAll(/assets\/cards\/([a-z]+)\.png/g)) {
    const bytes = fs.readFileSync(path.join(root, 'assets/cards', match[1] + '.png'));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  }
});
test('legacy data survives loading and speech history survives reload', () => {
  const legacy = { lang: 'en', contrast: 'high', customWords: [{id:'cw_1',cat:'core',label:'Tea'}],
    history: ['Hello'], totalSpoken: 3, phrases: [{id:'p1',cat:'core',fav:true,texts:{en:'Hello'}}] };
  const b = boot({ echomind_v1_state: JSON.stringify(legacy) });
  assert.equal(b.getState().contrast, 'high');
  assert.equal(b.getState().customWords[0].label, 'Tea');
  b.recordHistory('Hello');
  const reload = boot(b.storage);
  assert.equal(reload.getState().phrases[0].fav, true);
  assert.equal(reload.getState().totalSpoken, 4);
  assert.equal(reload.getState().history[0], 'Hello');
});
test('quick phrases are complete, unique and adapt to usage', () => {
  const b = boot();
  const first = plain(b.rankedPhrases());
  assert.ok(first.length >= 6);
  assert.equal(new Set(first.map(p => p.key)).size, first.length);
  assert.ok(first.every(p => /[.!?।]$/.test(p.text)));
  b.recordHistory('I don\u0027t understand.');
  b.recordHistory('I don\u0027t understand.');
  assert.equal(b.rankedPhrases()[0].text, "I don't understand.");
});
test('instant typing suggests and insertion edits only the input', () => {
  const b = boot(); const input = b.el('instant-text');
  input.value = 'I wa'; input.fire('input');
  assert.ok(b.el('instant-suggestions').children.length > 0);
  const suggestion = b.instantSuggestions('I wa').find(x => x.kind === 'phrase');
  assert.ok(suggestion); b.insertInstantSuggestion(input, suggestion);
  assert.ok(input.value.toLowerCase().startsWith('i wa'));
  assert.equal(b.getState().sentence.length, 0);
  assert.equal(b.speech.spoken.length, 0);
  b.el('instant-speak-form').fire('submit');
  assert.equal(b.speech.spoken.length, 1);
  assert.equal(b.getState().sentence.length, 0);
});
test('sentence builder, explicit speech and compact controls', () => {
  const b = boot(); b.setView('board');
  b.el('custom-text-input').value = 'Hello'; b.el('custom-text-form').fire('submit');
  assert.equal(b.getState().sentence[0].text, 'Hello');
  b.el('btn-undo-word').fire('click'); assert.equal(b.getState().sentence.length, 0);
  b.el('btn-redo-sentence').fire('click'); assert.equal(b.getState().sentence.length, 1);
  b.el('btn-speak-sentence').fire('click'); assert.equal(b.speech.spoken[0], 'Hello');
  b.window.scrollY = 300; b.events.scroll();
  assert.ok(b.el('board-sticky').classList.contains('is-compact'));
  b.el('board-expand').fire('click');
  assert.equal(b.el('board-expand').attrs['aria-expanded'], 'true');
  b.window.scrollY = 0; b.events.scroll();
  assert.equal(b.el('board-sticky').classList.contains('is-compact'), false);
});
test('malformed new usage data is discarded', () => {
  const b = boot({ echomind_v1_state: JSON.stringify({ phraseUsage: [null, {lang:'en',text:'x',count:-1,lastUsed:1}] }) });
  assert.equal(b.getState().phraseUsage.length, 0);
});
