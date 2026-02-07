# Focus Buddy — Build Roadmap

## Phase 1: Skeleton (Day 1)
**Goal:** Electron app with transparent overlay window + system tray

- [ ] Init Electron + React + Tailwind project
- [ ] Configure transparent, frameless, always-on-top BrowserWindow
- [ ] Implement click-through with mouse event forwarding
- [ ] System tray icon with Show/Hide/Quit menu
- [ ] Draggable character position (user can reposition the buddy)

**Cursor prompt:**
> Read CONTEXT.md for project overview. Let's build Phase 1: Create an Electron app with a React renderer. The main window should be transparent, frameless, always-on-top, and click-through. It should live in the system tray with Show/Hide/Quit options. The renderer should show a small draggable container (roughly 200x250px) in the bottom-right corner of the screen. The container itself should have pointer-events: auto so the user can interact with it, while the rest of the transparent window is click-through. Use the Electron config from CONTEXT.md. Set up the project structure as defined there.

---

## Phase 2: Character (Days 2-3)
**Goal:** Animated character with idle states and speech bubbles

- [ ] Design character in Rive Editor (or use placeholder sprite sheet initially)
- [ ] Integrate Rive React runtime (`@rive-app/react-canvas`) into the overlay
- [ ] Implement state machine with: idle, working, lookUp, stretch animations
- [ ] Add comic-style speech bubble component (CSS, positioned above character)
- [ ] Timed idle animations cycling naturally

**Cursor prompt:**
> Read CONTEXT.md. We have the Electron overlay shell working. Now let's add the character layer. Install @rive-app/react-canvas. Create a Character.jsx component that renders a Rive canvas inside the draggable container. For now, use a placeholder — create a simple CSS-animated character (a circle with eyes that blinks) until we have the .riv file ready. Create a SpeechBubble.jsx component styled like a comic book text bubble with a pointed tail facing down toward the character. It should fade in, display for 5 seconds, then fade out. Create a useNudgeEngine hook that picks a random message from a predefined array in lib/messages.js and triggers the speech bubble every 15 minutes. The messages should be warm and motivational — never scolding.

---

## Phase 3: Focus Sessions (Days 3-4)
**Goal:** Basic session flow with timer and nudges

- [ ] Session start panel (set goal text + duration)
- [ ] Timer running in background
- [ ] Periodic motivational nudges via speech bubble
- [ ] Session complete celebration animation
- [ ] Session history stored locally (electron-store)
- [ ] Idle detection (mouse/keyboard activity tracking)

**Cursor prompt:**
> Read CONTEXT.md. Let's build the focus session system. Create a SessionPanel.jsx component that appears when the user clicks on the character — a small floating panel where they can type a focus goal and select a duration (25, 45, 60, 90 min or custom). Use Zustand (stores/sessionStore.js) to track session state: isActive, goal, duration, timeRemaining, startedAt. When a session is active, the nudge engine should increase frequency slightly and include time-aware messages ("30 minutes left — you're crushing it"). When the session ends, trigger a celebration state on the character. Use electron-store to persist completed sessions as an array of {goal, duration, completedAt} objects. Create a useIdleDetect hook that monitors mouse/keyboard activity via IPC from the main process using powerMonitor or polling, and triggers a gentle "Still there?" nudge after configurable idle time.

---

## Phase 4: Webcam Intelligence (Days 5-7)
**Goal:** Opt-in distraction detection

- [ ] Webcam permission flow with clear privacy messaging
- [ ] Load TensorFlow.js + COCO-SSD model (lite_mobilenet_v2)
- [ ] Run detection every 3-5 seconds in Web Worker
- [ ] Filter for "cell phone" detection
- [ ] Distraction scoring with rolling average
- [ ] Connect to nudge engine: distraction → character reacts → speech bubble
- [ ] Sensitivity controls + snooze button

**Cursor prompt:**
> Read CONTEXT.md, specifically the Webcam Detection Pipeline section. Let's add the opt-in webcam intelligence layer. Create hooks/useWebcam.js that: (1) shows an explicit opt-in dialog explaining all processing is local and no video is recorded, (2) on opt-in, accesses the webcam via navigator.mediaDevices.getUserMedia and renders to a hidden video element, (3) loads TensorFlow.js and COCO-SSD with lite_mobilenet_v2 base. Create lib/detection.js that runs model.detect() on the video element every 4 seconds, filters predictions for class "cell phone" with minScore 0.6, and maintains a rolling distraction score (average of last 8 readings). When the score exceeds a configurable threshold, it triggers the nudge engine with a distraction-specific message. Implement a 2-minute cooldown between distraction nudges. Add a "snooze nudges for 15 min" button to the speech bubble. Add a sensitivity slider to Settings.jsx. All webcam state should be in Zustand so we can toggle it on/off instantly.

---

## Phase 5: Customization (Days 7-9)
**Goal:** Make it personal

- [ ] Character customization panel (hair, skin tone, accessories, outfit)
- [ ] Desk/environment presets
- [ ] Personality tone selector (affects which message bank is used)
- [ ] Name your buddy
- [ ] Save preferences locally via electron-store

**Cursor prompt:**
> Read CONTEXT.md and DESIGN.md (customization section). Let's build the character customization system. Create a Settings.jsx panel that slides out when the user right-clicks the character or clicks a gear icon. It should include: (1) Character appearance — skin tone picker (6 options), hair style selector (8 presets), accessory toggles (glasses, headphones, hat, none), outfit selector (4 presets). Store these as a JSON object in electron-store under "characterProfile". (2) Desk environment preset selector (minimalist, cozy, plant-filled, lo-fi — each is a different background element set). (3) Personality tone dropdown: chill, energetic, no-nonsense, wholesome — this determines which subset of messages.js is used by the nudge engine. (4) A text field to name your buddy, displayed in the speech bubble occasionally ("— Luna ✨"). The character profile should be structured as a serializable JSON object for future V2 sync compatibility.

---

## Phase 6: Polish (Days 9-10)
**Goal:** Ship-ready prototype

- [ ] Smooth animations and transitions throughout
- [ ] First-time onboarding flow (name buddy, customize, explain features)
- [ ] electron-builder config for macOS (.dmg) + Windows (.exe) packaging
- [ ] App icon and system tray icon
- [ ] Performance audit — target <3% CPU when idle, <8% during webcam detection
- [ ] README with setup instructions

**Cursor prompt:**
> Read CONTEXT.md. Let's polish for prototype release. Create an onboarding flow that shows on first launch: (1) Welcome screen explaining the concept in one sentence, (2) Name your buddy, (3) Quick customization (skin + hair + personality), (4) Optional webcam opt-in with privacy explanation, (5) "Let's get to work" CTA that starts the first session. Configure electron-builder.yml for macOS dmg and Windows nsis builds. Add proper app icons (we'll drop in the actual .icns/.ico files). Audit performance — the Rive canvas should use requestAnimationFrame efficiently, webcam detection should be in a Web Worker, and the whole app should idle under 3% CPU when no session is active.

---

## V2: Social Layer (Future)

Don't build yet. Architecture decisions in V1 that keep this possible:

**Concept:** Friends' characters join your desk as passive presence. Toggle "I'm working" and their buddy sits next to yours.

**Features:**
- Toggle "working" status (phone widget or desktop)
- Friend's character appears at your table
- Each user sees shared space from their perspective
- Subtle Twitch-style chat: name + status text rotating
- Characters have independent idle animations (look at each other, wave)
- No voice, no video — purely passive presence

**Tech additions needed:**
- WebSocket server (Supabase Realtime or Socket.io) for presence
- User accounts + friend list (simple auth)
- Shared room concept (create/join)
- Sync character positions and animation states
- Mobile companion app (React Native) for "I'm working" toggle

**V1 architecture decisions that enable V2:**
- Zustand with middleware — add WebSocket sync layer later
- Character rendering supports multiple instances on screen
- Session state is serializable JSON
- Character profile is a portable JSON object
