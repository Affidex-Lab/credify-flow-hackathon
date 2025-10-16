# Release: Vendor Waitlist, Pilot Onboarding, and Vendor Password Auth

Date: 2025-10-16

## Summary
This release adds a vendor waitlist flow for the Singapore and Dubai launch, enables admin-created pilot vendors with auto-generated passwords (emailed to vendors), and switches vendor authentication to email + password with a first‑login password change. The previous “Become a Vendor – $10” CTA is hidden and replaced by a “Join the Waitlist” call-to-action.

## Frontend
- Hide “Become a Vendor – $10” CTA; add “Join the Waitlist” CTA on Home
  - Home: `src/pages/HomePage.tsx` (legacy CTA kept but visually hidden)
- New pages and routes
  - `src/pages/VendorWaitlist.tsx` — `/vendor-waitlist`
  - `src/pages/VendorLogin.tsx` — now requires email + password
  - `src/pages/VendorChangePassword.tsx` — `/vendor-change-password` for first‑login change
  - Routes wired in `src/App.tsx`

## Backend
- Models
  - `backend/src/models/VendorWaitlist.ts` — name, email, businessName, businessType, country (Singapore | Dubai)
  - `backend/src/models/Vendor.ts` — add `passwordHash`, `mustChangePassword`
- APIs
  - Waitlist
    - `POST /api/waitlist/vendors` — store waitlist entries
    - `GET  /api/waitlist/vendors` — list entries (for admin tooling)
  - Vendors
    - `POST /api/vendors/create-pilot` — create or update vendor (from `waitlistId` or direct fields), auto‑generates temporary password, emails credentials, sets `mustChangePassword=true`
    - `POST /api/vendors/login` — email + password login; returns `mustChangePassword`
    - `POST /api/vendors/change-password` — change password and clear `mustChangePassword`
- Email
  - `backend/src/services/email.ts` — adds `sendVendorCredentialsEmail` and uses `APP_BASE_URL` (default `https://credifymarket.xyz`) for login links
- Dependency
  - Add `bcryptjs` for password hashing

## Environment variables
Set these in the backend runtime (Render/Netlify Functions/Server):
```
MONGODB_URI=...
CORS_ORIGIN=https://credifymarket.xyz,https://credifymarketmvp.netlify.app
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM=Credify <no-reply@credifymarket.xyz>
APP_BASE_URL=https://credifymarket.xyz
```

## Admin operations
- Create a pilot vendor from a waitlist entry:
```
POST /api/vendors/create-pilot
{
  "waitlistId": "<mongo_id>"
}
```
- Or create directly:
```
POST /api/vendors/create-pilot
{
  "name": "Vendor Owner",
  "email": "owner@example.com",
  "businessName": "Store Name"
}
```
The system emails temporary credentials and requires password change at first login.

## Test checklist (cURL)
- Submit waitlist:
```
curl -s -X POST "$BACKEND/api/waitlist/vendors" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test","email":"test@example.com","businessName":"TestCo","businessType":"Refurbished Electronics","country":"Singapore"}'
```
- Create pilot:
```
curl -s -X POST "$BACKEND/api/vendors/create-pilot" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test","email":"test@example.com","businessName":"TestCo"}'
```
- Login:
```
curl -s -X POST "$BACKEND/api/vendors/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@example.com","password":"<temp_from_email>"}'
```
- Change password:
```
curl -s -X POST "$BACKEND/api/vendors/change-password" \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@example.com","currentPassword":"<temp>","newPassword":"NewStrongPass123"}'
```

## Notes
- Old self-registration page remains accessible but is not promoted.
- Email links default to `https://credifymarket.xyz` unless `APP_BASE_URL` is set.
- Keep categories and observability minimal for launch; we can add Admin UI for one‑click “Create Pilot Vendor” next.
