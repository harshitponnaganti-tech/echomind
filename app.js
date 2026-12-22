/* ==========================================================================
   EchoMind v2.0 — Complete Product Upgrade (Stage 1A + 1B + 1C + 1D)
   Preserves STORAGE_KEY ('echomind_v1_state') & safely migrates existing data
   ========================================================================== */
(() => {
  const STORAGE_KEY = 'echomind_v1_state';
  const defaultState = {
    view: 'home',
    lang: 'en',
    textSize: 'normal',
    boardDensity: 'standard',
    contrast: 'normal',
    rate: 0.96,
    pitch: 1,
    voiceURI: '',
    autoSpeak: true,
    showSuggestions: true,
    activeCategory: 'all',
    phraseCategory: 'all',
    searchQuery: '',
    phraseSearchQuery: '',
    sentence: [],
    customWords: [],
    phrases: EchoData.DEFAULT_PHRASES.map(p => ({ ...p, texts: { ...p.texts } })),
    history: [],
    wordFreq: {},
    bigrams: {},
    totalSpoken: 0,
    phraseUsage: []
  };

  let state = loadState();
  let speakingUtterance = null;
  let isSpeaking = false;
  let activePhraseId = null;
  let editingPhraseId = null;
  let selectedPhraseCat = 'core';
  let selectedWordCat = 'core';
  let selectedWordEmoji = '';
  let toastTimer = null;
  let resetArmed = false;
  let resetTimer = null;
  let lastDeletedWord = null;
  const redoStack = [];
  let favouritesOnly = false;

  const $ = (id) => document.getElementById(id);

  function cloneDefault() {
    return JSON.parse(JSON.stringify(defaultState));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      const base = cloneDefault();
      return {
        ...base,
        ...parsed,
        boardDensity: ['compact', 'standard', 'spacious'].includes(parsed.boardDensity) ? parsed.boardDensity : 'standard',
        pitch: typeof parsed.pitch === 'number' ? parsed.pitch : 1,
        voiceURI: typeof parsed.voiceURI === 'string' ? parsed.voiceURI : '',
        showSuggestions: typeof parsed.showSuggestions === 'boolean' ? parsed.showSuggestions : true,
        phraseCategory: typeof parsed.phraseCategory === 'string' ? parsed.phraseCategory : 'all',
        phraseSearchQuery: typeof parsed.phraseSearchQuery === 'string' ? parsed.phraseSearchQuery : '',
        sentence: Array.isArray(parsed.sentence) ? parsed.sentence : [],
        customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
        phrases: Array.isArray(parsed.phrases) && parsed.phrases.length ? parsed.phrases : base.phrases,
        history: Array.isArray(parsed.history) ? parsed.history : [],
        wordFreq: parsed.wordFreq && typeof parsed.wordFreq === 'object' ? parsed.wordFreq : {},
        bigrams: parsed.bigrams && typeof parsed.bigrams === 'object' ? parsed.bigrams : {},
        phraseUsage: validateUsage(parsed.phraseUsage),
        totalSpoken: typeof parsed.totalSpoken === 'number' ? parsed.totalSpoken : 0
      };
    } catch {
      return cloneDefault();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function t(key) {
    const pack = EchoData.UI_STRINGS[state.lang] || EchoData.UI_STRINGS.en;
    return pack[key] ?? EchoData.UI_STRINGS.en[key] ?? key;
  }

  function catName(catId) {
    const pack = EchoData.UI_STRINGS[state.lang] || EchoData.UI_STRINGS.en;
    return (pack.catNames && pack.catNames[catId]) || catId;
  }

  function catMeta(catId) {
    return EchoData.CATEGORIES.find(c => c.id === catId) || EchoData.CATEGORIES[0];
  }

  function getAllCards() {
    return [
      ...EchoData.CARDS.map(c => ({ ...c, label: c.labels[state.lang] || c.labels.en, isCustom: false })),
      ...state.customWords.map(c => ({ ...c, isCustom: true }))
    ];
  }

  function showToast(msg, undoCallback = null) {
    const toast = $('toast');
    const undoBtn = $('toast-undo-btn');
    $('toast-msg').textContent = msg;
    if (undoCallback) {
      undoBtn.hidden = false;
      undoBtn.textContent = t('toastUndo');
      undoBtn.onclick = () => {
        undoCallback();
        toast.classList.remove('show');
        undoBtn.hidden = true;
      };
    } else {
      undoBtn.hidden = true;
      undoBtn.onclick = null;
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      undoBtn.hidden = true;
    }, undoCallback ? 4200 : 2400);
  }

  /* ========================================================================
     SPEECH SYNTHESIS ENGINE (with Voice Picker, Pitch, Rate & Test)
     ======================================================================== */
  function getAvailableVoicesForLang(langCode) {
    if (!('speechSynthesis' in window)) return [];
    const voices = window.speechSynthesis.getVoices();
    const prefix = langCode.toLowerCase();
    const exactLang = voices.filter(v => v.lang.toLowerCase().startsWith(prefix));
    return exactLang.length ? exactLang : voices;
  }

  function populateVoiceSelect() {
    const select = $('voice-select');
    if (!select) return;
    const voices = getAvailableVoicesForLang(state.lang);
    select.innerHTML = `<option value="">${escapeHtml(t('voiceAuto'))}</option>` +
      voices.map(v => `<option value="${escapeAttr(v.voiceURI)}" ${v.voiceURI === state.voiceURI ? 'selected' : ''}>${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`).join('');
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    speakingUtterance = null;
    isSpeaking = false;
    activePhraseId = null;
    updateSpeakVisuals();
  }

  function speakText(text, phraseId = null, recordStat = true, expressionOverride = null) {
    const clean = (text || '').trim();
    if (!clean) return;
    if (recordStat && window.EchoMindV3) {
      const context = phraseId === 'instant' ? 'instant' : 'sentence';
      if (!window.EchoMindV3.ensureExpression(context, () => speakText(clean, phraseId, recordStat))) return;
    }
    if (!('speechSynthesis' in window)) {
      showToast(t('toastNoSpeech'));
      return;
    }
    if (isSpeaking && activePhraseId === phraseId) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const langObj = EchoData.LANGUAGES.find(l => l.code === state.lang) || EchoData.LANGUAGES[0];
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = langObj.speechLang;
    utter.rate = state.rate;
    utter.pitch = state.pitch;

    const voices = window.speechSynthesis.getVoices();
    const picked = state.voiceURI ? voices.find(v => v.voiceURI === state.voiceURI && v.lang.toLowerCase().startsWith(state.lang.toLowerCase())) : null;
    const targetLocale = langObj.speechLang.toLowerCase();
    const targetPrefix = state.lang.toLowerCase();
    const match = picked
      || voices.find(v => v.lang.toLowerCase() === targetLocale)
      || voices.find(v => v.lang.toLowerCase().startsWith(targetPrefix));
    if (match) utter.voice = match;

    utter.onstart = () => {
      isSpeaking = true;
      activePhraseId = phraseId;
      updateSpeakVisuals();
    };
    utter.onend = utter.onerror = () => {
      isSpeaking = false;
      activePhraseId = null;
      speakingUtterance = null;
      updateSpeakVisuals();
    };

    if (window.EchoMindV3) window.EchoMindV3.applySpeech(utter, phraseId === 'instant' ? 'instant' : 'sentence', expressionOverride);
    speakingUtterance = utter;
    if (recordStat) {
      recordHistory(clean);
    }
    window.speechSynthesis.speak(utter);
  }


  // Usage is optional in older saves. Only bounded, well-formed entries are retained.
  function validateUsage(value) {
    if (!Array.isArray(value)) return [];
    return value.filter(x => x && EchoData.LANGUAGES.some(l => l.code === x.lang)
      && typeof x.text === 'string' && x.text.trim() && x.text.length <= 500
      && Number.isSafeInteger(x.count) && x.count > 0
      && Number.isFinite(x.lastUsed) && x.lastUsed > 0)
      .slice(0, 300).map(x => ({ lang: x.lang, text: x.text.trim(), count: Math.min(x.count, 1000000), lastUsed: x.lastUsed }));
  }

  function phraseKey(text) {
    return String(text).normalize('NFKC').toLocaleLowerCase(state.lang)
      .replace(/[\s.!?।,]+/g, ' ').trim();
  }

  function notePhraseUse(text) {
    if (!text || text.length > 500) return;
    const key = phraseKey(text);
    const entry = state.phraseUsage.find(x => x.lang === state.lang && phraseKey(x.text) === key);
    if (entry) { entry.count = Math.min(entry.count + 1, 1000000); entry.lastUsed = Date.now(); }
    else state.phraseUsage.unshift({ lang: state.lang, text: text.trim(), count: 1, lastUsed: Date.now() });
    state.phraseUsage = state.phraseUsage.sort((a,b) => b.lastUsed - a.lastUsed).slice(0, 300);
  }

  // Rank by usage count, recent history, favourite status, then stable default order.
  function rankedPhrases() {
    const lang = state.lang;
    const candidates = [
      ...state.phrases.map(p => ({ text: p.texts[lang] || p.texts.en, cat: p.cat, fav: !!p.fav })),
      ...(EchoData.QUICK_PHRASES[lang] || EchoData.QUICK_PHRASES.en).map(text => ({ text, cat: 'core', fav: false })),
      ...state.history.map(text => ({ text, cat: 'core', fav: false })),
      ...state.phraseUsage.filter(x => x.lang === lang).map(x => ({ text: x.text, cat: 'core', fav: false }))
    ];
    const seen = new Map();
    candidates.forEach((p, index) => {
      if (typeof p.text !== 'string' || !p.text.trim() || p.text.length > 500) return;
      const key = phraseKey(p.text);
      if (!key) return;
      if (seen.has(key)) { if (p.fav) seen.get(key).fav = true; return; }
      seen.set(key, { ...p, index, key });
    });
    return [...seen.values()].map(p => {
      const usage = state.phraseUsage.find(x => x.lang === lang && phraseKey(x.text) === p.key);
      const recent = state.history.findIndex(x => typeof x === 'string' && phraseKey(x) === p.key);
      return { ...p, count: usage ? usage.count : recent >= 0 ? 1 : 0, lastUsed: usage ? usage.lastUsed : 0, recent: recent < 0 ? 999 : recent };
    }).sort((a,b) => b.count - a.count || b.lastUsed - a.lastUsed || a.recent - b.recent || Number(b.fav) - Number(a.fav) || a.index - b.index);
  }

  function instantSuggestions(input) {
    const query = phraseKey(input);
    const phrases = rankedPhrases();
    const words = getAllCards().map(c => ({ text: c.label, cat: c.cat }));
    const candidates = [...phrases.map(p => ({ text: p.text, kind: 'phrase' })),
      ...words.map(w => ({ text: w.text, kind: 'word' }))];
    const tokens = query.split(' ');
    const fragment = /\s$/.test(input) ? '' : tokens[tokens.length - 1];
    const seen = new Set();
    return candidates.map((p, index) => {
      const key = phraseKey(p.text);
      const parts = key.split(' ');
      const score = !query ? (p.kind === 'phrase' ? 1 : 0)
        : key === query ? 0 : p.kind === 'phrase' && key.startsWith(query) ? 5
        : p.kind === 'word' && fragment && key.startsWith(fragment) ? 3 : 0;
      return { ...p, key, score, index };
    }).filter(p => p.score > 0 && p.key !== query && !seen.has(p.key) && seen.add(p.key))
      .sort((a,b) => b.score - a.score || a.index - b.index).slice(0, 5);
  }

  function insertInstantSuggestion(input, suggestion) {
    const value = input.value;
    if (suggestion.kind === 'phrase' && phraseKey(suggestion.text).startsWith(phraseKey(value))) {
      input.value = suggestion.text;
    } else {
      const before = /\s$/.test(value) ? value : value.replace(/[^\s]*$/, '');
      input.value = before + suggestion.text + ' ';
    }
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }

  function renderInstantSuggestions() {
    const input = $('instant-text');
    const list = $('instant-suggestions');
    if (!input || !list) return;
    list.replaceChildren();
    instantSuggestions(input.value).forEach(s => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'instant-suggestion';
      button.textContent = s.text;
      button.addEventListener('click', () => { insertInstantSuggestion(input, s); renderInstantSuggestions(); });
      list.appendChild(button);
    });
  }

  function recordHistory(text) {
    notePhraseUse(text);
    state.history = [text, ...state.history.filter(item => item !== text)].slice(0, 12);
    state.totalSpoken = (state.totalSpoken || 0) + 1;
    saveState();
    if (state.view === 'phrases') renderHistory();
    if (state.view === 'home') renderHomeStats();
  }

  function recordWordUsage(cardId, prevCardId) {
    redoStack.length = 0;
    if (!cardId) return;
    state.wordFreq[cardId] = (state.wordFreq[cardId] || 0) + 1;
    if (prevCardId && prevCardId !== cardId) {
      if (!state.bigrams[prevCardId]) state.bigrams[prevCardId] = {};
      state.bigrams[prevCardId][cardId] = (state.bigrams[prevCardId][cardId] || 0) + 1;
    }
  }

  function updateSpeakVisuals() {
    const btn = $('btn-speak-sentence');
    const builder = $('sentence-builder-card');
    if (btn) {
      btn.classList.toggle('speaking', isSpeaking && activePhraseId === null);
      $('speak-btn-label').textContent = (isSpeaking && activePhraseId === null) ? t('stopBtn') : t('speakBtn');
    }
    if (builder) {
      builder.classList.toggle('is-speaking', isSpeaking && activePhraseId === null);
    }
    document.querySelectorAll('.phrase-card[data-phrase-id]').forEach(el => {
      el.classList.toggle('speaking', isSpeaking && el.dataset.phraseId === activePhraseId);
    });
  }

  /* ========================================================================
     NAVIGATION, POPOVERS & MODALS
     ======================================================================== */
  function setPopoverOpen(popoverId, btnId, open) {
    const pop = $(popoverId);
    const btn = $(btnId);
    if (pop) pop.classList.toggle('open', open);
    if (btn) btn.setAttribute('aria-expanded', String(open));
  }

  function closeAllPopovers() {
    setPopoverOpen('lang-popover', 'lang-menu-btn', false);
    setPopoverOpen('settings-popover', 'settings-menu-btn', false);
    disarmReset();
  }

  function closeAllModals() {
    $('modal-add-phrase').classList.remove('open');
    $('modal-add-word').classList.remove('open');
    editingPhraseId = null;
  }

  function setView(viewName, syncHash = true) {
    const valid = ['home', 'board', 'phrases'];
    const target = valid.includes(viewName) ? viewName : 'home';
    state.view = target;
    saveState();
    if (syncHash && window.location.hash !== `#${target}`) {
      history.replaceState(null, '', `#${target}`);
    }
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${target}`));
    document.querySelectorAll('.nav-pill').forEach(b => b.classList.toggle('active', b.dataset.view === target));
    document.querySelectorAll('.mobile-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === target));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (target === 'home') renderHome();
    if (target === 'board') renderBoard();
    if (target === 'phrases') renderPhrasesView();
  }

  function setLanguage(langCode) {
    state.lang = langCode;
    document.documentElement.lang = langCode;
    document.dispatchEvent(new Event('echomind:language'));
    saveState();
    renderAll();
  }

  function applyAccessibility() {
    document.documentElement.dataset.textSize = state.textSize;
    document.documentElement.dataset.contrast = state.contrast;
    document.documentElement.dataset.density = state.boardDensity;
    $('size-normal-btn').classList.toggle('active', state.textSize === 'normal');
    $('size-large-btn').classList.toggle('active', state.textSize === 'large');
    $('density-compact-btn').classList.toggle('active', state.boardDensity === 'compact');
    $('density-standard-btn').classList.toggle('active', state.boardDensity === 'standard');
    $('density-spacious-btn').classList.toggle('active', state.boardDensity === 'spacious');
    $('rate-slow-btn').classList.toggle('active', state.rate === 0.75);
    $('rate-normal-btn').classList.toggle('active', state.rate === 0.96);
    $('rate-fast-btn').classList.toggle('active', state.rate === 1.18);
    $('pitch-low-btn').classList.toggle('active', state.pitch === 0.85);
    $('pitch-normal-btn').classList.toggle('active', state.pitch === 1);
    $('pitch-high-btn').classList.toggle('active', state.pitch === 1.18);
    $('toggle-contrast').setAttribute('aria-checked', String(state.contrast === 'high'));
    $('toggle-autospeak').setAttribute('aria-checked', String(Boolean(state.autoSpeak)));
    $('toggle-suggestions').setAttribute('aria-checked', String(Boolean(state.showSuggestions)));
    populateVoiceSelect();
  }

  /* ========================================================================
     STATIC ICONS & LOCALIZED COPY
     ======================================================================== */
  function renderStaticIcons() {
    $('brand-mark-slot').innerHTML = EchoIcons.ui('brand');
    $('lang-btn-icon').innerHTML = EchoIcons.ui('globe');
    $('settings-btn-icon').innerHTML = EchoIcons.ui('settings');
    $('speak-btn-icon-slot').innerHTML = EchoIcons.ui('speak');
    $('search-icon-slot').innerHTML = EchoIcons.ui('search');
    $('phrases-search-icon-slot').innerHTML = EchoIcons.ui('search');
    $('btn-clear-search').innerHTML = EchoIcons.ui('close');
    $('home-lang-icon').innerHTML = EchoIcons.ui('globe');
    $('frequent-badge-icon').innerHTML = EchoIcons.ui('sparkle');
    $('modal-phrase-close').innerHTML = EchoIcons.ui('close');
    $('modal-word-close').innerHTML = EchoIcons.ui('close');

    const navConfig = [
      ['nav-home-btn', 'mnav-home-btn', 'home', 'navHome'],
      ['nav-board-btn', 'mnav-board-btn', 'board', 'navBoard'],
      ['nav-phrases-btn', 'mnav-phrases-btn', 'phrases', 'navPhrases']
    ];
    navConfig.forEach(([dId, mId, view, labelKey]) => {
      const icon = EchoIcons.ui(view);
      $(dId).innerHTML = `${icon}<span>${t(labelKey)}</span>`;
      $(mId).innerHTML = `${icon}<span>${t(labelKey)}</span>`;
    });

    $('cta-start-btn').innerHTML = `<span>${t('ctaStart')}</span>${EchoIcons.ui('arrowRight')}`;
    $('cta-phrases-btn').innerHTML = `${EchoIcons.ui('phrases')}<span>${t('ctaPhrases')}</span>`;
    $('home-view-all-phrases').innerHTML = `<span>${t('homeViewAllPhrases')}</span>${EchoIcons.ui('arrowRight')}`;
    $('btn-add-custom').innerHTML = `${EchoIcons.ui('plus')}<span>${t('addWordBtn')}</span>`;
    $('btn-undo-word').innerHTML = `${EchoIcons.ui('undo')}<span>${t('undoBtn')}</span>`;
    $('btn-copy-sentence').innerHTML = `${EchoIcons.ui('copy')}<span>${t('copyBtn')}</span>`;
    $('btn-save-sentence').innerHTML = `${EchoIcons.ui('star')}<span>${t('saveFavBtn')}</span>`;
    $('btn-clear-sentence').innerHTML = `${EchoIcons.ui('trash')}<span>${t('clearBtn')}</span>`;
    $('btn-open-add-phrase').innerHTML = `${EchoIcons.ui('plus')}<span>${t('openAddPhraseBtn')}</span>`;
    $('btn-test-voice').innerHTML = `${EchoIcons.ui('play')}<span>${t('testVoiceBtn')}</span>`;
    $('btn-export-data').innerHTML = `${EchoIcons.ui('download')}<span>${t('exportBtn')}</span>`;
    $('btn-import-data').innerHTML = `${EchoIcons.ui('upload')}<span>${t('importBtn')}</span>`;
    $('btn-clear-history').innerHTML = `${EchoIcons.ui('history')}<span>${t('clearHistoryBtn')}</span>`;
    $('btn-reset-data').innerHTML = `${EchoIcons.ui('reset')}<span>${resetArmed ? t('resetConfirmBtn') : t('resetAppBtn')}</span>`;
  }

  function renderLocalizedText() {
    const langObj = EchoData.LANGUAGES.find(l => l.code === state.lang) || EchoData.LANGUAGES[0];
    $('lang-btn-code').textContent = langObj.badge;
    $('lang-popover-title').textContent = t('langPopoverTitle');
    $('settings-popover-title').textContent = t('settingsPopoverTitle');
    $('lbl-text-size').textContent = t('lblTextSize');
    $('size-normal-btn').textContent = t('sizeNormal');
    $('size-large-btn').textContent = t('sizeLarge');
    $('lbl-board-density').textContent = t('lblBoardDensity');
    $('density-compact-btn').textContent = t('densityCompact');
    $('density-standard-btn').textContent = t('densityStandard');
    $('density-spacious-btn').textContent = t('densitySpacious');
    $('lbl-speech-rate').textContent = t('lblSpeechRate');
    $('rate-slow-btn').textContent = t('rateSlow');
    $('rate-normal-btn').textContent = t('rateNormal');
    $('rate-fast-btn').textContent = t('rateFast');
    $('lbl-pitch').textContent = t('lblPitch');
    $('pitch-low-btn').textContent = t('pitchLow');
    $('pitch-normal-btn').textContent = t('pitchNormal');
    $('pitch-high-btn').textContent = t('pitchHigh');
    $('lbl-voice').textContent = t('lblVoice');
    $('lbl-contrast').textContent = t('lblContrast');
    $('desc-contrast').textContent = t('descContrast');
    $('lbl-autospeak').textContent = t('lblAutospeak');
    $('desc-autospeak').textContent = t('descAutospeak');
    $('lbl-suggestions').textContent = t('lblSuggestions');
    $('desc-suggestions').textContent = t('descSuggestions');
    $('lbl-backup').textContent = t('lblBackup');

    $('home-eyebrow').textContent = t('homeEyebrow');
    $('home-title').textContent = t('homeTitle');
    $('home-subtitle').textContent = t('homeSubtitle');
    $('home-quick-title').textContent = t('homeQuickTitle');
    $('home-quick-sub').textContent = t('homeQuickSub');
    $('home-fav-title').textContent = t('homeFavTitle');
    $('home-fav-sub').textContent = t('homeFavSub');
    $('home-lang-title').textContent = t('homeLangTitle');
    $('home-lang-sub').textContent = t('homeLangSub');

    const instantCopy = {
      en: ['Instant Speak', 'Type a message to speak now', 'Speak now', 'Redo'],
      es: ['Hablar al instante', 'Escribe un mensaje para hablar ahora', 'Hablar ahora', 'Rehacer'],
      fr: ['Parler immédiatement', 'Saisissez un message à prononcer', 'Parler', 'Rétablir'],
      hi: ['तुरंत बोलें', 'बोलने के लिए संदेश लिखें', 'अभी बोलें', 'फिर करें'],
      te: ['వెంటనే వినిపించు', 'వినిపించడానికి సందేశం రాయండి', 'ఇప్పుడు వినిపించు', 'మళ్లీ చేయి']
    }[state.lang] || ['Instant Speak', 'Type a message to speak now', 'Speak now', 'Redo'];
    $('phrase-favourites-only').textContent = ({ en: 'Favourites only', es: 'Solo favoritos', fr: 'Favoris uniquement', hi: 'केवल पसंदीदा', te: 'ఇష్టమైనవి మాత్రమే' })[state.lang] || 'Favourites only';
    const labels = { en: 'Text suggestions', es: 'Sugerencias de texto', fr: 'Suggestions de texte', hi: 'पाठ के सुझाव', te: 'పాఠ్య సూచనలు' };
    $('instant-suggestions-label').textContent = labels[state.lang] || labels.en;
    $('instant-suggestions').setAttribute('aria-label', labels[state.lang] || labels.en);
    $('instant-label').textContent = instantCopy[0];
    $('instant-text').placeholder = instantCopy[1];
    $('instant-submit').textContent = instantCopy[2];
    $('btn-redo-sentence').textContent = instantCopy[3];
    $('custom-text-input').placeholder = t('customInputPlaceholder');
    $('board-search-input').placeholder = t('searchPlaceholder');
    $('phrases-search-input').placeholder = t('phrasesSearchPlaceholder');
    $('btn-clear-search').setAttribute('aria-label', t('clearSearchAria'));
    $('shortcut-hint').textContent = t('shortcutHint');
    $('frequent-words-title').textContent = t('topWordsLabel');
    $('phrases-heading').textContent = t('phrasesHeading');
    $('phrases-subheading').textContent = t('phrasesSubheading');
    $('recent-heading').textContent = t('recentHeading');
    $('phrases-fav-section-title').textContent = t('phrasesFavTitle');
    $('phrases-all-section-title').textContent = t('phrasesOtherTitle');
    $('footer-text').textContent = t('footerText');

    $('modal-phrase-title').textContent = editingPhraseId ? t('modalEditPhraseTitle') : t('modalPhraseTitle');
    $('lbl-new-phrase').textContent = t('lblNewPhrase');
    $('input-new-phrase').placeholder = t('newPhrasePlaceholder');
    $('lbl-new-phrase-cat').textContent = t('lblNewPhraseCat');
    $('btn-cancel-phrase').textContent = t('cancelBtn');
    $('btn-submit-phrase').textContent = t('saveBtn');

    $('modal-word-title').textContent = t('modalWordTitle');
    $('lbl-new-word').textContent = t('lblNewWord');
    $('input-new-word').placeholder = t('newWordPlaceholder');
    $('lbl-new-word-cat').textContent = t('lblNewWordCat');
    $('lbl-new-word-emoji').textContent = t('lblNewWordEmoji');
    $('btn-cancel-word').textContent = t('cancelBtn');
    $('btn-submit-word').textContent = t('saveBtn');

    updateSpeakVisuals();
  }

  function renderLanguageMenus() {
    const itemsWrap = $('lang-popover-items');
    itemsWrap.innerHTML = EchoData.LANGUAGES.map(lang => `
      <button class="popover-item ${lang.code === state.lang ? 'active' : ''}" data-lang="${lang.code}" role="menuitem">
        <span>${lang.native} <span class="popover-item-sub">(${lang.label})</span></span>
        ${lang.code === state.lang ? EchoIcons.ui('check') : ''}
      </button>
    `).join('');

    itemsWrap.querySelectorAll('.popover-item').forEach(btn => {
      btn.addEventListener('click', () => {
        setLanguage(btn.dataset.lang);
        setPopoverOpen('lang-popover', 'lang-menu-btn', false);
      });
    });

    const chipsWrap = $('home-lang-chips');
    chipsWrap.innerHTML = EchoData.LANGUAGES.map(lang => `
      <button class="lang-chip ${lang.code === state.lang ? 'active' : ''}" data-lang="${lang.code}">
        <span class="lang-chip-code">${lang.badge}</span>
        <span>${lang.native}</span>
      </button>
    `).join('');

    chipsWrap.querySelectorAll('.lang-chip').forEach(btn => {
      btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
    });
  }

  /* ========================================================================
     HOME VIEW (All 6 Categories + Adaptive Stats Strip + Favourites)
     ======================================================================== */
  function renderHomeStats() {
    const strip = $('home-stats-strip');
    if (!strip) return;
    const totalCards = EchoData.CARDS.length + state.customWords.length;
    strip.innerHTML = `
      <div class="stat-pill-card">
        <span class="stat-pill-value">${state.totalSpoken || 0}</span>
        <span class="stat-pill-label">${t('statSpoken')}</span>
      </div>
      <div class="stat-pill-card">
        <span class="stat-pill-value">${state.phrases.length}</span>
        <span class="stat-pill-label">${t('statPhrases')}</span>
      </div>
      <div class="stat-pill-card">
        <span class="stat-pill-value">${state.customWords.length}</span>
        <span class="stat-pill-label">${t('statCustom')}</span>
      </div>
      <div class="stat-pill-card">
        <span class="stat-pill-value">${totalCards}</span>
        <span class="stat-pill-label">${t('statVocab')}</span>
      </div>
    `;
  }

  function renderHome() {
    renderHomeStats();

    // Show ALL 6 categories on Home Quick Access
    $('home-quick-grid').innerHTML = EchoData.CATEGORIES.map(meta => `
      <button class="quick-card ${meta.theme}" data-cat="${meta.id}">
        <span class="quick-card-icon">${EchoIcons.cat(meta.id)}</span>
        <span class="quick-card-title">${catName(meta.id)}</span>
        <span class="quick-card-desc">${t(meta.descKey)}</span>
        <span class="quick-card-arrow">${EchoIcons.ui('arrowRight')}</span>
      </button>
    `).join('');

    $('home-quick-grid').querySelectorAll('.quick-card').forEach(card => {
      card.addEventListener('click', () => {
        state.activeCategory = card.dataset.cat;
        state.searchQuery = '';
        setView('board');
      });
    });

    const favs = state.phrases.filter(p => p.fav).slice(0, 6);
    $('home-fav-grid').innerHTML = favs.map(p => {
      const meta = catMeta(p.cat);
      const text = p.texts[state.lang] || p.texts.en || '';
      return `
        <div class="phrase-card ${meta.theme}" data-phrase-id="${p.id}">
          <button class="phrase-main" data-speak-phrase="${p.id}">
            <span class="phrase-dot">${EchoIcons.cat(p.cat)}</span>
            <span class="phrase-text">${escapeHtml(text)}</span>
          </button>
          <div class="phrase-actions">
            <button class="mini-action-btn" data-load-phrase="${p.id}" title="${t('loadToBoard')}" aria-label="${t('loadToBoard')}">${EchoIcons.ui('load')}</button>
          </div>
        </div>
      `;
    }).join('');

    bindPhraseCardEvents($('home-fav-grid'));
  }

  /* ========================================================================
     ADAPTIVE SMART SUGGESTIONS & SENTENCE BUILDER
     ======================================================================== */
  function renderSuggestions() {
    const bar = $('suggestions-bar');
    const lbl = $('suggestions-label');
    const chips = $('suggestions-chips');
    if (!bar || !state.showSuggestions) {
      if (bar) bar.hidden = true;
      return;
    }
    bar.hidden = false;

    const allCards = getAllCards();
    if (!state.sentence.length) {
      const labels = { en: 'Frequently used phrases', es: 'Frases frecuentes', fr: 'Phrases fréquentes', hi: 'अक्सर उपयोग किए जाने वाले वाक्य', te: 'తరచుగా వాడే వాక్యాలు' };
      lbl.innerHTML = `${EchoIcons.ui('sparkle')}<span>${labels[state.lang] || labels.en}</span>`;
      chips.innerHTML = rankedPhrases().slice(0, 6).map(s => {
        const meta = catMeta(s.cat);
        return `<button type="button" class="suggestion-chip ${meta.theme}" data-quick="true" data-suggest-text="${escapeAttr(s.text)}" data-suggest-cat="${escapeAttr(s.cat)}">${escapeHtml(s.text)}</button>`;
      }).join('');
    } else {
      lbl.innerHTML = `${EchoIcons.ui('sparkle')}<span>${t('suggestionsLabel')}</span>`;
      const lastItem = state.sentence[state.sentence.length - 1];
      const lastId = lastItem.id || '';
      const usedIds = new Set(state.sentence.map(s => s.id).filter(Boolean));
      const learnedMap = (lastId && state.bigrams[lastId]) ? state.bigrams[lastId] : {};
      const learnedIds = Object.entries(learnedMap)
        .sort((a, b) => b[1] - a[1])
        .map(([id]) => id);
      const curatedIds = EchoData.NEXT_SUGGESTIONS[lastId] || EchoData.NEXT_SUGGESTIONS.default;
      const mergedIds = [...new Set([...learnedIds, ...curatedIds])]
        .filter(id => !usedIds.has(id))
        .slice(0, 6);

      const cards = mergedIds
        .map(id => allCards.find(c => c.id === id))
        .filter(Boolean);

      chips.innerHTML = cards.map(c => {
        const meta = catMeta(c.cat);
        return `<button type="button" class="suggestion-chip ${meta.theme}" data-suggest-id="${c.id}" data-suggest-text="${escapeAttr(c.label)}" data-suggest-cat="${c.cat}">${escapeHtml(c.label)}</button>`;
      }).join('');
    }

    chips.querySelectorAll('.suggestion-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const prev = state.sentence[state.sentence.length - 1];
        const cardId = btn.dataset.suggestId || null;
        const text = btn.dataset.suggestText;
        const cat = btn.dataset.suggestCat || 'core';
        redoStack.length = 0;
        state.sentence.push({ text, cat, id: cardId });
        if (cardId) recordWordUsage(cardId, prev && prev.id);
        saveState();
        renderSentenceBuilder();
        // Suggestions only edit the sentence. Speaking requires an explicit action.
      });
    });
  }

  function renderSentenceBuilder() {
    const tray = $('sentence-chips-tray');
    if (!state.sentence.length) {
      tray.innerHTML = `<span class="chips-placeholder">${t('sentencePlaceholder')}</span>`;
    } else {
      tray.innerHTML = state.sentence.map((item, idx) => {
        const meta = catMeta(item.cat);
        return `
          <span class="word-chip ${meta.theme}">
            <button type="button" class="word-chip-speak" data-speak-chip="${idx}" aria-label="${escapeAttr(t('ariaSpeakChip') + ': ' + item.text)}">
              <span class="word-chip-dot"></span>
              <span class="word-chip-text">${escapeHtml(item.text)}</span>
            </button>
            <button type="button" class="word-chip-remove" data-remove-idx="${idx}" aria-label="${escapeAttr(t('ariaRemoveChip') + ' ' + item.text)}">
              ${EchoIcons.ui('close')}
            </button>
          </span>
        `;
      }).join('');

      tray.querySelectorAll('[data-speak-chip]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = state.sentence[Number(btn.dataset.speakChip)];
          if (item) speakText(item.text, null, false);
        });
      });

      tray.querySelectorAll('.word-chip-remove').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.removeIdx);
          redoStack.push({ index: i, item: state.sentence.splice(i, 1)[0] });
          saveState();
          renderSentenceBuilder();
        });
      });
    }

    const hasWords = state.sentence.length > 0;
    $('btn-speak-sentence').disabled = !hasWords;
    $('btn-undo-word').disabled = !hasWords;
    $('btn-redo-sentence').disabled = !redoStack.length;
    $('btn-copy-sentence').disabled = !hasWords;
    $('btn-save-sentence').disabled = !hasWords;
    $('btn-clear-sentence').disabled = !hasWords;

    renderSuggestions();
    document.dispatchEvent(new Event('echomind:sentence'));
  }

  /* ========================================================================
     COMMUNICATION BOARD (Frequently Used + 60 Cards + Custom Emoji Cards)
     ======================================================================== */
  function renderFrequentWords() {
    const sec = $('frequent-words-section');
    const grid = $('frequent-words-grid');
    if (!sec || !grid) return;

    const allCards = getAllCards();
    const top = Object.entries(state.wordFreq || {})
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([id, count]) => ({ card: allCards.find(c => c.id === id), count }))
      .filter(x => x.card);

    if (!top.length || (state.searchQuery || '').trim()) {
      sec.style.display = 'none';
      return;
    }

    sec.style.display = 'block';
    grid.innerHTML = top.map(({ card, count }) => {
      const meta = catMeta(card.cat);
      return `
        <button type="button" class="freq-chip ${meta.theme}" data-freq-id="${card.id}" data-freq-label="${escapeAttr(card.label)}" data-freq-cat="${card.cat}">
          <span>${card.emoji ? escapeHtml(card.emoji) + ' ' : ''}${escapeHtml(card.label)}</span>
          <span class="freq-chip-count">${count}</span>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.freq-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const prev = state.sentence[state.sentence.length - 1];
        const cardId = btn.dataset.freqId;
        const label = btn.dataset.freqLabel;
        const cat = btn.dataset.freqCat;
        state.sentence.push({ text: label, cat, id: cardId });
        recordWordUsage(cardId, prev && prev.id);
        saveState();
        renderSentenceBuilder();
        renderFrequentWords();
        if (state.autoSpeak) speakText(label, null, false);
      });
    });
  }

  function renderBoard() {
    renderSentenceBuilder();
    renderFrequentWords();

    const searchInput = $('board-search-input');
    if (searchInput && searchInput.value !== (state.searchQuery || '')) {
      searchInput.value = state.searchQuery || '';
    }
    $('btn-clear-search').hidden = !(state.searchQuery || '').trim();

    const tabs = $('category-tabs');
    const allTab = `<button class="cat-tab ${state.activeCategory === 'all' ? 'active' : ''}" data-cat="all" role="tab" aria-selected="${state.activeCategory === 'all'}">
      <span class="cat-tab-dot" style="--cat-color: var(--purple);"></span>
      <span>${t('allTabLabel')}</span>
    </button>`;

    const catTabs = EchoData.CATEGORIES.map(c => `
      <button class="cat-tab ${c.theme} ${state.activeCategory === c.id ? 'active' : ''}" data-cat="${c.id}" role="tab" aria-selected="${state.activeCategory === c.id}">
        <span class="cat-tab-dot"></span>
        <span>${catName(c.id)}</span>
      </button>
    `).join('');

    tabs.innerHTML = allTab + catTabs;
    tabs.querySelectorAll('.cat-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.dataset.cat;
        saveState();
        renderBoard();
      });
    });

    const query = (state.searchQuery || '').trim().toLowerCase();
    const allCards = getAllCards();
    const catsToShow = state.activeCategory === 'all'
      ? EchoData.CATEGORIES
      : EchoData.CATEGORIES.filter(c => c.id === state.activeCategory);

    const container = $('board-groups-container');
    const groupsHtml = catsToShow.map(meta => {
      const items = allCards.filter(c => c.cat === meta.id && (!query || c.label.toLowerCase().includes(query)));
      if (query && !items.length) return '';

      const cardsHtml = items.map(c => {
        const symContent = c.emoji
          ? `<span class="comm-card-emoji" aria-hidden="true">${escapeHtml(c.emoji)}</span>`
          : c.isCustom ? EchoIcons.sym(c.id)
          : `<img class="card-illustration" src="assets/cards/${c.id}.png" alt="" loading="lazy" decoding="async" data-illustration="${c.id}">${c.id === "water" ? '<img class="water-drop" src="assets/cards/water-drop.png" alt="" loading="lazy">': ""}`;
        return `
          <div class="comm-card ${meta.theme}" data-card-id="${c.id}" data-cat="${c.cat}" data-label="${escapeAttr(c.label)}" role="button" tabindex="0">
            ${c.isCustom ? `<button type="button" class="card-delete-custom" data-del-custom="${c.id}" aria-label="${escapeAttr(t('ariaDelete'))}">${EchoIcons.ui('close')}</button>` : ''}
            <span class="comm-card-symbol">${symContent}</span>
            <span class="comm-card-label">${escapeHtml(c.label)}</span>
          </div>
        `;
      }).join('');

      const addTile = `
        <button type="button" class="comm-card comm-card-add-tile ${meta.theme}" data-add-cat="${meta.id}">
          <span class="comm-card-symbol">${EchoIcons.ui('plus')}</span>
          <span class="comm-card-label">${t('addCardTile')}</span>
        </button>
      `;

      return `
        <div class="category-group">
          <div class="category-group-header">
            <div class="category-group-title-wrap">
              <span class="category-group-badge ${meta.theme}">${EchoIcons.cat(meta.id)}</span>
              <h2 class="category-group-title">${catName(meta.id)}</h2>
            </div>
            <span class="category-group-count ${meta.theme}">${items.length}</span>
          </div>
          <div class="cards-grid">${cardsHtml}${addTile}</div>
        </div>
      `;
    }).join('');

    container.innerHTML = groupsHtml || `<div class="empty-state">${t('noCardsEmpty')}</div>`;
    container.querySelectorAll('[data-illustration]').forEach(img => {
      img.addEventListener('error', () => { img.outerHTML = EchoIcons.sym(img.dataset.illustration); }, { once: true });
    });

    container.querySelectorAll('.comm-card[data-label]').forEach(card => {
      const activate = (e) => {
        if (e.target.closest('.card-delete-custom')) return;
        const label = card.dataset.label;
        const cat = card.dataset.cat;
        const cardId = card.dataset.cardId;
        const prev = state.sentence[state.sentence.length - 1];
        state.sentence.push({ text: label, cat, id: cardId });
        recordWordUsage(cardId, prev && prev.id);
        saveState();
        renderSentenceBuilder();
        renderFrequentWords();
        card.classList.remove('just-added');
        void card.offsetWidth;
        card.classList.add('just-added');
        if (state.autoSpeak) speakText(label, null, false);
      };
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(e);
        }
      });
    });

    container.querySelectorAll('.card-delete-custom').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const removed = state.customWords.find(w => w.id === btn.dataset.delCustom);
        if (!removed) return;
        lastDeletedWord = removed;
        state.customWords = state.customWords.filter(w => w.id !== btn.dataset.delCustom);
        saveState();
        renderBoard();
        renderHomeStats();
        showToast(t('toastDeletedWord'), () => {
          if (lastDeletedWord) {
            state.customWords.push(lastDeletedWord);
            lastDeletedWord = null;
            saveState();
            renderBoard();
            renderHomeStats();
          }
        });
      });
    });

    container.querySelectorAll('.comm-card-add-tile').forEach(btn => {
      btn.addEventListener('click', () => openWordModal(btn.dataset.addCat));
    });
  }

  /* ========================================================================
     PHRASES & QUICK TALK VIEW (Filter, Search, Edit, Copy, Star, Delete)
     ======================================================================== */
  function renderHistory() {
    const sec = $('recent-history-section');
    const list = $('recent-history-list');
    if (!state.history.length) {
      sec.style.display = 'none';
      return;
    }
    sec.style.display = 'block';
    list.innerHTML = state.history.map(item => `
      <button class="history-chip" data-hist="${escapeAttr(item)}">
        ${EchoIcons.ui('history')}
        <span>${escapeHtml(item)}</span>
      </button>
    `).join('');

    list.querySelectorAll('.history-chip').forEach(btn => {
      btn.addEventListener('click', () => speakText(btn.dataset.hist));
    });
  }

  function renderPhrasesView() {
    renderHistory();

    const searchInput = $('phrases-search-input');
    if (searchInput && searchInput.value !== (state.phraseSearchQuery || '')) {
      searchInput.value = state.phraseSearchQuery || '';
    }

    const tabs = $('phrases-cat-tabs');
    const allTab = `<button class="cat-tab ${state.phraseCategory === 'all' ? 'active' : ''}" data-pcat="all" role="tab" aria-selected="${state.phraseCategory === 'all'}">
      <span class="cat-tab-dot" style="--cat-color: var(--purple);"></span>
      <span>${t('allTabLabel')}</span>
    </button>`;
    const catTabs = EchoData.CATEGORIES.map(c => `
      <button class="cat-tab ${c.theme} ${state.phraseCategory === c.id ? 'active' : ''}" data-pcat="${c.id}" role="tab" aria-selected="${state.phraseCategory === c.id}">
        <span class="cat-tab-dot"></span>
        <span>${catName(c.id)}</span>
      </button>
    `).join('');
    tabs.innerHTML = allTab + catTabs;
    tabs.querySelectorAll('.cat-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        state.phraseCategory = btn.dataset.pcat;
        saveState();
        renderPhrasesView();
      });
    });

    const query = (state.phraseSearchQuery || '').trim().toLowerCase();
    const matches = (p) => {
      const catOk = state.phraseCategory === 'all' || p.cat === state.phraseCategory;
      const text = (p.texts[state.lang] || p.texts.en || '').toLowerCase();
      return catOk && (!query || text.includes(query));
    };

    const favs = state.phrases.filter(p => p.fav && matches(p));
    const others = favouritesOnly ? [] : state.phrases.filter(p => !p.fav && matches(p));
    $('phrase-favourites-only').setAttribute('aria-pressed', String(favouritesOnly));

    $('phrases-fav-list').innerHTML = favs.length
      ? favs.map(renderPhraseCardHtml).join('')
      : `<div class="empty-state" style="grid-column:1/-1;">${t('noFavsEmpty')}</div>`;

    $('phrases-other-list').innerHTML = others.length
      ? others.map(renderPhraseCardHtml).join('')
      : `<div class="empty-state" style="grid-column:1/-1;">${t('noFavsEmpty')}</div>`;

    bindPhraseCardEvents($('phrases-fav-list'));
    bindPhraseCardEvents($('phrases-other-list'));
  }

  function renderPhraseCardHtml(p) {
    const meta = catMeta(p.cat);
    const text = p.texts[state.lang] || p.texts.en || '';
    return `
      <div class="phrase-card ${meta.theme}" data-phrase-id="${p.id}">
        <button class="phrase-main" data-speak-phrase="${p.id}">
          <span class="phrase-dot">${EchoIcons.cat(p.cat)}</span>
          <span class="phrase-text">${escapeHtml(text)}</span>
        </button>
        <div class="phrase-actions">
          <button class="mini-action-btn ${p.fav ? 'starred' : ''}" data-star-phrase="${p.id}" title="${escapeAttr(p.fav ? t('ariaFavRemove') : t('ariaFavAdd'))}" aria-label="${escapeAttr(p.fav ? t('ariaFavRemove') : t('ariaFavAdd'))}">
            ${p.fav ? EchoIcons.ui('starFilled') : EchoIcons.ui('star')}
          </button>
          <button class="mini-action-btn" data-edit-phrase="${p.id}" title="${escapeAttr(t('ariaEdit'))}" aria-label="${escapeAttr(t('ariaEdit'))}">
            ${EchoIcons.ui('edit')}
          </button>
          <button class="mini-action-btn" data-copy-phrase="${p.id}" title="${escapeAttr(t('ariaCopy'))}" aria-label="${escapeAttr(t('ariaCopy'))}">
            ${EchoIcons.ui('copy')}
          </button>
          <button class="mini-action-btn" data-load-phrase="${p.id}" title="${escapeAttr(t('loadToBoard'))}" aria-label="${escapeAttr(t('loadToBoard'))}">
            ${EchoIcons.ui('load')}
          </button>
          <button class="mini-action-btn danger" data-del-phrase="${p.id}" title="${escapeAttr(t('ariaDelete'))}" aria-label="${escapeAttr(t('ariaDelete'))}">
            ${EchoIcons.ui('trash')}
          </button>
        </div>
      </div>
    `;
  }

  function copyToClipboard(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(t('toastCopied'))).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(t('toastCopied'));
    } catch {}
  }

  function bindPhraseCardEvents(root) {
    if (!root) return;
    root.querySelectorAll('[data-speak-phrase]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.phrases.find(item => item.id === btn.dataset.speakPhrase);
        if (p) speakText(p.texts[state.lang] || p.texts.en, p.id);
      });
    });
    root.querySelectorAll('[data-star-phrase]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.phrases.find(item => item.id === btn.dataset.starPhrase);
        if (!p) return;
        p.fav = !p.fav;
        saveState();
        renderHome();
        renderPhrasesView();
      });
    });
    root.querySelectorAll('[data-edit-phrase]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.phrases.find(item => item.id === btn.dataset.editPhrase);
        if (p) openPhraseModal(p);
      });
    });
    root.querySelectorAll('[data-copy-phrase]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.phrases.find(item => item.id === btn.dataset.copyPhrase);
        if (p) copyToClipboard(p.texts[state.lang] || p.texts.en);
      });
    });
    root.querySelectorAll('[data-load-phrase]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.phrases.find(item => item.id === btn.dataset.loadPhrase);
        if (!p) return;
        const text = p.texts[state.lang] || p.texts.en;
        redoStack.length = 0;
        state.sentence = [{ text, cat: p.cat }];
        saveState();
        setView('board');
      });
    });
    root.querySelectorAll('[data-del-phrase]').forEach(btn => {
      btn.addEventListener('click', () => {
        const removed = state.phrases.find(item => item.id === btn.dataset.delPhrase);
        state.phrases = state.phrases.filter(item => item.id !== btn.dataset.delPhrase);
        saveState();
        renderHome();
        renderPhrasesView();
        if (removed) {
          showToast(t('ariaDelete'), () => {
            state.phrases.unshift(removed);
            saveState();
            renderHome();
            renderPhrasesView();
          });
        }
      });
    });
  }

  /* ========================================================================
     MODALS (Phrase Add/Edit + Custom Word with Emoji Picker)
     ======================================================================== */
  function buildCatPicker(containerId, initialCat, onPick) {
    const wrap = $(containerId);
    wrap.innerHTML = EchoData.CATEGORIES.map(c => `
      <button type="button" class="cat-pick-btn ${c.theme} ${c.id === initialCat ? 'active' : ''}" data-pick-cat="${c.id}">
        <span class="cat-tab-dot"></span>
        <span>${catName(c.id)}</span>
      </button>
    `).join('');
    wrap.querySelectorAll('.cat-pick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        onPick(btn.dataset.pickCat);
        wrap.querySelectorAll('.cat-pick-btn').forEach(b => b.classList.toggle('active', b === btn));
      });
    });
  }

  function buildEmojiPicker() {
    const wrap = $('word-emoji-picker');
    if (!wrap) return;
    wrap.innerHTML = EchoIcons.customEmojis.map(em => `
      <button type="button" class="emoji-pick-btn ${selectedWordEmoji === em ? 'active' : ''}" data-pick-emoji="${em}">${em}</button>
    `).join('');
    wrap.querySelectorAll('.emoji-pick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = btn.dataset.pickEmoji;
        selectedWordEmoji = selectedWordEmoji === picked ? '' : picked;
        wrap.querySelectorAll('.emoji-pick-btn').forEach(b => b.classList.toggle('active', b.dataset.pickEmoji === selectedWordEmoji));
      });
    });
  }

  function openPhraseModal(phraseToEdit = null) {
    editingPhraseId = phraseToEdit ? phraseToEdit.id : null;
    selectedPhraseCat = phraseToEdit ? phraseToEdit.cat : 'core';
    $('modal-phrase-title').textContent = editingPhraseId ? t('modalEditPhraseTitle') : t('modalPhraseTitle');
    $('input-new-phrase').value = phraseToEdit ? (phraseToEdit.texts[state.lang] || phraseToEdit.texts.en || '') : '';
    buildCatPicker('phrase-cat-picker', selectedPhraseCat, (c) => { selectedPhraseCat = c; });
    $('modal-add-phrase').classList.add('open');
    $('input-new-phrase').focus();
  }

  function openWordModal(catId = 'core') {
    selectedWordCat = catId;
    selectedWordEmoji = '';
    $('input-new-word').value = '';
    buildCatPicker('word-cat-picker', selectedWordCat, (c) => { selectedWordCat = c; });
    buildEmojiPicker();
    $('modal-add-word').classList.add('open');
    $('input-new-word').focus();
  }

  /* ========================================================================
     BACKUP EXPORT / IMPORT / SAFE RESET
     ======================================================================== */
  function exportBackup() {
    const payload = {
      app: 'EchoMind',
      version: '2.0',
      exportedAt: new Date().toISOString(),
      state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `echomind-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(t('toastExported'));
  }

  function importBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed && parsed.state ? parsed.state : parsed;
        if (!incoming || typeof incoming !== 'object') throw new Error('Invalid');
        const base = cloneDefault();
        state = {
          ...base,
          ...incoming,
          sentence: Array.isArray(incoming.sentence) ? incoming.sentence : [],
          customWords: Array.isArray(incoming.customWords) ? incoming.customWords : state.customWords,
          phrases: Array.isArray(incoming.phrases) && incoming.phrases.length ? incoming.phrases : state.phrases,
          history: Array.isArray(incoming.history) ? incoming.history : [],
          wordFreq: incoming.wordFreq && typeof incoming.wordFreq === 'object' ? incoming.wordFreq : {},
          bigrams: incoming.bigrams && typeof incoming.bigrams === 'object' ? incoming.bigrams : {},
          phraseUsage: validateUsage(incoming.phraseUsage),
          totalSpoken: typeof incoming.totalSpoken === 'number' ? incoming.totalSpoken : 0
        };
        saveState();
        renderAll();
        showToast(t('toastImported'));
      } catch {
        showToast(t('toastImportError'));
      }
    };
    reader.readAsText(file);
  }

  function disarmReset() {
    resetArmed = false;
    clearTimeout(resetTimer);
    const btn = $('btn-reset-data');
    if (btn) {
      btn.classList.remove('confirm-armed');
      btn.innerHTML = `${EchoIcons.ui('reset')}<span>${t('resetAppBtn')}</span>`;
    }
  }

  function handleResetClick() {
    if (!resetArmed) {
      resetArmed = true;
      const btn = $('btn-reset-data');
      btn.classList.add('confirm-armed');
      btn.innerHTML = `${EchoIcons.ui('reset')}<span>${t('resetConfirmBtn')}</span>`;
      resetTimer = setTimeout(disarmReset, 4000);
      return;
    }
    disarmReset();
    localStorage.removeItem(STORAGE_KEY);
    state = cloneDefault();
    saveState();
    closeAllPopovers();
    renderAll();
    showToast(t('toastReset'));
  }

  /* ========================================================================
     ESCAPE HELPERS & SPOTLIGHT
     ======================================================================== */
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }
  function escapeAttr(str) {
    return escapeHtml(str);
  }

  function initAmbientSpotlight() {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reducedMotion) return;

    const rootStyle = document.documentElement.style;
    const glowSelector = '.quick-card, .comm-card, .phrase-card, .lang-strip';
    let rafId = null;
    let pointerX = 0;
    let pointerY = 0;
    let hoveredCard = null;

    const flush = () => {
      rafId = null;
      rootStyle.setProperty('--spot-x', `${pointerX}px`);
      rootStyle.setProperty('--spot-y', `${pointerY}px`);
      rootStyle.setProperty('--spot-opacity', '1');
      if (hoveredCard) {
        const rect = hoveredCard.getBoundingClientRect();
        hoveredCard.style.setProperty('--mx', `${pointerX - rect.left}px`);
        hoveredCard.style.setProperty('--my', `${pointerY - rect.top}px`);
      }
    };

    document.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      hoveredCard = e.target && e.target.closest ? e.target.closest(glowSelector) : null;
      if (rafId === null) rafId = window.requestAnimationFrame(flush);
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      rootStyle.setProperty('--spot-opacity', '0');
    });
  }

  /* ========================================================================
     EVENT WIRING
     ======================================================================== */
  function initCompactBoard() {
    const sticky = $('board-sticky');
    const toggle = $('board-expand');
    let expanded = false;
    let compact = false;
    let pending = false;
    const update = () => {
      pending = false;
      const y = window.scrollY || 0;
      const next = state.view === 'board' && y > (compact ? 110 : 240);
      if (next !== compact) {
        compact = next;
        expanded = false;
        sticky.classList.toggle('is-compact', compact);
        sticky.classList.remove('is-expanded');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = ({ en:'Expand controls', es:'Ampliar controles', fr:'Afficher les commandes', hi:'नियंत्रण खोलें' })[state.lang] || 'Expand controls';
      }
    };
    window.addEventListener('scroll', () => {
      if (!pending) { pending = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    toggle.addEventListener('click', () => {
      expanded = !expanded;
      sticky.classList.toggle('is-expanded', expanded);
      toggle.setAttribute('aria-expanded', String(expanded));
      const labels = { en: ['Expand controls','Collapse controls'], es: ['Ampliar controles','Contraer controles'], fr: ['Afficher les commandes','Réduire les commandes'], hi: ['नियंत्रण खोलें','नियंत्रण बंद करें'] }[state.lang] || ['Expand controls','Collapse controls'];
      toggle.textContent = labels[expanded ? 1 : 0];
    });
    update();
  }

  function bindEvents() {
    initCompactBoard();
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', () => setView(btn.dataset.view));
    });
    $('brand-logo-link').addEventListener('click', (e) => { e.preventDefault(); setView('home'); });
    $('cta-start-btn').addEventListener('click', () => setView('board'));
    $('cta-phrases-btn').addEventListener('click', () => setView('phrases'));
    $('home-view-all-phrases').addEventListener('click', () => setView('phrases'));

    $('lang-menu-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !$('lang-popover').classList.contains('open');
      setPopoverOpen('settings-popover', 'settings-menu-btn', false);
      setPopoverOpen('lang-popover', 'lang-menu-btn', willOpen);
    });
    $('settings-menu-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !$('settings-popover').classList.contains('open');
      setPopoverOpen('lang-popover', 'lang-menu-btn', false);
      setPopoverOpen('settings-popover', 'settings-menu-btn', willOpen);
      if (willOpen) populateVoiceSelect();
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.lang-dropdown-wrap')) {
        closeAllPopovers();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('input, textarea, select, [contenteditable]')) {
        const search = state.view === 'board' ? $('board-search-input') : state.view === 'phrases' ? $('phrases-search-input') : null;
        if (search) { e.preventDefault(); search.focus(); }
      }
      if (e.key === 'Escape') {
        closeAllPopovers();
        closeAllModals();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && state.view === 'board' && state.sentence.length) {
        e.preventDefault();
        speakText(state.sentence.map(s => s.text).join(' ').trim(), null);
      }
    });
    ['modal-add-phrase', 'modal-add-word'].forEach(id => {
      $(id).addEventListener('click', (e) => {
        if (e.target === $(id)) closeAllModals();
      });
    });

    $('size-normal-btn').addEventListener('click', () => { state.textSize = 'normal'; saveState(); applyAccessibility(); });
    $('size-large-btn').addEventListener('click', () => { state.textSize = 'large'; saveState(); applyAccessibility(); });
    $('density-compact-btn').addEventListener('click', () => { state.boardDensity = 'compact'; saveState(); applyAccessibility(); });
    $('density-standard-btn').addEventListener('click', () => { state.boardDensity = 'standard'; saveState(); applyAccessibility(); });
    $('density-spacious-btn').addEventListener('click', () => { state.boardDensity = 'spacious'; saveState(); applyAccessibility(); });
    $('rate-slow-btn').addEventListener('click', () => { state.rate = 0.75; saveState(); applyAccessibility(); });
    $('rate-normal-btn').addEventListener('click', () => { state.rate = 0.96; saveState(); applyAccessibility(); });
    $('rate-fast-btn').addEventListener('click', () => { state.rate = 1.18; saveState(); applyAccessibility(); });
    $('pitch-low-btn').addEventListener('click', () => { state.pitch = 0.85; saveState(); applyAccessibility(); });
    $('pitch-normal-btn').addEventListener('click', () => { state.pitch = 1; saveState(); applyAccessibility(); });
    $('pitch-high-btn').addEventListener('click', () => { state.pitch = 1.18; saveState(); applyAccessibility(); });

    $('voice-select').addEventListener('change', (e) => {
      state.voiceURI = e.target.value;
      saveState();
    });
    $('btn-test-voice').addEventListener('click', () => {
      speakText(t('testVoiceSample'), null, false);
    });

    $('toggle-contrast').addEventListener('click', () => {
      state.contrast = state.contrast === 'high' ? 'normal' : 'high';
      saveState();
      applyAccessibility();
    });
    $('toggle-autospeak').addEventListener('click', () => {
      state.autoSpeak = !state.autoSpeak;
      saveState();
      applyAccessibility();
    });
    $('toggle-suggestions').addEventListener('click', () => {
      state.showSuggestions = !state.showSuggestions;
      saveState();
      applyAccessibility();
      renderSuggestions();
    });

    $('btn-export-data').addEventListener('click', exportBackup);
    $('btn-import-data').addEventListener('click', () => $('import-backup-input').click());
    $('import-backup-input').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      importBackup(file);
      e.target.value = '';
    });
    $('btn-clear-history').addEventListener('click', () => {
      state.history = [];
      saveState();
      renderHistory();
      showToast(t('toastHistoryCleared'));
    });
    $('btn-reset-data').addEventListener('click', handleResetClick);

    $('btn-speak-sentence').addEventListener('click', () => {
      const sentenceText = state.sentence.map(s => s.text).join(' ').trim();
      speakText(sentenceText, null);
    });
    $('instant-text').addEventListener('input', renderInstantSuggestions);
    $('instant-text').addEventListener('focus', renderInstantSuggestions);
    $('instant-speak-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('instant-text');
      if (input.value.trim()) speakText(input.value, 'instant');
    });
    $('btn-redo-sentence').addEventListener('click', () => {
      if (!redoStack.length) return;
      const entry = redoStack.pop();
      state.sentence.splice(entry.index, 0, entry.item);
      saveState();
      renderSentenceBuilder();
    });
    $('btn-undo-word').addEventListener('click', () => {
      if (state.sentence.length) {
        const index = state.sentence.length - 1;
        redoStack.push({ index, item: state.sentence.pop() });
      }
      saveState();
      renderSentenceBuilder();
    });
    $('btn-copy-sentence').addEventListener('click', () => {
      copyToClipboard(state.sentence.map(s => s.text).join(' ').trim());
    });
    $('btn-clear-sentence').addEventListener('click', () => {
      redoStack.length = 0;
      state.sentence = [];
      saveState();
      renderSentenceBuilder();
      showToast(t('toastCleared'));
    });
    $('btn-save-sentence').addEventListener('click', () => {
      const text = state.sentence.map(s => s.text).join(' ').trim();
      if (!text) return;
      const newP = { id: 'p_' + Date.now(), cat: state.sentence[0].cat || 'core', fav: true, texts: { [state.lang]: text, en: text } };
      state.phrases.unshift(newP);
      saveState();
      renderHome();
      showToast(t('toastAddedPhrase'));
    });

    $('custom-text-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('custom-text-input').value.trim();
      if (!val) return;
      redoStack.length = 0;
      state.sentence.push({ text: val, cat: 'core' });
      $('custom-text-input').value = '';
      saveState();
      renderSentenceBuilder();
      if (state.autoSpeak) speakText(val, null, false);
    });

    $('board-search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      saveState();
      renderBoard();
    });
    $('btn-clear-search').addEventListener('click', () => {
      state.searchQuery = '';
      $('board-search-input').value = '';
      saveState();
      renderBoard();
      $('board-search-input').focus();
    });
    $('phrases-search-input').addEventListener('input', (e) => {
      state.phraseSearchQuery = e.target.value;
      saveState();
      renderPhrasesView();
    });

    $('phrase-favourites-only').addEventListener('click', () => {
      favouritesOnly = !favouritesOnly;
      renderPhrasesView();
    });
    $('btn-open-add-phrase').addEventListener('click', () => openPhraseModal(null));
    $('modal-phrase-close').addEventListener('click', closeAllModals);
    $('btn-cancel-phrase').addEventListener('click', closeAllModals);
    $('form-add-phrase').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('input-new-phrase').value.trim();
      if (!val) return;
      if (editingPhraseId) {
        const target = state.phrases.find(p => p.id === editingPhraseId);
        if (target) {
          target.cat = selectedPhraseCat;
          target.texts[state.lang] = val;
          if (!target.texts.en) target.texts.en = val;
        }
        saveState();
        closeAllModals();
        renderHome();
        renderPhrasesView();
        showToast(t('toastUpdatedPhrase'));
      } else {
        state.phrases.unshift({ id: 'p_' + Date.now(), cat: selectedPhraseCat, fav: true, texts: { [state.lang]: val, en: val } });
        saveState();
        closeAllModals();
        renderHome();
        renderPhrasesView();
        showToast(t('toastAddedPhrase'));
      }
    });

    $('modal-word-close').addEventListener('click', closeAllModals);
    $('btn-cancel-word').addEventListener('click', closeAllModals);
    $('form-add-word').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('input-new-word').value.trim();
      if (!val) return;
      const entry = { id: 'cw_' + Date.now(), cat: selectedWordCat, label: val };
      if (selectedWordEmoji) entry.emoji = selectedWordEmoji;
      state.customWords.push(entry);
      saveState();
      closeAllModals();
      renderBoard();
      renderHomeStats();
      showToast(t('toastAddedWord'));
    });
  }

  function renderAll() {
    document.documentElement.lang = state.lang;
    applyAccessibility();
    renderStaticIcons();
    renderLocalizedText();
    renderLanguageMenus();
    renderInstantSuggestions();
    renderHome();
    if (state.view === 'board') renderBoard();
    if (state.view === 'phrases') renderPhrasesView();
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${state.view}`));
    document.querySelectorAll('.nav-pill').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
    document.querySelectorAll('.mobile-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
  }

  if ('speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', populateVoiceSelect);
  }

  const initialHash = window.location.hash.replace('#', '');
  if (['home', 'board', 'phrases'].includes(initialHash)) {
    state.view = initialHash;
  }

  window.EchoMindBridge = {
    language: () => state.lang,
    words: () => getAllCards().map(c => c.label).concat(state.phrases.map(p => p.texts[state.lang] || p.texts.en)),
    sentence: () => state.sentence.map(s => s.text).join(' ').trim(),
    correctSentence: (start, end, replacement) => {
      let offset = 0;
      for (const item of state.sentence) {
        const length = item.text.length;
        if (start >= offset && end <= offset + length) {
          item.text = item.text.slice(0, start-offset) + replacement + item.text.slice(end-offset);
          delete item.id;
          redoStack.length = 0; saveState(); renderSentenceBuilder(); return true;
        }
        offset += length + 1;
      }
      return false;
    },
    voice: () => state.voiceURI,
    selectVoice: uri => { state.voiceURI = uri; saveState(); applyAccessibility(); },
    previewExpression: (text, emotion) => speakText(text, 'expression-preview', false, emotion),
    speech: (text, context) => speakText(text, context)
  };
  bindEvents();
  initAmbientSpotlight();
  renderAll();
})();
