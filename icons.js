/* ==========================================================================
   EchoMind — Vector Icon & Symbol Library (Stage 1A–1D Complete)
   60 crisp, accessible line/duotone SVG symbols & UI icons
   ========================================================================== */
const EchoIcons = (() => {
  const UI = {
    brand: `<svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 10v4M9 7v10M13 4v16M17 8v8M21 11v2"/>
    </svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/>
    </svg>`,
    board: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/>
      <rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/>
    </svg>`,
    phrases: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      <path d="M8 9h8M8 13h5"/>
    </svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/>
      <path d="M12 3a14.5 14.5 0 0 1 0 18M12 3a14.5 14.5 0 0 0 0 18"/>
    </svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>`,
    speak: `<svg class="speak-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.5a9.5 9.5 0 0 1 0 13"/>
    </svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6"/>
    </svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 5v14M5 12h14"/>
    </svg>`,
    undo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>
    </svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>
    </svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 6L6 18M6 6l12 12"/>
    </svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>`,
    starFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>
    </svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 6L9 17l-5-5"/>
    </svg>`,
    load: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 5v14M5 12h14"/>
    </svg>`,
    history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>
    </svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>
    </svg>`,
    sparkle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3l1.9 5.3L19 10.2l-5.1 1.9L12 17.5l-1.9-5.4L5 10.2l5.1-1.9L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>
    </svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
    </svg>`,
    upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
    </svg>`,
    play: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="6 4 20 12 6 20 6 4"/>
    </svg>`,
    reset: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
    </svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </svg>`
  };

  const CAT = {
    core: `<svg viewBox="0 0 24 24" fill="none" stroke="#6445F5" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 12h16M14 6l6 6-6 6"/><circle cx="6" cy="12" r="2.2" fill="#D8CDFE"/>
    </svg>`,
    feelings: `<svg viewBox="0 0 24 24" fill="none" stroke="#7E56E0" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="9" fill="#F4EEFF"/><path d="M8.5 14.5c1 1.6 2.2 2.3 3.5 2.3s2.5-.7 3.5-2.3"/><circle cx="9" cy="10" r="1.2" fill="#7E56E0"/><circle cx="15" cy="10" r="1.2" fill="#7E56E0"/>
    </svg>`,
    food: `<svg viewBox="0 0 24 24" fill="none" stroke="#E06D16" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" fill="#FFF2E6"/><path d="M6 2v3M10 2v3M14 2v3"/>
    </svg>`,
    people: `<svg viewBox="0 0 24 24" fill="none" stroke="#0B7857" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="9" cy="8" r="3.5" fill="#BFEEDC"/><path d="M3 20c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5"/><circle cx="17" cy="9.5" r="2.5"/><path d="M17.5 15c2.2.4 3.5 2 3.5 4.5"/>
    </svg>`,
    actions: `<svg viewBox="0 0 24 24" fill="none" stroke="#1554C4" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2" fill="#C9DFFF"/>
    </svg>`,
    needs: `<svg viewBox="0 0 24 24" fill="none" stroke="#D9453B" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 21s-7.5-4.7-9.5-9.8C1.2 7.8 3.6 4.5 7 4.5c2 0 3.8 1 5 2.5 1.2-1.5 3-2.5 5-2.5 3.4 0 5.8 3.3 4.5 6.7C19.5 16.3 12 21 12 21z" fill="#FFD3CE"/>
    </svg>`
  };

  const SYM = {
    /* CORE (12) */
    yes: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#E5F9F2" stroke="#16B383" stroke-width="3"/><path d="M21 33l7.5 7.5L44 25" stroke="#0B7857" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    no: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#FFEFED" stroke="#F06256" stroke-width="3"/><path d="M23 23l18 18M41 23L23 41" stroke="#BE3026" stroke-width="4.5" stroke-linecap="round"/></svg>`,
    more: `<svg viewBox="0 0 64 64" fill="none"><rect x="12" y="12" width="40" height="40" rx="14" fill="#F0ECFF" stroke="#6445F5" stroke-width="3"/><path d="M32 21v22M21 32h22" stroke="#4326C4" stroke-width="4.5" stroke-linecap="round"/></svg>`,
    stop: `<svg viewBox="0 0 64 64" fill="none"><polygon points="22,12 42,12 52,22 52,42 42,52 22,52 12,42 12,22" fill="#FFEFED" stroke="#F06256" stroke-width="3"/><path d="M22 32h20" stroke="#BE3026" stroke-width="4.5" stroke-linecap="round"/></svg>`,
    i: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="20" r="8" fill="#6445F5"/><path d="M20 48c0-7 5.5-12 12-12s12 5 12 12" fill="#D8CDFE" stroke="#4326C4" stroke-width="3" stroke-linecap="round"/></svg>`,
    you: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#EBF3FF" stroke="#2979FF" stroke-width="3"/><path d="M20 32h22M33 21l11 11-11 11" stroke="#1554C4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    please: `<svg viewBox="0 0 64 64" fill="none"><path d="M20 44c0-9 5-16 12-22 7 6 12 13 12 22a12 12 0 0 1-24 0z" fill="#F4EEFF" stroke="#8A66EA" stroke-width="3"/><path d="M32 14v8" stroke="#5B38B8" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    thanks: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 51s-18-11-21-22.5C9.5 21 15 14 22.5 14c4.2 0 7.4 2.1 9.5 5 2.1-2.9 5.3-5 9.5-5C49 14 54.5 21 53 28.5 50 40 32 51 32 51z" fill="#FFD3CE" stroke="#F06256" stroke-width="3" stroke-linejoin="round"/></svg>`,
    want: `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="16" width="36" height="32" rx="12" fill="#F0ECFF" stroke="#6445F5" stroke-width="3"/><path d="M22 33c3 6 17 6 20 0" stroke="#4326C4" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="24" r="3" fill="#6445F5"/></svg>`,
    hello: `<svg viewBox="0 0 64 64" fill="none"><path d="M20 35V20a3 3 0 0 1 6 0v10M26 30V15a3 3 0 0 1 6 0v15M32 30V17a3 3 0 0 1 6 0v14M38 31V22a3 3 0 0 1 6 0v15c0 8-6 14-14 14-6 0-11-4-13-10l-3-7a3 3 0 0 1 5.5-2.5L22 35" fill="#F0ECFF" stroke="#6445F5" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    wait: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#F0ECFF" stroke="#6445F5" stroke-width="3"/><path d="M32 19v13l8 6" stroke="#4326C4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    sorry: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#F4EEFF" stroke="#8A66EA" stroke-width="3"/><path d="M23 26c1.5-2 3.5-2 5 0M36 26c1.5-2 3.5-2 5 0" stroke="#5B38B8" stroke-width="3" stroke-linecap="round"/><path d="M24 41c4-4 12-4 16 0" stroke="#5B38B8" stroke-width="3.5" stroke-linecap="round"/></svg>`,

    /* FEELINGS (10) */
    happy: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#FFF2E6" stroke="#F28735" stroke-width="3"/><circle cx="24" cy="27" r="3" fill="#B5540E"/><circle cx="40" cy="27" r="3" fill="#B5540E"/><path d="M22 37c2.8 5.5 6.3 8 10 8s7.2-2.5 10-8" stroke="#B5540E" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    sad: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#EBF3FF" stroke="#2979FF" stroke-width="3"/><circle cx="24" cy="28" r="3" fill="#1554C4"/><circle cx="40" cy="28" r="3" fill="#1554C4"/><path d="M22 43c2.8-5 6.3-7.5 10-7.5s7.2 2.5 10 7.5" stroke="#1554C4" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    tired: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#F4EEFF" stroke="#8A66EA" stroke-width="3"/><path d="M20 28h8M36 28h8" stroke="#5B38B8" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="32" cy="40" rx="6" ry="4" fill="#D8CDFE" stroke="#5B38B8" stroke-width="2.5"/></svg>`,
    excited: `<svg viewBox="0 0 64 64" fill="none"><polygon points="32,10 38,24 53,26 42,36 45,51 32,43 19,51 22,36 11,26 26,24" fill="#FFF2E6" stroke="#F28735" stroke-width="3" stroke-linejoin="round"/></svg>`,
    calm: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#E5F9F2" stroke="#16B383" stroke-width="3"/><path d="M19 32c4-5 9-5 13 0s9 5 13 0" stroke="#0B7857" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    angry: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#FFEFED" stroke="#F06256" stroke-width="3"/><path d="M21 24l7 4M43 24l-7 4" stroke="#BE3026" stroke-width="3.2" stroke-linecap="round"/><path d="M23 43c4-4 14-4 18 0" stroke="#BE3026" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    scared: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#F4EEFF" stroke="#8A66EA" stroke-width="3"/><circle cx="24" cy="27" r="3.5" fill="#5B38B8"/><circle cx="40" cy="27" r="3.5" fill="#5B38B8"/><path d="M22 41c2-3 4 3 6 0s4 3 6 0 4 3 6 0" stroke="#5B38B8" stroke-width="3" stroke-linecap="round"/></svg>`,
    proud: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="24" r="13" fill="#FFF2E6" stroke="#F28735" stroke-width="3"/><path d="M24 36l-4 18 12-6 12 6-4-18" fill="#FFD3CE" stroke="#F06256" stroke-width="2.8" stroke-linejoin="round"/></svg>`,
    bored: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#EBF3FF" stroke="#2979FF" stroke-width="3"/><path d="M21 28h7M36 28h7M23 40h18" stroke="#1554C4" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    loved: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#FFEFED" stroke="#F06256" stroke-width="3"/><path d="M32 45s-11-7-13-14c-1-4.5 2.5-8 6.5-8 2.8 0 5 1.5 6.5 3.8 1.5-2.3 3.7-3.8 6.5-3.8 4 0 7.5 3.5 6.5 8-2 7-13 14-13 14z" fill="#F06256"/></svg>`,

    /* FOOD & DRINK (10) */
    water: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 12C32 12 15 31 15 42a17 17 0 0 0 34 0C49 31 32 12 32 12z" fill="#C9DFFF" stroke="#2979FF" stroke-width="3" stroke-linejoin="round"/><path d="M24 43a8 8 0 0 0 7 7" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/></svg>`,
    food: `<svg viewBox="0 0 64 64" fill="none"><path d="M14 34h36a18 18 0 0 1-36 0z" fill="#FFDBB8" stroke="#F28735" stroke-width="3"/><path d="M11 34h42" stroke="#B5540E" stroke-width="3.5" stroke-linecap="round"/><path d="M24 22c0-3 3-4 3-7M34 22c0-3 3-4 3-7" stroke="#F28735" stroke-width="2.8" stroke-linecap="round"/></svg>`,
    fruit: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="36" r="16" fill="#FFD3CE" stroke="#F06256" stroke-width="3"/><path d="M32 20c0-6 5-10 10-10" stroke="#16B383" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="26" cy="15" rx="6" ry="3.5" transform="rotate(-22 26 15)" fill="#BFEEDC" stroke="#0B7857" stroke-width="2.2"/></svg>`,
    snack: `<svg viewBox="0 0 64 64" fill="none"><rect x="16" y="18" width="32" height="30" rx="10" fill="#FFF2E6" stroke="#F28735" stroke-width="3"/><path d="M25 28h14M25 36h10" stroke="#B5540E" stroke-width="3" stroke-linecap="round"/></svg>`,
    milk: `<svg viewBox="0 0 64 64" fill="none"><path d="M22 14h20l4 10v24a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V24l4-10z" fill="#EBF3FF" stroke="#2979FF" stroke-width="3" stroke-linejoin="round"/><path d="M18 28h28" stroke="#2979FF" stroke-width="2.6"/><rect x="24" y="34" width="16" height="10" rx="4" fill="#FFFFFF" stroke="#C9DFFF" stroke-width="2"/></svg>`,
    juice: `<svg viewBox="0 0 64 64" fill="none"><path d="M20 20h24l-3 32H23l-3-32z" fill="#FFDBB8" stroke="#F28735" stroke-width="3" stroke-linejoin="round"/><path d="M32 20l4-10h7" stroke="#16B383" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    tea: `<svg viewBox="0 0 64 64" fill="none"><path d="M16 26h26v14a12 12 0 0 1-12 12h-2a12 12 0 0 1-12-12V26z" fill="#FFF2E6" stroke="#F28735" stroke-width="3"/><path d="M42 30h4a6 6 0 0 1 0 12h-4" stroke="#F28735" stroke-width="3"/><path d="M23 18c0-3 3-3 3-6M32 18c0-3 3-3 3-6" stroke="#B5540E" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    bread: `<svg viewBox="0 0 64 64" fill="none"><path d="M16 32c0-10 7-16 16-16s16 6 16 16v14a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V32z" fill="#FFDBB8" stroke="#B5540E" stroke-width="3"/><path d="M24 27l5 5M35 27l5 5" stroke="#F28735" stroke-width="3" stroke-linecap="round"/></svg>`,
    rice: `<svg viewBox="0 0 64 64" fill="none"><path d="M16 32c0-8 7-14 16-14s16 6 16 14H16z" fill="#FFFFFF" stroke="#B5540E" stroke-width="2.6"/><path d="M13 32h38a19 19 0 0 1-38 0z" fill="#FFF2E6" stroke="#F28735" stroke-width="3"/></svg>`,
    breakfast: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="34" r="19" fill="#FFFFFF" stroke="#F28735" stroke-width="3"/><circle cx="32" cy="34" r="8" fill="#F28735"/><path d="M32 9v5M14 18l3 3M50 18l-3 3" stroke="#F28735" stroke-width="3" stroke-linecap="round"/></svg>`,

    /* PEOPLE (8) */
    mom: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="24" r="11" fill="#BFEEDC" stroke="#0B7857" stroke-width="3"/><path d="M15 52c1-9 8-14 17-14s16 5 17 14" fill="#E5F9F2" stroke="#0B7857" stroke-width="3" stroke-linecap="round"/></svg>`,
    dad: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="24" r="11" fill="#C9DFFF" stroke="#2979FF" stroke-width="3"/><path d="M15 52c1-9 8-14 17-14s16 5 17 14" fill="#EBF3FF" stroke="#2979FF" stroke-width="3" stroke-linecap="round"/></svg>`,
    friend: `<svg viewBox="0 0 64 64" fill="none"><circle cx="23" cy="26" r="8" fill="#BFEEDC" stroke="#0B7857" stroke-width="2.8"/><circle cx="41" cy="26" r="8" fill="#D8CDFE" stroke="#6445F5" stroke-width="2.8"/><path d="M11 50c1-7 6-11 12-11M29 50c1-7 6-11 12-11s11 4 12 11" stroke="#0B7857" stroke-width="2.8" stroke-linecap="round"/></svg>`,
    doctor: `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="14" width="36" height="36" rx="12" fill="#E5F9F2" stroke="#16B383" stroke-width="3"/><path d="M32 22v20M22 32h20" stroke="#0B7857" stroke-width="4.5" stroke-linecap="round"/></svg>`,
    teacher: `<svg viewBox="0 0 64 64" fill="none"><rect x="12" y="16" width="40" height="26" rx="6" fill="#E5F9F2" stroke="#0B7857" stroke-width="3"/><path d="M22 28h14M22 34h8M32 42v10M22 52h20" stroke="#0B7857" stroke-width="3" stroke-linecap="round"/></svg>`,
    family: `<svg viewBox="0 0 64 64" fill="none"><circle cx="20" cy="24" r="6" fill="#BFEEDC" stroke="#0B7857" stroke-width="2.5"/><circle cx="44" cy="24" r="6" fill="#C9DFFF" stroke="#2979FF" stroke-width="2.5"/><circle cx="32" cy="30" r="5" fill="#FFDBB8" stroke="#F28735" stroke-width="2.5"/><path d="M10 49c1-6 5-10 10-10M44 39c5 0 9 4 10 10M24 51c1-5 4-8 8-8s7 3 8 8" stroke="#0B7857" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    brother: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="23" r="10" fill="#EBF3FF" stroke="#1554C4" stroke-width="3"/><path d="M17 50c1-8 7-13 15-13s14 5 15 13" fill="#C9DFFF" stroke="#1554C4" stroke-width="3" stroke-linecap="round"/></svg>`,
    sister: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="23" r="10" fill="#F4EEFF" stroke="#8A66EA" stroke-width="3"/><path d="M17 50c1-8 7-13 15-13s14 5 15 13" fill="#E0D3FE" stroke="#8A66EA" stroke-width="3" stroke-linecap="round"/></svg>`,

    /* ACTIONS (10) */
    go: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#EBF3FF" stroke="#2979FF" stroke-width="3"/><path d="M22 32h18M34 23l9 9-9 9" stroke="#1554C4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    open: `<svg viewBox="0 0 64 64" fill="none"><rect x="16" y="12" width="32" height="40" rx="6" fill="#EBF3FF" stroke="#2979FF" stroke-width="3"/><circle cx="40" cy="33" r="3" fill="#1554C4"/></svg>`,
    play: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#F0ECFF" stroke="#6445F5" stroke-width="3"/><polygon points="27,21 45,32 27,43" fill="#6445F5"/></svg>`,
    look: `<svg viewBox="0 0 64 64" fill="none"><path d="M10 32s8.5-15 22-15 22 15 22 15-8.5 15-22 15-22-15-22-15z" fill="#EBF3FF" stroke="#2979FF" stroke-width="3"/><circle cx="32" cy="32" r="7" fill="#2979FF"/></svg>`,
    eat: `<svg viewBox="0 0 64 64" fill="none"><path d="M22 14v16c0 4 3 6 6 6v14M28 14v12M40 14v36M40 14c5 2 6 10 0 18" stroke="#1554C4" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    drink: `<svg viewBox="0 0 64 64" fill="none"><path d="M18 18h28l-4 32H22L18 18z" fill="#EBF3FF" stroke="#2979FF" stroke-width="3" stroke-linejoin="round"/><path d="M20 30h24" stroke="#2979FF" stroke-width="2.8"/></svg>`,
    read: `<svg viewBox="0 0 64 64" fill="none"><path d="M12 18h14a6 6 0 0 1 6 6v26a5 5 0 0 0-5-5H12V18zM52 18H38a6 6 0 0 0-6 6v26a5 5 0 0 1 5-5h15V18z" fill="#EBF3FF" stroke="#2979FF" stroke-width="3" stroke-linejoin="round"/></svg>`,
    listen: `<svg viewBox="0 0 64 64" fill="none"><path d="M14 36v-4a18 18 0 0 1 36 0v4" stroke="#2979FF" stroke-width="3.5" stroke-linecap="round"/><rect x="12" y="34" width="10" height="16" rx="5" fill="#C9DFFF" stroke="#1554C4" stroke-width="3"/><rect x="42" y="34" width="10" height="16" rx="5" fill="#C9DFFF" stroke="#1554C4" stroke-width="3"/></svg>`,
    walk: `<svg viewBox="0 0 64 64" fill="none"><circle cx="34" cy="15" r="5" fill="#2979FF"/><path d="M31 24l-8 14M31 24l9 10 6 1M29 36l-6 15M34 36l6 15" stroke="#1554C4" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    sit: `<svg viewBox="0 0 64 64" fill="none"><path d="M20 14v24h24v14M20 38h-6M20 38v14" stroke="#1554C4" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><rect x="24" y="29" width="16" height="9" rx="4" fill="#C9DFFF"/></svg>`,

    /* NEEDS (10) */
    help: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#FFEFED" stroke="#F06256" stroke-width="3"/><path d="M24 26a8 8 0 0 1 15 4c0 5-7 6-7 11" stroke="#BE3026" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="48" r="2.8" fill="#BE3026"/></svg>`,
    bathroom: `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="14" width="36" height="36" rx="12" fill="#C9DFFF" stroke="#2979FF" stroke-width="3"/><path d="M24 38h16v6a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4v-6z" fill="#FFFFFF" stroke="#1554C4" stroke-width="2.5"/></svg>`,
    rest: `<svg viewBox="0 0 64 64" fill="none"><path d="M44 20a16 16 0 1 0 6 26 13 13 0 0 1-6-26z" fill="#D8CDFE" stroke="#6445F5" stroke-width="3" stroke-linejoin="round"/></svg>`,
    pain: `<svg viewBox="0 0 64 64" fill="none"><polygon points="32,10 38,25 54,25 41,35 46,51 32,41 18,51 23,35 10,25 26,25" fill="#FFD3CE" stroke="#F06256" stroke-width="3" stroke-linejoin="round"/></svg>`,
    home: `<svg viewBox="0 0 64 64" fill="none"><path d="M12 30L32 14l20 16v20a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V30z" fill="#FFEFED" stroke="#F06256" stroke-width="3" stroke-linejoin="round"/><rect x="26" y="37" width="12" height="17" rx="2" fill="#FFD3CE" stroke="#BE3026" stroke-width="2.5"/></svg>`,
    medicine: `<svg viewBox="0 0 64 64" fill="none"><rect x="16" y="24" width="32" height="18" rx="9" transform="rotate(-35 32 33)" fill="#FFEFED" stroke="#F06256" stroke-width="3"/><path d="M27 25l10 15" stroke="#BE3026" stroke-width="3"/></svg>`,
    blanket: `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="18" width="36" height="28" rx="8" fill="#F4EEFF" stroke="#8A66EA" stroke-width="3"/><path d="M14 30h36M24 18v28M40 18v28" stroke="#5B38B8" stroke-width="2.4"/></svg>`,
    quiet: `<svg viewBox="0 0 64 64" fill="none"><path d="M26 22L16 28h-6v8h6l10 6V22z" fill="#EBF3FF" stroke="#1554C4" stroke-width="3" stroke-linejoin="round"/><path d="M38 25l14 14M52 25L38 39" stroke="#F06256" stroke-width="3.6" stroke-linecap="round"/></svg>`,
    hot: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 14c8 10 14 16 14 25a14 14 0 0 1-28 0c0-9 6-15 14-25z" fill="#FFDBB8" stroke="#F06256" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="40" r="6" fill="#F06256"/></svg>`,
    cold: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 12v40M12 32h40M18 18l28 28M46 18L18 46" stroke="#2979FF" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="32" r="6" fill="#C9DFFF" stroke="#1554C4" stroke-width="2.8"/></svg>`
  };

  const CUSTOM_EMOJIS = ['⭐', '🏠', '📱', '🎵', '🚗', '🎮', '📚', '⚽', '🐶', '☕', '💊', '🕒', '💡', '🎉', '❤️', '🛏️'];

  const fallbackSym = `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="14" width="36" height="36" rx="12" fill="#F0ECFF" stroke="#6445F5" stroke-width="3"/><path d="M24 32h16M32 24v16" stroke="#4326C4" stroke-width="3.5" stroke-linecap="round"/></svg>`;

  return {
    ui: (name) => UI[name] || "",
    cat: (id) => CAT[id] || CAT.core,
    sym: (id) => SYM[id] || fallbackSym,
    hasSym: (id) => Boolean(SYM[id]),
    customEmojis: CUSTOM_EMOJIS
  };
})();
