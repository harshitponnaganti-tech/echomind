/* ==========================================================================
   EchoMind v1.5 — Vector Icon & Symbol Library
   Clean, expressive line/duotone SVG artwork for UI & AAC cards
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
    </svg>`
  };

  const CAT = {
    core: `<svg viewBox="0 0 24 24" fill="none" stroke="#6C4DF6" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 12h16M14 6l6 6-6 6"/><circle cx="6" cy="12" r="2.2" fill="#DDD4FE"/>
    </svg>`,
    feelings: `<svg viewBox="0 0 24 24" fill="none" stroke="#7E56E0" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="9" fill="#F4EEFF"/><path d="M8.5 14.5c1 1.6 2.2 2.3 3.5 2.3s2.5-.7 3.5-2.3"/><circle cx="9" cy="10" r="1.2" fill="#7E56E0"/><circle cx="15" cy="10" r="1.2" fill="#7E56E0"/>
    </svg>`,
    food: `<svg viewBox="0 0 24 24" fill="none" stroke="#E06D16" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" fill="#FFF3E8"/><path d="M6 2v3M10 2v3M14 2v3"/>
    </svg>`,
    people: `<svg viewBox="0 0 24 24" fill="none" stroke="#12946B" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="9" cy="8" r="3.5" fill="#C4EFE0"/><path d="M3 20c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5"/><circle cx="17" cy="9.5" r="2.5"/><path d="M17.5 15c2.2.4 3.5 2 3.5 4.5"/>
    </svg>`,
    actions: `<svg viewBox="0 0 24 24" fill="none" stroke="#226CE0" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2" fill="#CFE2FF"/>
    </svg>`,
    needs: `<svg viewBox="0 0 24 24" fill="none" stroke="#D9453B" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 21s-7.5-4.7-9.5-9.8C1.2 7.8 3.6 4.5 7 4.5c2 0 3.8 1 5 2.5 1.2-1.5 3-2.5 5-2.5 3.4 0 5.8 3.3 4.5 6.7C19.5 16.3 12 21 12 21z" fill="#FFD6D1"/>
    </svg>`
  };

  const SYM = {
    yes: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#E6F8F2" stroke="#1CB182" stroke-width="3"/><path d="M21 33l7.5 7.5L44 25" stroke="#0E7A58" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    no: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#FFEFED" stroke="#EF5F55" stroke-width="3"/><path d="M23 23l18 18M41 23L23 41" stroke="#BF332A" stroke-width="4.5" stroke-linecap="round"/></svg>`,
    more: `<svg viewBox="0 0 64 64" fill="none"><rect x="12" y="12" width="40" height="40" rx="14" fill="#F0ECFF" stroke="#6C4DF6" stroke-width="3"/><path d="M32 21v22M21 32h22" stroke="#4F31D0" stroke-width="4.5" stroke-linecap="round"/></svg>`,
    stop: `<svg viewBox="0 0 64 64" fill="none"><polygon points="22,12 42,12 52,22 52,42 42,52 22,52 12,42 12,22" fill="#FFEFED" stroke="#EF5F55" stroke-width="3"/><path d="M22 32h20" stroke="#BF332A" stroke-width="4.5" stroke-linecap="round"/></svg>`,
    i: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="20" r="8" fill="#6C4DF6"/><path d="M20 48c0-7 5.5-12 12-12s12 5 12 12" fill="#DDD4FE" stroke="#4F31D0" stroke-width="3" stroke-linecap="round"/></svg>`,
    you: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#E9F2FF" stroke="#2E7CF6" stroke-width="3"/><path d="M20 32h22M33 21l11 11-11 11" stroke="#1A59BF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    please: `<svg viewBox="0 0 64 64" fill="none"><path d="M20 44c0-9 5-16 12-22 7 6 12 13 12 22a12 12 0 0 1-24 0z" fill="#F4EEFF" stroke="#8E6AE8" stroke-width="3"/><path d="M32 14v8" stroke="#623EC0" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    thanks: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 51s-18-11-21-22.5C9.5 21 15 14 22.5 14c4.2 0 7.4 2.1 9.5 5 2.1-2.9 5.3-5 9.5-5C49 14 54.5 21 53 28.5 50 40 32 51 32 51z" fill="#FFD6D1" stroke="#EF5F55" stroke-width="3" stroke-linejoin="round"/></svg>`,
    happy: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#FFF3E8" stroke="#F28735" stroke-width="3"/><circle cx="24" cy="27" r="3" fill="#B95710"/><circle cx="40" cy="27" r="3" fill="#B95710"/><path d="M22 37c2.8 5.5 6.3 8 10 8s7.2-2.5 10-8" stroke="#B95710" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    sad: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#E9F2FF" stroke="#2E7CF6" stroke-width="3"/><circle cx="24" cy="28" r="3" fill="#1A59BF"/><circle cx="40" cy="28" r="3" fill="#1A59BF"/><path d="M22 43c2.8-5 6.3-7.5 10-7.5s7.2 2.5 10 7.5" stroke="#1A59BF" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    tired: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#F4EEFF" stroke="#8E6AE8" stroke-width="3"/><path d="M20 28h8M36 28h8" stroke="#623EC0" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="32" cy="40" rx="6" ry="4" fill="#DDD4FE" stroke="#623EC0" stroke-width="2.5"/></svg>`,
    excited: `<svg viewBox="0 0 64 64" fill="none"><polygon points="32,10 38,24 53,26 42,36 45,51 32,43 19,51 22,36 11,26 26,24" fill="#FFF3E8" stroke="#F28735" stroke-width="3" stroke-linejoin="round"/></svg>`,
    water: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 12C32 12 15 31 15 42a17 17 0 0 0 34 0C49 31 32 12 32 12z" fill="#CFE2FF" stroke="#2E7CF6" stroke-width="3" stroke-linejoin="round"/><path d="M24 43a8 8 0 0 0 7 7" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/></svg>`,
    food: `<svg viewBox="0 0 64 64" fill="none"><path d="M14 34h36a18 18 0 0 1-36 0z" fill="#FFE0C2" stroke="#F28735" stroke-width="3"/><path d="M11 34h42" stroke="#B95710" stroke-width="3.5" stroke-linecap="round"/><path d="M24 22c0-3 3-4 3-7M34 22c0-3 3-4 3-7" stroke="#F28735" stroke-width="2.8" stroke-linecap="round"/></svg>`,
    fruit: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="36" r="16" fill="#FFD6D1" stroke="#EF5F55" stroke-width="3"/><path d="M32 20c0-6 5-10 10-10" stroke="#1CB182" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="26" cy="15" rx="6" ry="3.5" transform="rotate(-22 26 15)" fill="#C4EFE0" stroke="#0E7A58" stroke-width="2.2"/></svg>`,
    snack: `<svg viewBox="0 0 64 64" fill="none"><rect x="16" y="18" width="32" height="30" rx="10" fill="#FFF3E8" stroke="#F28735" stroke-width="3"/><path d="M25 28h14M25 36h10" stroke="#B95710" stroke-width="3" stroke-linecap="round"/></svg>`,
    mom: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="24" r="11" fill="#C4EFE0" stroke="#12946B" stroke-width="3"/><path d="M15 52c1-9 8-14 17-14s16 5 17 14" fill="#E6F8F2" stroke="#12946B" stroke-width="3" stroke-linecap="round"/></svg>`,
    dad: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="24" r="11" fill="#CFE2FF" stroke="#2E7CF6" stroke-width="3"/><path d="M15 52c1-9 8-14 17-14s16 5 17 14" fill="#E9F2FF" stroke="#2E7CF6" stroke-width="3" stroke-linecap="round"/></svg>`,
    friend: `<svg viewBox="0 0 64 64" fill="none"><circle cx="23" cy="26" r="8" fill="#C4EFE0" stroke="#12946B" stroke-width="2.8"/><circle cx="41" cy="26" r="8" fill="#DDD4FE" stroke="#6C4DF6" stroke-width="2.8"/><path d="M11 50c1-7 6-11 12-11M29 50c1-7 6-11 12-11s11 4 12 11" stroke="#0E7A58" stroke-width="2.8" stroke-linecap="round"/></svg>`,
    doctor: `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="14" width="36" height="36" rx="12" fill="#E6F8F2" stroke="#1CB182" stroke-width="3"/><path d="M32 22v20M22 32h20" stroke="#0E7A58" stroke-width="4.5" stroke-linecap="round"/></svg>`,
    go: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#E9F2FF" stroke="#2E7CF6" stroke-width="3"/><path d="M22 32h18M34 23l9 9-9 9" stroke="#1A59BF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    open: `<svg viewBox="0 0 64 64" fill="none"><rect x="16" y="12" width="32" height="40" rx="6" fill="#E9F2FF" stroke="#2E7CF6" stroke-width="3"/><circle cx="40" cy="33" r="3" fill="#1A59BF"/></svg>`,
    play: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#F0ECFF" stroke="#6C4DF6" stroke-width="3"/><polygon points="27,21 45,32 27,43" fill="#6C4DF6"/></svg>`,
    look: `<svg viewBox="0 0 64 64" fill="none"><path d="M10 32s8.5-15 22-15 22 15 22 15-8.5 15-22 15-22-15-22-15z" fill="#E9F2FF" stroke="#2E7CF6" stroke-width="3"/><circle cx="32" cy="32" r="7" fill="#2E7CF6"/></svg>`,
    help: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#FFEFED" stroke="#EF5F55" stroke-width="3"/><path d="M24 26a8 8 0 0 1 15 4c0 5-7 6-7 11" stroke="#BF332A" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="48" r="2.8" fill="#BF332A"/></svg>`,
    bathroom: `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="14" width="36" height="36" rx="12" fill="#CFE2FF" stroke="#2E7CF6" stroke-width="3"/><path d="M24 38h16v6a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4v-6z" fill="#FFFFFF" stroke="#1A59BF" stroke-width="2.5"/></svg>`,
    rest: `<svg viewBox="0 0 64 64" fill="none"><path d="M44 20a16 16 0 1 0 6 26 13 13 0 0 1-6-26z" fill="#DDD4FE" stroke="#6C4DF6" stroke-width="3" stroke-linejoin="round"/></svg>`,
    pain: `<svg viewBox="0 0 64 64" fill="none"><polygon points="32,10 38,25 54,25 41,35 46,51 32,41 18,51 23,35 10,25 26,25" fill="#FFD6D1" stroke="#EF5F55" stroke-width="3" stroke-linejoin="round"/></svg>`
  };

  const fallbackSym = `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="14" width="36" height="36" rx="12" fill="#F0ECFF" stroke="#6C4DF6" stroke-width="3"/><path d="M24 32h16M32 24v16" stroke="#4F31D0" stroke-width="3.5" stroke-linecap="round"/></svg>`;

  return {
    ui: (name) => UI[name] || "",
    cat: (id) => CAT[id] || CAT.core,
    sym: (id) => SYM[id] || fallbackSym
  };
})();
