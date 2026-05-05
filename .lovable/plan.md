# ZAS Patient Portal — Inclusive Design for Elderly Users

A warm, accessible hospital patient portal built around Marcel (74). Mobile-first, large type, voice-first assistance, step-by-step guidance, and zero medical jargon.

## Design System

**Colors** (light + high-contrast variants)
- Background: clean white `#FFFFFF`
- Soft medical green primary: `#2E8B7B` / accent `#E6F4F0`
- Warm neutral text: `#1F2A2E`
- Alert red (emergency): `#C0392B`
- Caution amber: `#E1A100`

**Typography**
- Base 20px, headings 32–48px, line-height 1.6
- Inter / system sans-serif, weights 500–700
- "Large text" toggle bumps base to 26px globally

**Components**
- Rounded cards (radius 20px), soft shadow
- Buttons min 64px tall, icon + label, generous padding
- Inputs min 56px tall with visible labels (never placeholder-only)
- Focus rings 3px, 4.5:1+ contrast everywhere (WCAG AA, AAA where possible)

**Iconography**
- Lucide icons paired with every action (heart, calendar, mic, phone, check, etc.)

## Global Elements (every screen)

- **Top bar**: ZAS logo, language switch (NL/EN/FR), accessibility menu (large text, high contrast, voice auto-read, simple mode)
- **Floating Voice Assistant button** (bottom-right, mic+speaker icon, label "Listen / Speak"): tap to read page aloud; press-and-hold to speak a command; mini transcript drawer shows "You said… / Assistant…"
- **Step indicator** on multi-step flows ("Step 2 of 4")
- **Back / Next** buttons always visible, never icon-only

## Screens & Flow

```text
Welcome ─▶ Login ─▶ Dashboard ─┬─▶ Book Appointment (4 steps) ─▶ Confirmation
                               ├─▶ Preparation Checklist
                               ├─▶ Notifications
                               ├─▶ Appointment Day
                               ├─▶ Help & Support (+ Trusted Helper)
                               └─▶ Settings & Accessibility
Admin (separate area): Staff Dashboard
```

### A. Welcome
Title "Welcome to ZAS Patient Portal", reassuring subtitle, two huge buttons: **Book or View Appointment**, **I Need Help**. Language selector + accessibility menu. Voice button visible.

### B. Login
Three tabs: **eID**, **SMS code**, **Email + password**. "Show password", "Forgot password", "Need help logging in?". Friendly inline errors ("Your password must include at least one number. Example: Marcel2026").

### C. Voice Assistant (global)
Floating button + expandable panel: live transcript of user speech and assistant reply, suggested commands ("Book appointment", "What should I do next?", "Explain this message", "Call the hospital"). Calm nurse-like tone.

### D. Dashboard
Greeting "Hello Marcel". Three large cards: **Upcoming Appointments**, **Preparation Checklist**, **Messages**. Red **Call Hospital Support** button. **Add Family Member Helper** card.

### E. Booking Wizard (4 steps + success)
1. Department — icon grid (heart, bones, eye, ear…) + search
2. Date — large calendar, available days highlighted in green
3. Time — big time-slot buttons
4. Confirm — summary card (date, time, location, doctor, preparation Yes/No), "Confirm My Appointment"
- Success: "✅ Your appointment is confirmed!" + Add to calendar / Send via SMS / Print

### F. Preparation Checklist
Tickable items with icon + plain explanation + per-item **Listen** button. Progress bar "Preparation completed: 1/3". Gentle alert if incomplete: "⚠️ You still have 2 steps left. Do you want help?"

### G. Notifications (WhatsApp-style)
Chat-bubble cards: clear title, plain-language meaning, action button ("Show me the steps"), plus **I understand**, **Call hospital**, **Ask assistant**.

### H. Appointment Day
Activates on the day. Big "Today is your appointment", large QR check-in, hospital map + Navigation button, What to bring checklist.

### I. Help & Support
Three options: **Call support**, **Chat with assistant** (voice+text), **Ask family member**. Trusted Helper flow: invite by phone/email, helper can manage appointments and prep checklist.

### J. Settings & Accessibility
Toggles: large text, high contrast, voice auto-read, simple mode. Language selector. All persisted locally.

### K. Staff Admin (separate `/admin` route)
Table + KPI cards: patients with incomplete preparation, portal usage stats, manual reminder-SMS trigger, support requests, abandoned bookings.

## Microcopy Principles
Reassuring, second-person, short sentences: "You're doing great. Only one step left." • "Don't worry, you can always change this later." • "Need help? Press the microphone or call us."

## Technical Notes
- TanStack Start, file-based routes per screen (`/`, `/login`, `/dashboard`, `/book/department`, `/book/date`, `/book/time`, `/book/confirm`, `/book/success`, `/preparation`, `/notifications`, `/appointment-day`, `/help`, `/settings`, `/admin`)
- Tailwind tokens in `src/styles.css` extended with the green palette + high-contrast variant via `.hc` class on `<html>`
- Accessibility/voice/language preferences in a small Zustand-like context, persisted to `localStorage`
- Voice assistant: Web Speech API (`speechSynthesis` for read-aloud, `SpeechRecognition` for commands) with graceful fallback message if unsupported; transcript shown in a Sheet
- All data is mocked (sample appointments, prep items, notifications) so the prototype is fully clickable end-to-end without a backend
- No auth backend yet — login screen submits to a mock and routes to dashboard

## Out of Scope (for this first build)
- Real authentication / eID integration
- Real SMS, calendar export, or printing
- Real LLM voice agent (uses scripted responses + browser speech APIs)
- Database — can be added later via Lovable Cloud if desired
