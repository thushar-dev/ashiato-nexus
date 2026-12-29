# 01 — Product Specification

## Product vision
AEGIS ONE is a unified campus operations platform that connects visitor journeys, host approvals, security verification, laboratory compliance, asset accountability and administrative intelligence.

It is one product with five role-specific portals:
1. Visitor
2. Host / Faculty
3. Security Officer
4. Lab Manager
5. Administrator

## Core differentiators
### NextStep — guided visit journey
A state-driven assistant that tells each visitor the next valid action. Journey states may include:
- Registration submitted
- Host approval pending / approved / rejected
- Check-in required / completed
- Required safety checklist pending / completed
- Equipment issued / returned, when applicable
- Check-out required / completed

Only trusted backend events can advance the real journey. The UI must not let a visitor self-approve or bypass a required step.

### Universal Digital Passport
A single visit record and QR credential that links:
- Visitor identity and appointment
- Host and visit purpose
- Time-bounded access permissions
- Check-in and check-out events
- Required lab acknowledgements
- Assigned equipment, if any
- Visit status and history

QR codes should contain an opaque, revocable token, not personal data.

### Asset Health Passport
Each asset has:
- Unique asset ID and QR code
- Category, location, owner/custodian and availability
- Checkout / return history
- Condition check before issue and after return
- Optional photos and damage notes
- Maintenance events and service status
- Audit trail

Do not claim AI can conclusively diagnose physical damage from a photo. AI may help summarize a human-entered report; a designated staff member confirms the condition.

### AI Morning Briefing
A generated daily summary for administrators:
- Expected visitors and pending approvals
- Active visits and exceptions
- Overdue equipment and maintenance issues
- Lab checklist / compliance exceptions
- Recommended priority actions with links to the relevant records

The briefing must cite the underlying records / counts, show its generation time and distinguish facts from suggestions.

### Inclusive Experience
- English, Kannada and Hindi localization
- Voice-assisted form entry as an optional enhancement
- Manual entry always available
- Keyboard navigation, visible focus, readable contrast
- Large touch targets and reduced-motion support

## Portal features

### 1. Visitor portal
- Landing / visitor welcome
- New visit registration
- Appointment details and host selection
- Visit purpose and required fields
- Language selector
- Optional voice input
- Registration confirmation
- Digital Passport / QR pass
- NextStep journey timeline
- Required safety / lab checklist
- Assigned equipment summary
- Visit history and status
- Help / accessibility settings

### 2. Host / Faculty portal
- Host dashboard
- Pending visit requests
- Approve / reject with reason
- Upcoming appointments calendar
- Visitor details and visit purpose
- Active visitor list
- Notifications and reminders
- Visit history
- Lab / equipment request review where applicable

### 3. Security Officer portal
- Security dashboard
- QR scanner / manual pass lookup
- Validate pass status, date, time and permission
- Check-in and check-out
- Active visitors on campus
- Expired / revoked / invalid pass handling
- Escalation and incident notes
- Recent scan history
- Alert center

### 4. Lab Manager portal
- Lab overview and occupancy
- Equipment inventory
- Asset detail / Asset Health Passport
- Issue / checkout equipment
- Return equipment
- Before / after condition inspection
- Damage report and photo attachment
- Maintenance queue
- Safety checklist templates
- Visitor checklist completion
- Equipment availability and overdue list
- Lab activity and audit history

### 5. Administrator portal
- Executive overview
- AI Morning Briefing
- Campus Digital Twin / interactive campus map
- Visitor analytics
- Approval and visit analytics
- Asset inventory and utilization analytics
- Asset health / maintenance analytics
- Laboratory occupancy and compliance analytics
- Alerts and exceptions
- AI Compliance Copilot
- AI-generated operational reports
- Policy simulator (rule preview, never silently changes live policy)
- User / role management
- Audit logs
- System settings and integrations

## Analytics and visualizations
Use real API aggregates or clearly labeled seeded demo data:
- Visitors by day / week / month (line chart)
- Visit purpose distribution (donut chart)
- Approval turnaround time (bar chart)
- Check-in volume by hour (bar / area chart)
- Asset availability by category (stacked bar)
- Asset utilization trend (line chart)
- Condition outcomes (bar / donut)
- Maintenance queue by priority (bar chart)
- Lab occupancy over time (area chart)
- Checklist completion rate (progress / trend)
- Alert volume and resolution time (line chart)

Every chart needs a title, time range, units, empty state, loading state, accessible summary and data source label. Avoid decorative charts with fabricated numbers.

## Demo story
1. Visitor registers in Kannada or English.
2. Host approves the request.
3. Visitor receives a time-bound QR passport.
4. Security scans and checks the visitor in.
5. NextStep guides the visitor through a lab checklist.
6. Lab manager issues an asset and records its pre-use condition.
7. Return inspection records a changed condition and creates a maintenance review.
8. Administrator sees the exception in the dashboard and AI Morning Briefing.
9. AI Copilot explains the event using authorized, anonymized operational data.

[Documentation index](README.md) · [Next](02_INFORMATION_ARCHITECTURE.md)
