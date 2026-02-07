# Focus Buddy — Design & Research Reference

## Reference Map & Inspiration

### Direct Inspirations

**FL Chan (FL Studio)**
- Persistent mascot character overlaying the DAW workspace
- Reactive — dances to music, responds to user actions
- Customizable appearance and behavior settings
- Creates emotional bond during long creative sessions
- Key takeaway: The character doesn't DO anything productive — its value is purely emotional/ambient

**Lo-fi Girl (YouTube)**
- 70M+ subscribers watching a cartoon character study
- The appeal is ambient presence, not content
- Represents a study companion archetype that millions already seek out
- Key takeaway: People will literally watch an animation loop for hours just for the feeling of co-presence

**Shimeji / Desktop Pets**
- Open-source desktop companions that walk, climb, and sit on windows
- Shimeji Browser Extension (Chrome) — characters interact with web pages
- Shijima — cross-platform shimeji engine (Windows, macOS, Linux, mobile)
- Key takeaway: The overlay-on-everything mechanic is proven and beloved, but existing implementations are toys, not tools. Focus Buddy is the "adult, purposeful" version.

**Focusmate / FLOWN / Caveday**
- Virtual body doubling platforms pairing real humans via video
- Focusmate: 150+ countries, 24/7 sessions, matched accountability partners
- FLOWN: Facilitated "Flocks" with coaches, gamification, badges
- Caveday: Guided deep work sessions with physical artifacts (signal-blocking phone cases, ritual coins)
- Key takeaway: The body doubling market is validated and growing. But all require scheduling, cameras, and interacting with strangers. Focus Buddy removes all that friction while preserving the core psychological benefit.

**Cluly (screen overlay AI)**
- Invisible overlay concept — AI that reads your screen
- Key takeaway: The technical architecture of a transparent, click-through overlay is achievable in Electron

### Art Style References

| Reference | What to take from it |
|-----------|---------------------|
| Figma's characters / mascots | Clean vector art, modern, playful but professional |
| Adobe Firefly mascot style | Stylized but not childish, appeals to creative professionals |
| Duolingo's Duo (Rive-animated) | State machine-driven personality, reactive to user behavior |
| Studio Ghibli work scenes | Warm, cozy, "heads down working" aesthetic |
| Animal Crossing characters | Customization depth that creates personal attachment |

---

## Psychology & Research Foundations

**Body Doubling (ADHD Community)**
- Working alongside someone — even without interaction — reduces procrastination
- Polyvagal Theory (Steven Porges): presence of a "safe other" triggers ventral vagal state — calmer, more focused
- Doesn't require the other person to participate in your task at all

**Social Facilitation Theory (Zajonc, 1965)**
- The mere presence of others enhances performance on well-learned tasks
- Even a passive observer increases arousal and task engagement

**Parasocial Relationships**
- People form genuine emotional bonds with fictional characters (TV hosts, streamers, mascots)
- FL Chan and Lo-fi Girl are textbook examples
- A customized character the user designs themselves deepens this bond further

**Positive Reinforcement vs. Punishment**
- Fortune cookie psychology: small, unexpected positive messages have outsized emotional impact
- The character should never scold — only encourage
- "Let's take a break in 10 minutes" > "You've been distracted for 5 minutes"

---

## V1 Feature Spec

### The Character

- **Always-on-top overlay** in bottom-left or bottom-right corner of screen
- **Transparent, click-through window** — user works normally underneath
- **Small footprint** — roughly 150x200px default, resizable
- **Animated character** sitting at a tiny desk, "working" alongside you
- **Idle animations:** typing, reading, stretching, looking around, sipping coffee
- **Reactive animations:** waves when you return from being away, does a small celebration when you complete a focus session, looks up if you've been idle
- **Comic-style speech bubble** appears above character for nudges and messages
- **No audio** in V1 — all communication via text bubbles

### Customization

- Character body type / style presets (think Notion-style avatars on steroids)
- Skin tone, hair, accessories, outfit
- Desk setup / environment (minimalist, cozy, plant-filled, lo-fi aesthetic)
- Name your buddy
- Choose personality tone (chill, energetic, no-nonsense, wholesome)

### Focus Session Flow

1. User launches app (lives in system tray)
2. Character appears on screen at chosen position
3. User can optionally set a focus goal ("Finish wireframes") and duration
4. Character begins "working" animation — heads down, typing
5. Periodically (configurable), character looks up with a motivational text bubble
6. If webcam opt-in is active, detects distraction patterns and gently nudges
7. At session end, character celebrates and shows summary

### AI-Powered Nudges (Text Bubbles)

Triggered by:
- **Time-based:** Every X minutes, a gentle "You're doing great" or "20 minutes left!"
- **Webcam-based (opt-in):** Detects phone in hand — character waves or taps desk — "Hey, let's stay on it — break in 10?"
- **Idle-based:** No mouse/keyboard activity for X minutes — "Everything okay? Take a stretch if you need one"

Tone examples:
- "You've been locked in for 45 minutes — that's awesome 🔥"
- "Quick stretch? Your future self will thank you"
- "Almost there. Let's push through this last bit"
- "Break time! You earned it"

**Never:** "You've been on your phone for 3 minutes" or anything that tracks/reports specific behavior

### Webcam Intelligence (Opt-In Only)

- **Explicit opt-in flow** with clear privacy language
- **All processing local** — no video leaves the device, ever
- **What it detects:** phone in hand (COCO-SSD "cell phone" class), user absent from frame, user looking away for extended period
- **What it does NOT do:** record video, take screenshots, track specific apps, report data anywhere
- **Throttled detection:** runs every 3-5 seconds, not continuous (saves CPU)
- **User controls:** sensitivity slider, disable anytime, "snooze nudges for 15 min"

---

## Key Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| Electron CPU/memory overhead | Use Rive (lightweight) over Lottie, throttle webcam detection, optimize render loop |
| COCO-SSD false positives | High confidence threshold (0.6+), rolling average scoring, cooldown between nudges |
| Character feeling gimmicky/annoying | Extensive user testing on nudge frequency and tone. Default to less is more. Let user control everything. |
| Privacy concerns around webcam | 100% local processing, no recording, explicit opt-in, clear privacy language, easy to disable |
| Rive learning curve | Start with simple sprite-based animations, upgrade to Rive once core mechanics work |
| Overlay not working on all OS | Test on macOS + Windows early. Linux may have transparency issues — document as known limitation |

---

## Success Metrics (Prototype Testing)

- Do users keep the app running for full focus sessions? (retention)
- Do users report feeling "less alone" while working? (qualitative)
- Does nudge frequency feel right? (too many = annoying, too few = forgotten)
- Do users customize their character? (engagement signal for emotional connection)
- Does webcam detection feel helpful or creepy? (critical UX question)
- Would users pay for this? (willingness to pay signal)
