// General messages (used when no session is active)
export const generalMessages = [
  "You're doing great, keep it up!",
  "One step at a time. You've got this.",
  "Proud of you for showing up today.",
  "Small progress is still progress.",
  "You're building something awesome.",
  "Deep breath. Let's keep rolling.",
  "This focused time is a gift to yourself.",
  "You're in the zone. Beautiful.",
  "Heads down, good things happening.",
  "Look at you go!",
  "Quick stretch? Your future self will thank you.",
  "Remember to hydrate!",
  "Roll those shoulders back. Nice.",
  "How about a deep breath? In... and out.",
  "Momentum looks good on you.",
  "Every minute counts. You're stacking wins.",
  "Locked in. Love to see it.",
  "That focus? Chef's kiss.",
  "Hey, glad you're here.",
  "Working together is better than working alone.",
  "You don't have to do it perfectly. Just keep going.",
  "Be kind to yourself today.",
  "You showed up. That's the hardest part.",
];

// Session-active messages (used during a focus session)
export const sessionMessages = [
  "You're locked in. Keep going!",
  "Great focus. This is your time.",
  "Stay with it. You're doing amazing.",
  "Heads down, magic happening.",
  "This session is going to feel so good when it's done.",
  "You're in deep work mode. Beautiful.",
  "One task at a time. You've got this.",
  "That focus is powerful. Don't stop.",
];

// Time-aware messages — {minutes} gets replaced with actual remaining time
export const timeAwareMessages = [
  "{minutes} minutes left — you're crushing it!",
  "Only {minutes} more minutes. You've got this!",
  "{minutes} minutes to go. Stay with it!",
  "Home stretch — {minutes} minutes remaining.",
  "{minutes} min left. Almost there!",
];

// Celebration messages (session complete)
export const celebrationMessages = [
  "Session complete! You did it!",
  "Amazing focus session. Be proud!",
  "Done! That was incredible work.",
  "You crushed it. Time for a break!",
  "Session finished. You're on fire!",
];

// Idle nudge messages
export const idleMessages = [
  "Everything okay? Take a stretch if you need one.",
  "Still there? No rush — just checking in.",
  "Seems quiet. Ready when you are!",
  "Take your time. I'll be here when you're back.",
];

// Distraction nudge messages (webcam detects phone)
export const distractionMessages = [
  "Hey, let's stay on it — break in 10?",
  "Phone check? No worries, let's get back to it.",
  "I see you! Let's refocus — you're doing great.",
  "Quick peek is fine. Ready to dive back in?",
  "Let's put that down and keep the momentum going.",
  "Almost there. Let's push through this last bit!",
];

// Default export for backward compat
export default generalMessages;
