# 02 — Information Architecture and Page Routes

Use React Router (or an equivalent router) to create independently addressable pages. The product is not required to be implemented as dozens of standalone HTML files. Each route should resolve directly on refresh and have its own page component. Configure the web server to serve the SPA entry for all app routes.

## Public / shared routes
| Route | Page |
|---|---|
| `/` | Product landing / role entry |
| `/login` | Sign in |
| `/unauthorized` | Access denied |
| `/help` | Help and accessibility |
| `/privacy` | Privacy notice |

## Visitor routes
| Route | Page |
|---|---|
| `/visitor` | Visitor home |
| `/visitor/register` | Visit registration |
| `/visitor/confirmation/:id` | Registration confirmation |
| `/visitor/pass/:id` | Digital Passport |
| `/visitor/journey/:id` | NextStep journey |
| `/visitor/checklist/:id` | Safety / lab checklist |
| `/visitor/history` | Visit history |
| `/visitor/settings` | Language and accessibility |

## Host routes
| Route | Page |
|---|---|
| `/host` | Host dashboard |
| `/host/requests` | Approval inbox |
| `/host/requests/:id` | Request detail |
| `/host/calendar` | Appointment calendar |
| `/host/visitors` | Active visitors |
| `/host/history` | Visit history |
| `/host/notifications` | Notifications |

## Security routes
| Route | Page |
|---|---|
| `/security` | Security dashboard |
| `/security/scan` | QR scanner |
| `/security/verify/:token` | Pass verification result |
| `/security/active-visitors` | Active visitors |
| `/security/incidents` | Incident / exception log |
| `/security/history` | Scan history |

## Lab manager routes
| Route | Page |
|---|---|
| `/lab` | Lab overview |
| `/lab/equipment` | Inventory |
| `/lab/equipment/:assetId` | Asset detail / Health Passport |
| `/lab/checkout` | Issue equipment |
| `/lab/returns` | Return queue |
| `/lab/inspections/:assetId` | Condition inspection |
| `/lab/maintenance` | Maintenance queue |
| `/lab/checklists` | Checklist templates |
| `/lab/activity` | Lab activity |

## Administrator routes
| Route | Page |
|---|---|
| `/admin` | Executive overview |
| `/admin/briefing` | AI Morning Briefing |
| `/admin/campus` | Campus Digital Twin |
| `/admin/visitors` | Visitor management |
| `/admin/approvals` | Approval analytics |
| `/admin/assets` | Asset analytics |
| `/admin/labs` | Laboratory analytics |
| `/admin/alerts` | Alerts and exceptions |
| `/admin/copilot` | AI Compliance Copilot |
| `/admin/reports` | Reports |
| `/admin/policies` | Policy simulator |
| `/admin/users` | User and role management |
| `/admin/audit` | Audit logs |
| `/admin/settings` | Settings / integrations |

## Navigation rules
- Show only the current user's permitted portal and actions.
- Use a role-aware sidebar on desktop and compact bottom navigation / drawer on mobile.
- Include breadcrumbs on nested pages.
- Keep global search, notifications and profile controls in the shared application shell.
- Preserve direct deep links and browser back/forward behavior.
- Add useful empty, loading, error and permission-denied states to every data page.

[Previous](01_PRODUCT_SPEC.md) · [Documentation index](README.md) · [Next](03_DESIGN_SYSTEM.md)
