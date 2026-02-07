# Focus Buddy — Project Context

## What We're Building

A persistent, AI-powered desktop companion that emulates the psychology of body doubling — creating the ambient feeling of working alongside someone — through an animated character that overlays your screen, gently keeps you accountable, and makes focused work feel less isolating.

**What it is NOT:**
- Not a productivity app with timers and to-do lists
- Not a virtual pet or toy (it's a work companion)
- Not a surveillance tool or "big brother" tracker
- Not a human video call or chat room (V1)

**What it IS:**
- A calm, persistent presence on your desktop
- An AI-aware accountability partner that nudges gently
- A deeply customizable character you build an emotional connection with
- An ambient motivator that uses comic-style text bubbles, not audio

**Design philosophy:** The character should feel like a calm study partner, not a productivity tool. It emulates the feeling of working in a library or café where others are heads-down working. It never scolds — only encourages. Think Lo-fi Girl energy meets Figma's design sensibility.

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Desktop app shell | **Electron** | Cross-platform, transparent window support, system tray, webcam access |
| UI framework | **React + Tailwind** | Fast iteration, component-based, works great in Electron renderer |
| Character animation | **Rive** | State machine-driven animations, lightweight .riv files, React runtime (`@rive-app/react-canvas`), bones/rigging for character movement |
| Webcam detection | **TensorFlow.js + COCO-SSD** | Runs in-browser (Electron renderer), detects 80 object classes including "cell phone", no server needed |
| State management | **Zustand** | Lightweight, perfect for Electron apps |
| Data persistence | **electron-store** | Simple JSON-based local storage for settings, session history |
| Packaging | **electron-builder** | Cross-platform builds for macOS + Windows |

---

## Electron Window Setup

```javascript
// main.js — Core overlay window config
const mainWindow = new BrowserWindow({
  width: 200,
  height: 250,
  transparent: true,
  frame: false,
  resizable: true,
  alwaysOnTop: true,
  skipTaskbar: true,
  hasShadow: false,
  webPreferences: {
    preload: path.join(__dirname, 'preload.js'),
    contextIsolation: true,
  }
});

// Click-through except on the character itself
mainWindow.setIgnoreMouseEvents(true, { forward: true });

// Visible on all desktops/workspaces (macOS)
mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

// On macOS, keep above fullscreen apps
mainWindow.setAlwaysOnTop(true, 'screen-saver');
```

The renderer uses CSS `pointer-events: none` on the background and `pointer-events: auto` on the character hitbox, so you can interact with the buddy but click through everything else.

---

## Rive Character State Machine

Design the character in Rive Editor with these state machine inputs:

| Input | Type | Triggers |
|-------|------|----------|
| `isWorking` | Boolean | True during focus session |
| `isIdle` | Boolean | No user activity detected |
| `showNudge` | Trigger | Fires when nudge message appears |
| `celebrate` | Trigger | Session complete |
| `userReturned` | Trigger | User comes back after being away |
| `lookDirection` | Number (0-100) | For subtle eye/head tracking |

State machine flow:
```
Idle → Working → (periodically) LookUp → Working
Working → Nudge → Working
Working → Celebrate → Idle
Working → UserAway → WaitingForReturn → UserReturned → Working
```

---

## Webcam Detection Pipeline

```
Webcam Feed (hidden <video> element)
    → (every 3-5 seconds)
TensorFlow.js COCO-SSD model.detect()
    →
Filter for: "cell phone" (class), "person" absent
    →
Distraction Score (0-1, rolling average over last 30 seconds)
    →
If score > threshold → trigger Rive nudge state + show text bubble
```

Key implementation notes:
- Use `lite_mobilenet_v2` base for lowest CPU usage
- Run detection in a Web Worker to keep UI thread smooth
- Set `minScore: 0.6` to reduce false positives
- Implement cooldown: no more than 1 nudge per 2 minutes
- COCO-SSD detects "cell phone" as one of its 80 classes → primary distraction signal

---

## Project Structure

```
focus-buddy/
├── electron/
│   ├── main.js              # Electron main process
│   ├── preload.js           # IPC bridge
│   └── tray.js              # System tray menu
├── src/
│   ├── App.jsx              # Main React app
│   ├── components/
│   │   ├── Character.jsx    # Rive canvas + state machine controller
│   │   ├── SpeechBubble.jsx # Comic-style text bubble overlay
│   │   ├── SessionPanel.jsx # Focus goal + timer (collapsible)
│   │   └── Settings.jsx     # Customization, webcam toggle, preferences
│   ├── hooks/
│   │   ├── useWebcam.js     # Webcam access + COCO-SSD detection loop
│   │   ├── useIdleDetect.js # Mouse/keyboard activity monitoring
│   │   └── useNudgeEngine.js # Logic for when/what to say
│   ├── lib/
│   │   ├── messages.js      # Bank of motivational messages by category
│   │   └── detection.js     # TF.js model loading + inference wrapper
│   ├── stores/
│   │   └── sessionStore.js  # Zustand store for session state
│   └── assets/
│       └── buddy.riv        # Rive animation file
├── package.json
└── electron-builder.yml
```

---

## V2 Architecture Note

V2 adds a social layer where friends' characters can join your desk. Keep these extensibility considerations in mind during V1:

- Use Zustand with middleware — can add WebSocket sync layer later without rewriting state logic
- Character rendering should support multiple instances on screen
- Session state should be structured to be serializable (for future sync via WebSocket/Supabase Realtime)
- Keep character customization data as a JSON profile object (will need to transmit to peers in V2)
