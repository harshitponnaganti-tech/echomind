# EchoMind — Adaptive AI-Powered Communication Assistant (v2.0)

*Turning thoughts into expression.*

EchoMind is an inclusive, offline-first, multilingual AAC communication assistant built with vanilla HTML, CSS, and JavaScript. No frameworks, no build step, and no external API keys required.

## What's Included (Stages 1A + 1B + 1C + 1D)

- **Stage 1A — Complete Visual Transformation**
  - Luminous purple, violet, electric blue, soft lavender, coral/orange, and mint green design system
  - Soft animated ambient background orbs (GPU-composited, reduced-motion aware)
  - Cursor-following radial spotlight and per-card pointer glow (disabled on touch devices)
  - Responsive desktop + mobile bottom navigation, large-text mode, and high-contrast mode
- **Stage 1B — Communication Board Upgrade**
  - **60 multilingual word cards** across 6 categories (`Core`, `Feelings`, `Food & Drink`, `People`, `Actions`, `Needs`), each with a custom SVG symbol
  - **Adaptive AI next-word suggestion bar** that combines built-in context hints with learned user bigrams stored locally
  - **Quick sentence starters** when the tray is empty & **Frequently used** adaptive strip
  - Click any sentence chip to speak just that word; copy sentence to clipboard; `Ctrl/Cmd + Enter` shortcut to speak
  - **Board layout density** selector (`Compact` / `Standard` / `Large`) and instant search with clear button
- **Stage 1C — Phrases, Custom Vocabulary & Speech Controls**
  - **16 practical quick-talk phrases** across all 6 categories in English, Spanish, French, and Hindi
  - Category filter tabs, search, **Edit**, **Copy**, **Star/Favourite**, **Load to board**, and **Delete with Undo**
  - Custom word cards with optional **emoji symbol picker** and undoable removal
  - **Voice picker**, **Pitch** (`Low`/`Normal`/`High`), **Speaking pace** (`Slow`/`Normal`/`Fast`), and **Test voice** preview
- **Stage 1D — Data Safety & Local Persistence**
  - Preserves existing `localStorage` key (`echomind_v1_state`) and safely migrates older saved state
  - **Export JSON** / **Import JSON** backup & restore
  - Clear history & two-click confirmed **Reset data**
  - Lightweight personal activity stats strip on Home

## Running Locally

Just open `index.html` in any modern browser, or serve the folder locally:

```bash
python3 -m http.server 4173
```

## Files

- `index.html` — App shell, views, modals, ambient background & inline favicon
- `styles.css` — Design tokens, glassmorphism, animations, responsive & accessibility styles
- `data.js` — Multilingual UI strings (`en`, `es`, `fr`, `hi`), 60 cards, 16 phrases, starters & smart suggestions
- `icons.js` — Vector UI icons, category badges, 60 card SVG symbols & emoji options
- `app.js` — State persistence, speech synthesis engine, adaptive suggestions, backup/restore & interactions

## Golden interface upgrade

The development branch adds a warm golden and lavender visual system, layered ambient lighting, an updated hero illustration, and translucent surfaces. The existing responsive layouts and accessibility settings remain available.

- **Instant Speak** reads a typed message only when you submit it. It leaves the sentence builder unchanged.
- **Redo** restores the last removed sentence item. Adding new content clears the redo history.
- **Favourites only** filters the phrase library. Press `/` on the board or phrases view to focus search.
- Opening a category from Home clears the previous board search.

The storage key remains `echomind_v1_state`. No new dependencies or API keys are required. Speech uses the browser's speech synthesis voices, which vary by device.

## Verification

JavaScript syntax and element references were checked, and a simulated DOM test covered vocabulary counts, language counts, custom text, undo, redo and explicit Instant Speak. Desktop and mobile visual verification remains necessary in a browser.


## v2.5

- The empty sentence builder offers complete, deduplicated phrases ranked by spoken count, recency, favourites and stable default order.
- Instant Speak offers local text completions. Selecting a suggestion only edits the input. Submit to speak.
- Board cards use locally bundled Fluent 3D illustrations. See `assets/ATTRIBUTION.md` and `assets/LICENSE.txt`.
- Scrolling compacts the board controls. Expand them to access the full builder and category controls.
- The optional `phraseUsage` field is validated on load and import. The original storage key and existing fields remain in use.

Run the app by opening index.html or serving this directory with a local HTTP server. No API key is needed.


## v3.0

Local spelling suggestions require explicit acceptance. Voice categories are assigned by the user because browser metadata does not reliably identify age or gender. The expression selector adjusts speech rate and pitch as a browser-dependent approximation. A custom provider can be installed through `EchoMindV3.setSpeechProvider({ apply(utterance, emotion, context) {} })`. Standard Web Speech does not guarantee emotional prosody. Available voices and the effect of pitch and rate vary by device.

### Secure SOS server

Node 18 or newer is required for SOS. Start with `node server/server.js` and open `http://localhost:4173`. The static app still works without the server, but SOS delivery requires it.

Set these environment variables on the server only

- `ECHOMIND_LOGIN_PHONE` the authorized owner's mobile number in international E.164 format, such as `+12345678901`. Sign-in sends an SMS code through Twilio Verify. Only the configured number can sign in.
- `ECHOMIND_VAULT_KEY` 32 random bytes encoded as base64. Keep it safe and backed up separately.
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` for SMS and calls.
- `TWILIO_VERIFY_SERVICE_SID` for sign-in SMS codes and guardian phone verification. The Twilio account must have Verify enabled.
- `TWILIO_WHATSAPP_FROM` and `TWILIO_WHATSAPP_CONTENT_SID` for an authorized WhatsApp Business sender and approved template with variable 1 for the message.
- Optional `ECHOMIND_VAULT_PATH` outside the public project and `PORT`.

Obtain guardian consent before requesting verification. Enter the code received by the guardian to verify the number. Contacts are encrypted at rest in a private server-side vault. Do not commit secrets or vault files. The server binds to loopback. For deployment, use an HTTPS reverse proxy, set `PUBLIC_ORIGIN` to the exact HTTPS origin, secure access to the server and arrange an independent security review. The server is designed for a single trusted account. Phone sign-in is designed for one authorized account. Keep the configured number private and secure the mobile account.

SOS attempts SMS, WhatsApp and calls independently for each verified contact. Provider acceptance is not delivery or acknowledgement. Status is polled while the server is running. Missing credentials result in failed/unavailable status. No location is collected. Guardian acknowledgement is not implemented. This is not an emergency services dispatch system. Contact local emergency services directly when needed.

Run simulated tests with `node --test tests/*.test.js`. Real provider delivery and device voice behavior require separate verification with consenting contacts.


## Offline SOS through phone apps

In Settings, save a consenting trusted contact under Offline SOS contact. The SOS dialog then offers SMS, WhatsApp and the device dialer. Each option opens the corresponding app for the user to confirm. No server, Node.js or Twilio is required for these options. The browser stores the contact locally without encryption, so use a private device. Phone apps, connectivity and delivery are device-dependent. These options do not send automatically or track delivery.

## Telugu and expression settings

Choose Telugu from the language menu for Telugu vocabulary, phrases and interface text. Speech requires a device voice that supports te-IN. Expression selections adjust rate and pitch relative to your settings. Sad is slower and lower, Happy is faster and higher, and Angry is slightly faster and lower. Normal keeps your settings. This approximates expression and does not guarantee an emotional voice.

For offline SOS, enter the trusted contact's number under Settings → Offline SOS contact, including the country code. Confirm their consent and save. The SOS dialog opens the device's SMS, WhatsApp or dialer app for you to confirm the action.
