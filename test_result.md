#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



  - task: "Complete Visit end-to-end (Clinical Doc → Success → Care Notes)"
    implemented: true
    working: true
    file: "frontend/app/clinical/[id].tsx, frontend/app/visit-success/[id].tsx, frontend/store/index.ts"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: false
        agent: "user"
        comment: "Complete Visit CTA did nothing — Alert.alert callback unreliable on web; bookings not being marked completed."
      - working: true
        agent: "main"
        comment: "Replaced Alert flow with router.replace('/visit-success/[id]'). completeVisit now updates BOTH assignments AND bookings. New visit-success screen shows vitals summary + notification status + 'View care notes' / 'Back to dashboard' CTAs. Verified end-to-end via screenshot: checklist → vitals → complete → success page populated correctly."

  - task: "Care Notes opening from completed visit cards"
    implemented: true
    working: true
    file: "frontend/app/visit/[id].tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: false
        agent: "user"
        comment: "Completed visit cards static — care notes section was hardcoded."
      - working: true
        agent: "main"
        comment: "visit/[id] now reads from store.careNotes[id] and renders BP/Pulse/SpO₂/Temp from real vitals, plus medications, observations, patient response, follow-up. Falls back to defaults if no note recorded. Verified visually."

  - task: "Nurse Dashboard Quick Actions: Training & Certificates"
    implemented: true
    working: true
    file: "frontend/app/(nurse)/dashboard.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: false
        agent: "user"
        comment: "Training had no onPress handler; Certificates routed to /(nurse)/profile."
      - working: true
        agent: "main"
        comment: "Training → /training, Certificates → /certificates. Verified by clicking — URL transitions confirmed."

  - task: "OTP input layout overflow"
    implemented: true
    working: true
    file: "frontend/components/OTPInput.tsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
      - working: false
        agent: "user"
        comment: "Used flex:1 + gap which overflowed on smaller devices."
      - working: true
        agent: "main"
        comment: "Switched to fixed width:56 boxes with marginHorizontal:6, justifyContent:center. Verified at 360x800 viewport — fits with safe-area padding."

  - task: "Kit screen back button visibility"
    implemented: true
    working: true
    file: "frontend/app/(nurse)/kit.tsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
      - working: false
        agent: "user"
        comment: "showBack was false on Kit checklist."
      - working: true
        agent: "main"
        comment: "showBack=true with fallbackHref='/(nurse)/dashboard'. Verified — chevron back visible in header."

  - task: "Tracking back navigation reset"
    implemented: true
    working: true
    file: "frontend/app/tracking/[id].tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: false
        agent: "user"
        comment: "Back from tracking walked through payment/booking/nurse stack."
      - working: true
        agent: "main"
        comment: "Replaced shared Header with custom header that does router.replace('/(family)/dashboard') on back — bypasses entire booking/payment stack. Verified via screenshot."

  - task: "Visits — Past tab + Care Notes deep-dive"
    implemented: true
    working: true
    file: "frontend/app/(nurse)/assignments.tsx, frontend/app/nurse-visit/[id].tsx, frontend/app/visit-success/[id].tsx, frontend/store/index.ts"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: false
        agent: "user"
        comment: "Complete Visit didn't redirect back to Visits Home; no Past Visits tab; completed visit cards static; care notes weren't dynamic."
      - working: true
        agent: "main"
        comment: |
          Surgical Visits-only patches:
          1) visit-success/[id] now redirects to /(nurse)/assignments?tab=past (manual + 3.5s auto). 'View care notes' goes to /nurse-visit/[id] (read-only).
          2) Nurse assignments now has 3 tabs: Today / Requests / Past. Past tab reads ?tab=past param. Past visit cards interactive with 'Care notes saved' badge → /nurse-visit/[id].
          3) nurse-visit/[id] when status==='completed' renders comprehensive inline care notes pulled from store.careNotes[id] + store.escalations: vitals (BP/Pulse/SpO₂/Temp/Glucose), medication log, nurse observations, patient response, follow-up, escalation history, earnings & summary, family feedback. Sticky CTA replaced with 'Back to visits' (no longer reopens documentation flow).
          4) Store seeded with 2 pre-completed visits (a4, a5) with full careNotes so Past tab is populated on first run.
          5) Removed duplicate `careNotes: {}` initialiser in store.
          Verified end-to-end via screenshots: Past tab populated → tap card → full care notes render → 'Back to visits' returns to Past tab.

  - task: "Phase 1 — Full backend integration foundation (Auth)"
    implemented: true
    working: true
    file: "frontend/lib/api.ts, frontend/lib/auth-storage.ts, frontend/lib/ws.ts, frontend/services/auth.service.ts, frontend/app/login.tsx, frontend/app/otp.tsx, frontend/app/_layout.tsx, frontend/store/index.ts, backend/app/*"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: true
        agent: "main"
        comment: |
          **MAJOR: Production backend now running in container.**
          
          BACKEND (real, not mocked):
          - Cloned amarmvr/app8 backend (FastAPI + SQLAlchemy async + PostgreSQL + Redis + Celery skeleton).
          - Installed PostgreSQL 15 and Redis locally; created `nurseconnect` DB + user.
          - Replaced /app/backend/app + server.py with cloned code; appended DATABASE_URL / REDIS_URL / JWT_SECRET_KEY / OTP_DEV_MODE=true / OTP_DEV_FIXED_CODE=123456 etc. to /app/backend/.env (kept MONGO_URL untouched per protection rule).
          - `pip install -r requirements.txt` (all deps installed).
          - Restarted supervisor backend → /api/health returns {status:'ok', database:true, redis:true}.
          - Auth endpoints verified via curl: send-otp returns dev_otp, verify-otp returns full user+JWT pair.

          FRONTEND INTEGRATION LAYER (production-grade):
          - `lib/api.ts` — axios client with auto-attach JWT, single-flight refresh-token rotation on 401, normalised error envelope, optional `skipAuth` flag for auth endpoints, configurable BASE via EXPO_PUBLIC_BACKEND_URL.
          - `lib/auth-storage.ts` — expo-secure-store on native, AsyncStorage fallback on web. Stores access/refresh tokens + user + role.
          - `lib/ws.ts` — WebSocket client with token-in-query auth, exponential reconnect, foreground/background AppState lifecycle, JSON message parsing.
          - `services/auth.service.ts` — typed wrappers: sendOtp / verifyOtp / me / logout / restoreSession with role mapping (consumer↔family, worker↔nurse).
          - `store/index.ts` — added `setUserFromBackend`, `bootstrapSession`, `authBootstrapping` flag; `logout` now async and revokes refresh token server-side.
          - `app/_layout.tsx` — calls `bootstrapSession()` on mount + registers global auth-failure handler that redirects to /role-select.
          - `app/login.tsx` — `send()` now calls `authService.sendOtp` with loading state.
          - `app/otp.tsx` — 6-digit OTP, calls `authService.verifyOtp`, displays dev OTP hint, real resend wired.

          VERIFIED END-TO-END (screenshots): role-select → login (Family) → send-otp (real API hit) → otp screen (Dev OTP: 123456 shown) → verify-otp (real API, real JWT) → Family dashboard renders with backend user.
          Backend logs confirm: POST /api/auth/send-otp 200 / POST /api/auth/verify-otp 200.

          INSTALLED INFRA:
          - postgresql-15 (apt) + redis-server (apt), both running locally
          - DB: postgresql://nurseconnect:nurseconnect@127.0.0.1:5432/nurseconnect
          - Redis: redis://127.0.0.1:6379

          PHASES REMAINING (planned, NOT yet wired):
          - Phase 2: Family flows (catalog/nurses/bookings/payments/tracking/visits/care-notes/ABHA/notifications/support)
          - Phase 3: Nurse flows (assignments/clinical-doc/escalation/medications/training/certificates/earnings)
          - Phase 4: WebSocket realtime + offline queue/sync

  - task: "Phase 2 — Family flows backend integration"
    implemented: true
    working: true
    file: "frontend/services/*.ts, frontend/store/index.ts, frontend/app/otp.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: true
        agent: "main"
        comment: |
          Phase 2 lands: complete service layer + Zustand backend hydration for the family side.
          
          NEW TYPED SERVICES (`/app/frontend/services/`):
          - catalog.service.ts   → GET /api/services, /api/services/:id, /api/care-packages, /api/care-packages/:id
          - workers.service.ts   → GET /api/workers/search, /api/workers/:id/public
          - bookings.service.ts  → POST /api/bookings/ ; GET /api/bookings/consumer, /api/bookings/worker, /api/bookings/worker/new-requests, /api/bookings/:id ; POST /api/bookings/:id/{accept|cancel|escalate}
          - payments.service.ts  → POST /api/payments/order, /api/payments/verify ; GET /api/payments/consumer/history
          - visits.service.ts    → GET /api/visits/:bookingId ; POST checkin/checkout/vitals/medications/checklist/rating
          - notifications.service.ts → GET /api/notifications/ (trailing slash fix); POST /:id/read, /mark-all-read
          - users.service.ts     → /api/consumers/me, /api/patients, /api/family-members CRUD
          - abha.service.ts      → /api/abha-records (list per patient, create)
          - tracking.service.ts  → POST /api/tracking/location; GET /api/tracking/booking/:id/latest; WS /ws/booking/:id and /ws/user
          - mappers.ts           → BackendWorker→Nurse, BackendBooking→Booking, BackendNotification→NotificationItem (status/role mapping + addr concat + group/time labels)
          - index.ts             → barrel re-export
          
          STORE ADDITIONS (additive — no breaking changes to existing slices):
          - State: nurses, services, patients, familyMembers, loadingNurses, loadingBookings, loadingNotifications, loadingServices, apiError
          - Actions: bootstrapFamily, loadServices, searchNurses, refreshBookings, refreshNotifications, loadPatients, loadFamilyMembers, createBookingAPI, cancelBookingAPI, setApiError
          - Each action gracefully falls back to existing seeded data on failure (offline-first) and surfaces errors via apiError.
          - markNotificationRead / markAllRead: optimistic UI + fire-and-forget backend sync.
          - bootstrapSession now auto-fires bootstrapFamily when role is family.
          
          AUTH POST-PROCESS:
          - otp.tsx after successful verifyOtp calls useStore.getState().bootstrapFamily() before navigating to dashboard.
          
          VERIFIED END-TO-END (screenshots + network capture):
          After OTP verify, frontend fires 7 real backend calls in parallel — all HTTP 200:
            POST /api/auth/send-otp / POST /api/auth/verify-otp
            GET  /api/services / /api/workers/search / /api/bookings/consumer / /api/notifications/ / /api/patients / /api/family-members
          Dashboard renders with real session, no errors.
          
          REMAINING (Phase 3+):
          - Replace remaining mock-driven screens (booking flow form, nurse profile detail fetch, payment flow, visit detail fetch, ABHA per-patient list, ratings submit) to call services.* directly
          - Nurse flows (assignments / clinical doc / escalation / training / certificates / earnings)
          - WebSocket subscriptions for tracking + escalation broadcasts
          - Offline queue/sync (POST /api/offline-sync)

#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: |
  NurseConnect production-grade Expo + TypeScript app with Family (consumer) and Nurse (partner)
  flows. Strict UI/branding lock. Recent change: added new deep-link screens (ABHA detail, Support,
  Training, Certificates, Kit checklist, Profile sub-pages, Clinical Escalation) and wired them
  from profile menus, dashboards, and visit headers. Need verification that every interactive
  element routes correctly and no static screens remain.

frontend:
  - task: "Store imports for ABHA / Support / Training / Certificates"
    implemented: true
    working: true
    file: "frontend/store/index.ts"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: false
        agent: "main"
        comment: "Initial wiring referenced ABHA_RECORDS, SUPPORT_TICKETS, TRAINING_COURSES, CERTIFICATES without importing them. Caused metro runtime error: 'ABHA_RECORDS is not defined' on dashboard load."
      - working: true
        agent: "main"
        comment: "Added missing imports from '../mock-data/abha' and added type imports (ABHARecord, SupportTicket, Escalation, TrainingCourse, Certificate). App loads cleanly; deep-link screens verified via screenshot."

  - task: "ABHA Records detail screen"
    implemented: true
    working: true
    file: "frontend/app/abha/[id].tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Renders correctly at /abha/a1 with hospital, doctor, summary, download/share actions."
      - working: true
        agent: "testing"
        comment: "Verified: /abha list and /abha/a1 detail render. Download & Share buttons fire Alert (window.alert intercepted, handlers triggered). /abha/link also OK. No console errors, no red screen, no Unmatched Route."

  - task: "Help & Support hub + ticketing"
    implemented: true
    working: true
    file: "frontend/app/support.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Renders at /support with call/whatsapp/raise-ticket/live-chat plus existing tickets and FAQs."
      - working: true
        agent: "testing"
        comment: "Verified: /support, /support/raise, /support/ticket/t1 all render without errors. Family Profile 'Help & support' row routes to /support correctly. Nurse Profile 'Help & support' row also routes to /support. Deep-link ticket detail page does not crash."

  - task: "Training & Certificates"
    implemented: true
    working: true
    file: "frontend/app/training.tsx, frontend/app/certificates.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Both render correctly. Course progress, certificate badges visible."
      - working: true
        agent: "testing"
        comment: "Verified: /training, /training/c1, /certificates, /certificates/cert1 all render. Nurse Profile 'Training & Certifications' row navigates to /training. No crashes on dynamic [id] routes."

  - task: "Clinical Escalation flow"
    implemented: true
    working: true
    file: "frontend/app/escalation/[id].tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Modal with severity levels, red-flag symptom chips, and submit action. Renders on /escalation/b1."
      - working: true
        agent: "testing"
        comment: "Verified: /escalation/b1 renders. Selecting 'Moderate' severity and clicking 'Submit' triggers Alert (window.alert captured). Visit detail /visit/b1 also opens correctly. No red overlay."

  - task: "Family Profile menu navigation"
    implemented: true
    working: true
    file: "frontend/app/(family)/profile.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "testing"
        comment: "All menu rows verified via testIDs: profile-family-members → /family-members, profile-abha-records → /abha, profile-notifications → /notifications, profile-help-support → /support, profile-privacy → /privacy. Edit Profile hero button → /edit-profile. logout-btn → /role-select (logout flow OK). NOTE: 'Documents' row is NOT present in the family profile menu list (review request mentioned it); /documents route exists and renders fine when navigated directly. Not a crash, just a missing menu entry."

  - task: "Nurse Profile menu navigation"
    implemented: true
    working: true
    file: "frontend/app/(nurse)/profile.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "testing"
        comment: "All nurse menu rows verified via testIDs: nurse-profile-earnings → /earnings, nurse-profile-training-certifications → /training, nurse-profile-availability → /availability, nurse-profile-kit-checklist → /kit, nurse-profile-documents → /documents, nurse-profile-edit-profile → /edit-profile, nurse-profile-help-support → /support. NOTE: There is no separate 'Certificates' row in the nurse profile menu — the combined 'Training & Certifications' row routes only to /training. /certificates and /certificates/cert1 routes exist and render via direct URL but are not exposed via the profile list. Not a crash; minor menu coverage gap."

  - task: "Family/Nurse tabs + dynamic routes (global smoke)"
    implemented: true
    working: true
    file: "frontend/app/_layout.tsx, frontend/app/(family)/_layout.tsx, frontend/app/(nurse)/_layout.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "testing"
        comment: "Tested 38 routes (family + nurse + dynamic) at viewport 390x844: dashboard, visits, payments, profile (family); dashboard, assignments, kit, profile (nurse); /abha, /abha/[id], /abha/link, /edit-profile, /family-members, /documents, /notifications, /privacy, /support, /support/raise, /support/ticket/[id], /visit/[id], /escalation/[id], /tracking/[id], /care-types, /nurses, /nurse/[id], /booking, /availability, /training, /training/[id], /certificates, /certificates/[id], /earnings, /nurse-visit/[id], /clinical/[id]. ALL 38 routes returned OK — 0 Unmatched Route, 0 red screens, 0 console errors. Bundle bug from store/index.ts is fully resolved."

metadata:
  created_by: "main_agent"
  version: "1.1"
  test_sequence: 2
  run_ui: true

test_plan:
  current_focus:
    - "ABHA Records detail screen"
    - "Help & Support hub + ticketing"
    - "Training & Certificates"
    - "Clinical Escalation flow"
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

agent_communication:
  - agent: "testing"
    message: |
      Frontend smoke pass complete on mobile viewport 390x844.
      
      RESULT: 38/38 routes load OK. 0 console errors. 0 Unmatched Route. 0 red overlays.
      Bundle fix in store/index.ts confirmed working.
      
      Verified flows:
      - Onboarding → /role-select (Family card click → /login URL change confirmed).
      - Family Profile menu (testIDs): family-members, abha-records, notifications, help-support, privacy ALL navigate correctly.
      - Family Profile Edit Profile hero btn → /edit-profile OK. logout-btn → /role-select OK.
      - ABHA list /abha → /abha/[id] detail; Download & Share buttons fire Alert (handlers triggered, not dead).
      - /escalation/[id]: severity selectable, Submit fires Alert. /visit/[id], /tracking/[id] OK.
      - /support, /support/raise, /support/ticket/[id] all render.
      - Nurse Profile menu (testIDs): earnings, training-certifications, availability, kit-checklist, documents, edit-profile, help-support ALL navigate correctly.
      - /training, /training/[id], /certificates, /certificates/[id], /availability, /earnings, /nurse-visit/[id], /clinical/[id] all render.
      - Family/Nurse tabs (Home/Visits/Payments/Profile and Dashboard/Assignments/Kit/Profile) all render.
      
      MINOR observations (not blockers, just noting for main agent):
      1. The Family profile menu does NOT include a "Documents" row. The /documents route exists and works fine via direct nav (also reachable from booking/visit screens). Review request expected this row.
      2. The Nurse profile menu does NOT include a separate "Certificates" row. The combined "Training & Certifications" row routes only to /training. /certificates list & detail work via direct URL. If certs are part of the spec, add a row or surface it from /training.
      3. Login UI's "Continue" button could not be clicked by text-locator in the harness (the text "Continue" matched a static label first); this is a test-tooling artifact, not an app bug — direct navigation through subsequent screens worked perfectly and the URL did move from /role-select → /login when Family card was clicked.
      
      No code was modified during this read-only test pass. All four current_focus tasks marked working: true, needs_retesting: false. Two new audit tasks added (Family/Nurse profile nav + global smoke).
  - agent: "main"
    message: |
      Bundle bug fixed: store/index.ts was using ABHA_RECORDS / SUPPORT_TICKETS / TRAINING_COURSES /
      CERTIFICATES without importing them, breaking the entire app. Added imports + matching type
      imports. All 5 new deep-link screens render correctly via direct URL.
      
      Please test (Family role first, then Nurse role) — focus on:
      1. From Family Profile: tap each menu row → ABHA list, ABHA card detail, Edit Profile,
         Family members, Notifications, Privacy, Help & Support, Documents, Logout flow
      2. From Family Support: tap "Raise a ticket" → /support/raise; tap an existing ticket → /support/ticket/[id]
      3. From Family ABHA list: tap a card → /abha/[id]; tap "Link new record" → /abha/link
      4. From Family Visit detail: tap "Escalate" button → /escalation/[id] modal, choose severity, submit
      5. From Nurse Profile: tap each menu row → Training list, Training detail, Certificates list,
         Certificate detail, Availability, Documents, Help & Support, Edit Profile, Logout
      6. From Nurse Kit: header should show offline banner if offline; toggle items still works
      7. Confirm visual system unchanged (gradients, spacing, icons identical to prior approved build)
      8. Validate router.back() works on every new screen (no orphan stuck pages)
      
      Test on mobile viewport 390x844. Skip backend testing — frontend-only mock app.