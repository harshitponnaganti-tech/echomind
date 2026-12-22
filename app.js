/* ==========================================================================
   EchoMind v1.5 — Application Logic, Speech Engine & State Persistence
   ========================================================================== */
(() => {
  const STORAGE_KEY = 'echomind_v1_state';
  const defaultState = {
    view: 'home',
    lang: 'en',
    textSize: 'normal',
    contrast: 'normal',
    rate: 0.96,
    autoSpeak: true,
    activeCategory: 'all',
    searchQuery: '',
    sentence: [],
    customWords: [],
    phrases: EchoData.DEFAULT_PHRASES.map(p => ({ ...p, texts: { ...p.texts } })),
    history: []
  };

  let state = loadState();
  let speakingUtterance = null;
  let isSpeaking = false;
  let activePhraseId = null;
  let selectedPhraseCat = 'core';
  let selectedWordCat = 'core';
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  function cloneDefault() {
    return JSON.parse(JSON.stringify(defaultState));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      return {
        ...cloneDefault(),
        ...parsed,
        sentence: Array.isArray(parsed.sentence) ? parsed.sentence : [],
        customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
        phrases: Array.isArray(parsed.phrases) && parsed.phrases.length ? parsed.phrases : cloneDefault().phrases,
        history: Array.isArray(parsed.history) ? parsed.history : []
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

  function showToast(msg) {
    const toast = $('toast');
    $('toast-msg').textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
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

  function speakText(text, phraseId = null) {
    const clean = (text || '').trim();
    if (!clean) return;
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

    const voices = window.speechSynthesis.getVoices();
    const targetLocale = langObj.speechLang.toLowerCase();
    const targetPrefix = state.lang.toLowerCase();
    const match = voices.find(v => v.lang.toLowerCase() === targetLocale)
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

    speakingUtterance = utter;
    recordHistory(clean);
    window.speechSynthesis.speak(utter);
  }

  function recordHistory(text) {
    state.history = [text, ...state.history.filter(item => item !== text)].slice(0, 8);
    saveState();
    if (state.view === 'phrases') renderHistory();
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

  function setPopoverOpen(popoverId, btnId, open) {
    const pop = $(popoverId);
    const btn = $(btnId);
    if (pop) pop.classList.toggle('open', open);
    if (btn) btn.setAttribute('aria-expanded', String(open));
  }

  function closeAllPopovers() {
    setPopoverOpen('lang-popover', 'lang-menu-btn', false);
    setPopoverOpen('settings-popover', 'settings-menu-btn', false);
  }

  function closeAllModals() {
    $('modal-add-phrase').classList.remove('open');
    $('modal-add-word').classList.remove('open');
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
    if (target === 'board') renderBoard();
    if (target === 'phrases') renderPhrasesView();
  }

  function setLanguage(langCode) {
    state.lang = langCode;
    document.documentElement.lang = langCode;
    saveState();
    renderAll();
  }

  function applyAccessibility() {
    document.documentElement.dataset.textSize = state.textSize;
    document.documentElement.dataset.contrast = state.contrast;
    $('size-normal-btn').classList.toggle('active', state.textSize === 'normal');
    $('size-large-btn').classList.toggle('active', state.textSize === 'large');
    $('rate-slow-btn').classList.toggle('active', state.rate === 0.75);
    $('rate-normal-btn').classList.toggle('active', state.rate === 0.96);
    $('rate-fast-btn').classList.toggle('active', state.rate === 1.18);
    $('toggle-contrast').setAttribute('aria-checked', String(state.contrast === 'high'));
    $('toggle-autospeak').setAttribute('aria-checked', String(Boolean(state.autoSpeak)));
  }

  function renderStaticIcons() {
    $('brand-mark-slot').innerHTML = EchoIcons.ui('brand');
    $('lang-btn-icon').innerHTML = EchoIcons.ui('globe');
    $('settings-btn-icon').innerHTML = EchoIcons.ui('settings');
    $('speak-btn-icon-slot').innerHTML = EchoIcons.ui('speak');
    $('search-icon-slot').innerHTML = EchoIcons.ui('search');
    $('home-lang-icon').innerHTML = EchoIcons.ui('globe');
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
    $('btn-save-sentence').innerHTML = `${EchoIcons.ui('star')}<span>${t('saveFavBtn')}</span>`;
    $('btn-clear-sentence').innerHTML = `${EchoIcons.ui('trash')}<span>${t('clearBtn')}</span>`;
    $('btn-open-add-phrase').innerHTML = `${EchoIcons.ui('plus')}<span>${t('openAddPhraseBtn')}</span>`;
  }

  function renderLocalizedText() {
    const langObj = EchoData.LANGUAGES.find(l => l.code === state.lang) || EchoData.LANGUAGES[0];
    $('lang-btn-code').textContent = langObj.badge;
    $('lang-popover-title').textContent = t('langPopoverTitle');
    $('settings-popover-title').textContent = t('settingsPopoverTitle');
    $('lbl-text-size').textContent = t('lblTextSize');
    $('size-normal-btn').textContent = t('sizeNormal');
    $('size-large-btn').textContent = t('sizeLarge');
    $('lbl-speech-rate').textContent = t('lblSpeechRate');
    $('rate-slow-btn').textContent = t('rateSlow');
    $('rate-normal-btn').textContent = t('rateNormal');
    $('rate-fast-btn').textContent = t('rateFast');
    $('lbl-contrast').textContent = t('lblContrast');
    $('desc-contrast').textContent = t('descContrast');
    $('lbl-autospeak').textContent = t('lblAutospeak');
    $('desc-autospeak').textContent = t('descAutospeak');

    $('home-eyebrow').textContent = t('homeEyebrow');
    $('home-title').textContent = t('homeTitle');
    $('home-subtitle').textContent = t('homeSubtitle');
    $('home-quick-title').textContent = t('homeQuickTitle');
    $('home-quick-sub').textContent = t('homeQuickSub');
    $('home-fav-title').textContent = t('homeFavTitle');
    $('home-fav-sub').textContent = t('homeFavSub');
    $('home-lang-title').textContent = t('homeLangTitle');
    $('home-lang-sub').textContent = t('homeLangSub');

    $('custom-text-input').placeholder = t('customInputPlaceholder');
    $('board-search-input').placeholder = t('searchPlaceholder');
    $('phrases-heading').textContent = t('phrasesHeading');
    $('phrases-subheading').textContent = t('phrasesSubheading');
    $('recent-heading').textContent = t('recentHeading');
    $('phrases-fav-section-title').textContent = t('phrasesFavTitle');
    $('phrases-all-section-title').textContent = t('phrasesOtherTitle');
    $('footer-text').textContent = t('footerText');

    $('modal-phrase-title').textContent = t('modalPhraseTitle');
    $('lbl-new-phrase').textContent = t('lblNewPhrase');
    $('input-new-phrase').placeholder = t('newPhrasePlaceholder');
    $('lbl-new-phrase-cat').textContent = t('lblNewPhraseCat');
    $('btn-cancel-phrase').textContent = t('cancelBtn');
    $('btn-submit-phrase').textContent = t('saveBtn');

    $('modal-word-title').textContent = t('modalWordTitle');
    $('lbl-new-word').textContent = t('lblNewWord');
    $('input-new-word').placeholder = t('newWordPlaceholder');
    $('lbl-new-word-cat').textContent = t('lblNewWordCat');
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

  function renderHome() {
    const quickCats = ['core', 'feelings', 'food', 'needs'];
    $('home-quick-grid').innerHTML = quickCats.map(catId => {
      const meta = catMeta(catId);
      return `
        <button class="quick-card ${meta.theme}" data-cat="${catId}">
          <span class="quick-card-icon">${EchoIcons.cat(catId)}</span>
          <span class="quick-card-title">${catName(catId)}</span>
          <span class="quick-card-desc">${t(meta.descKey)}</span>
          <span class="quick-card-arrow">${EchoIcons.ui('arrowRight')}</span>
        </button>
      `;
    }).join('');

    $('home-quick-grid').querySelectorAll('.quick-card').forEach(card => {
      card.addEventListener('click', () => {
        state.activeCategory = card.dataset.cat;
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

  function renderSentenceBuilder() {
    const tray = $('sentence-chips-tray');
    if (!state.sentence.length) {
      tray.innerHTML = `<span class="chips-placeholder">${t('sentencePlaceholder')}</span>`;
    } else {
      tray.innerHTML = state.sentence.map((item, idx) => {
        const meta = catMeta(item.cat);
        return `
          <span class="word-chip ${meta.theme}">
            <span class="word-chip-dot"></span>
            <span class="word-chip-text">${escapeHtml(item.text)}</span>
            <button class="word-chip-remove" data-remove-idx="${idx}" aria-label="Remove ${escapeHtml(item.text)}">
              ${EchoIcons.ui('close')}
            </button>
          </span>
        `;
      }).join('');

      tray.querySelectorAll('.word-chip-remove').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.removeIdx);
          state.sentence.splice(i, 1);
          saveState();
          renderSentenceBuilder();
        });
      });
    }

    const hasWords = state.sentence.length > 0;
    $('btn-speak-sentence').disabled = !hasWords;
    $('btn-undo-word').disabled = !hasWords;
    $('btn-save-sentence').disabled = !hasWords;
    $('btn-clear-sentence').disabled = !hasWords;
  }

  function renderBoard() {
    renderSentenceBuilder();

    const searchInput = $('board-search-input');
    if (searchInput && searchInput.value !== (state.searchQuery || '')) {
      searchInput.value = state.searchQuery || '';
    }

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
    const allCards = [
      ...EchoData.CARDS.map(c => ({ ...c, label: c.labels[state.lang] || c.labels.en, isCustom: false })),
      ...state.customWords.map(c => ({ ...c, isCustom: true }))
    ];

    const catsToShow = state.activeCategory === 'all'
      ? EchoData.CATEGORIES
      : EchoData.CATEGORIES.filter(c => c.id === state.activeCategory);

    const container = $('board-groups-container');
    container.innerHTML = catsToShow.map(meta => {
      const items = allCards.filter(c => c.cat === meta.id && (!query || c.label.toLowerCase().includes(query)));
      if (query && !items.length) return '';

      const cardsHtml = items.map(c => `
        <div class="comm-card ${meta.theme}" data-card-id="${c.id}" data-cat="${c.cat}" data-label="${escapeAttr(c.label)}" role="button" tabindex="0">
          ${c.isCustom ? `<button class="card-delete-custom" data-del-custom="${c.id}" aria-label="Delete">${EchoIcons.ui('close')}</button>` : ''}
          <span class="comm-card-symbol">${EchoIcons.sym(c.id)}</span>
          <span class="comm-card-label">${escapeHtml(c.label)}</span>
        </div>
      `).join('');

      const addTile = `
        <button class="comm-card comm-card-add-tile ${meta.theme}" data-add-cat="${meta.id}">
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

    container.querySelectorAll('.comm-card[data-label]').forEach(card => {
      const activate = (e) => {
        if (e.target.closest('.card-delete-custom')) return;
        const label = card.dataset.label;
        const cat = card.dataset.cat;
        state.sentence.push({ text: label, cat });
        saveState();
        renderSentenceBuilder();
        card.classList.remove('just-added');
        void card.offsetWidth;
        card.classList.add('just-added');
        if (state.autoSpeak) speakText(label);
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
        state.customWords = state.customWords.filter(w => w.id !== btn.dataset.delCustom);
        saveState();
        renderBoard();
      });
    });

    container.querySelectorAll('.comm-card-add-tile').forEach(btn => {
      btn.addEventListener('click', () => openWordModal(btn.dataset.addCat));
    });
  }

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
    const favs = state.phrases.filter(p => p.fav);
    const others = state.phrases.filter(p => !p.fav);

    $('phrases-fav-list').innerHTML = favs.length
      ? favs.map(renderPhraseCardHtml).join('')
      : `<div class="empty-state" style="grid-column:1/-1;">${t('noFavsEmpty')}</div>`;

    $('phrases-other-list').innerHTML = others.map(renderPhraseCardHtml).join('');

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
          <button class="mini-action-btn ${p.fav ? 'starred' : ''}" data-star-phrase="${p.id}" aria-label="Favourite">
            ${p.fav ? EchoIcons.ui('starFilled') : EchoIcons.ui('star')}
          </button>
          <button class="mini-action-btn" data-load-phrase="${p.id}" title="${t('loadToBoard')}" aria-label="${t('loadToBoard')}">
            ${EchoIcons.ui('load')}
          </button>
          <button class="mini-action-btn danger" data-del-phrase="${p.id}" aria-label="Delete">
            ${EchoIcons.ui('trash')}
          </button>
        </div>
      </div>
    `;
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
    root.querySelectorAll('[data-load-phrase]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.phrases.find(item => item.id === btn.dataset.loadPhrase);
        if (!p) return;
        const text = p.texts[state.lang] || p.texts.en;
        state.sentence = [{ text, cat: p.cat }];
        saveState();
        setView('board');
      });
    });
    root.querySelectorAll('[data-del-phrase]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.phrases = state.phrases.filter(item => item.id !== btn.dataset.delPhrase);
        saveState();
        renderHome();
        renderPhrasesView();
      });
    });
  }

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

  function openPhraseModal() {
    selectedPhraseCat = 'core';
    $('input-new-phrase').value = '';
    buildCatPicker('phrase-cat-picker', selectedPhraseCat, (c) => { selectedPhraseCat = c; });
    $('modal-add-phrase').classList.add('open');
    $('input-new-phrase').focus();
  }

  function openWordModal(catId = 'core') {
    selectedWordCat = catId;
    $('input-new-word').value = '';
    buildCatPicker('word-cat-picker', selectedWordCat, (c) => { selectedWordCat = c; });
    $('modal-add-word').classList.add('open');
    $('input-new-word').focus();
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }
  function escapeAttr(str) {
    return escapeHtml(str);
  }

  function bindEvents() {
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
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.lang-dropdown-wrap')) {
        closeAllPopovers();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllPopovers();
        closeAllModals();
      }
    });
    ['modal-add-phrase', 'modal-add-word'].forEach(id => {
      $(id).addEventListener('click', (e) => {
        if (e.target === $(id)) $(id).classList.remove('open');
      });
    });

    $('size-normal-btn').addEventListener('click', () => { state.textSize = 'normal'; saveState(); applyAccessibility(); });
    $('size-large-btn').addEventListener('click', () => { state.textSize = 'large'; saveState(); applyAccessibility(); });
    $('rate-slow-btn').addEventListener('click', () => { state.rate = 0.75; saveState(); applyAccessibility(); });
    $('rate-normal-btn').addEventListener('click', () => { state.rate = 0.96; saveState(); applyAccessibility(); });
    $('rate-fast-btn').addEventListener('click', () => { state.rate = 1.18; saveState(); applyAccessibility(); });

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

    $('btn-speak-sentence').addEventListener('click', () => {
      const sentenceText = state.sentence.map(s => s.text).join(' ').trim();
      speakText(sentenceText, null);
    });
    $('btn-undo-word').addEventListener('click', () => {
      state.sentence.pop();
      saveState();
      renderSentenceBuilder();
    });
    $('btn-clear-sentence').addEventListener('click', () => {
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
      state.sentence.push({ text: val, cat: 'core' });
      $('custom-text-input').value = '';
      saveState();
      renderSentenceBuilder();
      if (state.autoSpeak) speakText(val);
    });

    $('board-search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      saveState();
      renderBoard();
    });

    $('btn-open-add-phrase').addEventListener('click', openPhraseModal);
    $('modal-phrase-close').addEventListener('click', () => $('modal-add-phrase').classList.remove('open'));
    $('btn-cancel-phrase').addEventListener('click', () => $('modal-add-phrase').classList.remove('open'));
    $('form-add-phrase').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('input-new-phrase').value.trim();
      if (!val) return;
      state.phrases.unshift({ id: 'p_' + Date.now(), cat: selectedPhraseCat, fav: true, texts: { [state.lang]: val, en: val } });
      saveState();
      $('modal-add-phrase').classList.remove('open');
      renderHome();
      renderPhrasesView();
      showToast(t('toastAddedPhrase'));
    });

    $('modal-word-close').addEventListener('click', () => $('modal-add-word').classList.remove('open'));
    $('btn-cancel-word').addEventListener('click', () => $('modal-add-word').classList.remove('open'));
    $('form-add-word').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('input-new-word').value.trim();
      if (!val) return;
      state.customWords.push({ id: 'cw_' + Date.now(), cat: selectedWordCat, label: val });
      saveState();
      $('modal-add-word').classList.remove('open');
      renderBoard();
      showToast(t('toastAddedWord'));
    });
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

  function renderAll() {
    document.documentElement.lang = state.lang;
    applyAccessibility();
    renderStaticIcons();
    renderLocalizedText();
    renderLanguageMenus();
    renderHome();
    if (state.view === 'board') renderBoard();
    if (state.view === 'phrases') renderPhrasesView();
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${state.view}`));
    document.querySelectorAll('.nav-pill').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
    document.querySelectorAll('.mobile-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
  }

  if ('speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      window.speechSynthesis.getVoices();
    });
  }

  const initialHash = window.location.hash.replace('#', '');
  if (['home', 'board', 'phrases'].includes(initialHash)) {
    state.view = initialHash;
  }

  bindEvents();
  initAmbientSpotlight();
  renderAll();
})();
