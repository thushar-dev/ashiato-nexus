# GATESYNC — HYPERION 2026 Demo Walkthrough & Presentation Script

**Problem Statement:** PS 1.2 — Zero-Friction Digital Visitor, Asset & Lab Compliance System  
**Promise:** *One Identity. One Guided Visit. Connected Assets. Traceable Compliance.*

---

## Pre-Demo Reset (Optional)
To restore the database to its clean initial seeded state before presenting:
- Click **Reset Demo** on `/admin`, **or**
- Call `POST http://127.0.0.1:8000/api/v1/admin/reset-demo` with an Admin JWT.

---

## 9-Step Live Demo Story

1. **Landing & Role Entry (`/`):**
   - Highlight the institutional palette (warm ivory, slate, deep blue, restrained teal) and the 5 role-specific portals.
2. **Multilingual Visitor Registration (`/visitor/register`):**
   - Switch the language selector to **ಕನ್ನಡ (Kannada)** or **हिन्दी (Hindi)**, fill in a visitor request, and submit (`POST /api/v1/visits`).
3. **Host Approval & Opaque Pass Issuance (`/host/requests`):**
   - Open the Approval Inbox, select the pending request, and click **Approve Visit & Issue Pass** (`POST /api/v1/visits/{id}/approve`).
   - Show the generated opaque token (`GS-OPQ-...`)—zero PII inside the QR payload.
4. **Universal Digital Passport (`/visitor/pass/:id`):**
   - Display the scannable SVG QR code, authorized zone, and validity window.
5. **Security Gate Verification & Anomaly Detection (`/security/scan`):**
   - Click **Simulate EXPIRED Pass** (`GS-OPQ-63011`) to show `Credential State: EXPIRED` and automatic anomaly alert creation.
   - Verify the newly approved `GS-OPQ-...` pass (`VALID`) and click **Record Check-In**.
6. **NextStep Journey & Lab Safety Checklist (`/visitor/journey/:id` & `/visitor/checklist/:id`):**
   - Show the backend-driven NextStep timeline advancing after check-in, then acknowledge the mandatory lab safety checklist.
7. **Asset Health Passport — Issue & Damaged Return (`/lab/checkout` → `/lab/inspections/:assetId`):**
   - Issue an available asset (e.g. `AST-318`) with a pre-use `Good` inspection.
   - Record an after-return inspection as **`Damaged`** to show automatic `MaintenanceTicket` and `Critical` alert creation.
8. **Executive Analytics & 2D Campus Digital Twin (`/admin` & `/admin/campus`):**
   - Switch between `TODAY` / `7D` / `30D` on `/admin` charts and click zones on the 2D Campus Digital Twin (`/admin/campus`) to drill down into alerts/assets.
9. **AI Morning Briefing & Compliance Copilot (`/admin/briefing` & `/admin/copilot`):**
   - Show the Morning Briefing with verified backend facts + advisory recommendations.
   - Ask the Copilot *"Which laboratory assets are overdue or in maintenance?"* (cites live DB records) and optionally test the prompt-injection guardrail.

[Documentation index](README.md)
