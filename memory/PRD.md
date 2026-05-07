# NurseConnect – Product Requirements Document

## Overview
Production-grade mobile frontend for **NurseConnect** by Yantram – a healthcare home-nursing services platform connecting families with verified nurses for at-home care. Two-role app: Family/Consumer + Nurse/Partner with shared design language.

## Tech Stack
- React Native 0.81 + Expo SDK 54
- Expo Router (file-based routing)
- TypeScript (strict)
- Zustand for state management
- expo-linear-gradient for gradients
- @expo/vector-icons (Ionicons, MaterialCommunityIcons, FontAwesome5)
- Reanimated, Gesture Handler, Safe Area Context

## Architecture
```
/app/frontend
├── app/                    # Expo Router screens
│   ├── (family)/           # Family tabs (dashboard, visits, payments, profile)
│   ├── (nurse)/            # Nurse tabs (dashboard, assignments, kit, profile)
│   ├── nurse/[id].tsx      # Nurse profile detail
│   ├── tracking/[id].tsx   # Live visit tracking
│   ├── visit/[id].tsx      # Visit details (family side)
│   ├── nurse-visit/[id].tsx# Visit details (nurse side)
│   ├── clinical/[id].tsx   # Clinical documentation 3-step flow
│   ├── care-types.tsx, nurses.tsx, booking.tsx, payment.tsx,
│   ├── payment-success.tsx, notifications.tsx, abha.tsx, family-members.tsx,
│   ├── earnings.tsx, role-select.tsx, login.tsx, otp.tsx, register.tsx, onboarding.tsx
├── components/             # Reusable: Logo, GradientButton, NurseCard, BookingCard,
│                           # StatsCard, OTPInput, EmptyState, OfflineBanner, Header,
│                           # VisitTimeline, CarePackageCard, ChecklistItem, SearchBar,
│                           # GradientBanner, InputField, Screen, StatusBadge
├── constants/              # theme.ts (colors, gradients, typography, spacing, shadows), careTypes.ts
├── store/                  # Zustand global store (auth, bookings, assignments, kit, notifications, offline)
├── mock-data/              # nurses, notifications, kit, abha records, family members
├── types/                  # TypeScript interfaces
└── assets/images/          # Logo (Yantram)
```

## Key Features Delivered

### Family Flow
- Animated splash with gradient logo
- 3-slide onboarding with skip
- Role selector (Family / Nurse)
- Mobile + ABHA + OTP login (any 4-digit OTP works for demo)
- Dashboard: greeting, teal hero stats card, 4 quick actions, active bookings, ABHA banner, recent activity, floating Book FAB
- Care type grid (wound, elderly, vitals, medication, post-surgery, others)
- Nurse discovery with search + filter chips (gender / top-rated / nearest)
- Nurse profile with hero, stats, about, specializations, certifications, reviews, sticky Book CTA
- Booking flow: 14-day calendar, 6 slots, duration, address, notes, live cost breakdown with subsidy
- Payment screen: UPI / Card / NetBanking + booking summary + secure note
- Animated payment success with quick actions
- Live visit tracking with map placeholder, nurse contact, simulated timeline progression
- Visit details with vitals, care notes, payment summary, 5-star rating
- My Visits tabs (Upcoming / Past) with call/chat actions
- Payments tab with transaction history & BPL subsidy info
- Notifications grouped Today/Yesterday/Earlier with unread states
- ABHA records linkage screen with QR placeholder
- Family Members management
- Profile with offline-mode toggle (simulates connectivity)

### Nurse Flow
- Same auth + role select
- Nurse Dashboard with teal earnings hero, new requests CTA, today's schedule, kit progress, quick actions
- Assignments tabs (Today / New requests) with Accept / Decline / Call / View
- Visit details with timeline, patient info, earnings preview, Start Visit / Continue documentation / Report issue
- Clinical documentation 3-step wizard:
  - Pre-visit: consent, identity, emergency, kit checklist
  - During visit: vitals (BP/Pulse/Temp/SpO2/Glucose) + medications log
  - Post-visit: patient response chips, observations, follow-up toggle, summary
- Kit checklist with progress %, category grouping, request missing items
- Earnings screen with monthly hero, payouts list, recent visits
- Profile with verified badge, stats, training/certifications navigation

### Cross-cutting
- Offline banner + sync indicator (toggle from family profile)
- Reusable status badges (scheduled/active/enroute/completed/cancelled/paid/failed)
- Healthcare gradients: primary blue (#1E88E5→#0D47A1), teal (#00BCD4→#0097A7), soft banner, success
- 8pt spacing system, soft card shadows, 16-20px radius
- Yantram logo embedded across splash, role select, login, profile
- 100% testIDs on all interactive elements (kebab-case)

## Mock Data
- 5 nurses (diverse specialisations, photos, ratings, languages)
- 7 reviews seeded across nurses
- 3 family bookings (active enroute, scheduled tomorrow, completed yesterday)
- 3 nurse today's assignments + 2 new requests
- 12-item kit checklist across 5 categories
- 5 notifications across 3 time groups
- 3 ABHA linked records (Apollo, Manipal, Fortis)
- 3 family members (mother, father, son)

## Routing Map
Splash → Onboarding → Role-select → Login → OTP → (Family tabs | Nurse tabs)

Family flow: Dashboard → Care types → Nurses list → Nurse profile → Booking → Payment → Payment success → Tracking → Visit details

Nurse flow: Dashboard → Assignments → Nurse-visit details → Clinical (3-step) → Dashboard

## Backend Status
Frontend-only build per problem statement. No backend was created. State is in-memory (Zustand) – ready to swap with real REST/GraphQL by replacing store actions with API calls.

## Future Backend Hooks (ready)
- All async-style actions in `/app/frontend/store/index.ts` are clean to convert to API calls
- Types in `/app/frontend/types/index.ts` map 1:1 to backend models
- ENV: `EXPO_PUBLIC_BACKEND_URL` already wired
