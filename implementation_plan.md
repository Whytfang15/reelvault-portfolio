# Implementation Plan: Functional "Get Started • Book Cut" Inquiry Form

Make the existing inquiry form on the FONS portfolio fully functional by adding client-side and server-side validation, spam protection, and real email delivery to `shivam.workroom@gmail.com` via Resend, with graceful error handling and secret protection.

## Proposed Changes

### Backend
- **Create `/app/api/inquiries/route.ts`**:
  - Accept POST request with form fields: `name`, `email`, `projectType`, `budget`, `videoLink`, `message`, `honeypot`, `elapsedTime`.
  - Server-side validation using Zod for type-safety and length constraints.
  - Honeypot check and minimum submission time check (bot protection).
  - In-memory rate limiting per client IP (max 5 requests per 10 minutes).
  - HTML sanitization / escaping for all user inputs before rendering email.
  - Send email via Resend SDK to `shivam.workroom@gmail.com` with `reply_to` set to applicant's email.
  - Detailed error reporting (e.g. missing `RESEND_API_KEY`, provider rejection, invalid inputs).

### Configuration & Environment
- **`.env.example`**:
  - Declared `RESEND_API_KEY`, `INQUIRY_TO_EMAIL`, `INQUIRY_FROM_EMAIL`.

### Frontend
- **Update `components/contact-section.tsx`**:
  - Add client-side validation for all fields (valid email regex, valid URL for optional reference link, required fields).
  - Add honeypot field (hidden visually and from screen readers).
  - Add form timer ref to calculate `elapsedTime`.
  - Accessible form markup: connect `label` with `id`, add `aria-invalid` and inline error text for fields.
  - State management for `loading`, `error`, `submitted`, `fieldErrors`.
  - Disable submit button during `loading` to prevent double submission.
  - Show clear error banner with retry option if submission fails.
  - Show success confirmation screen only after backend confirms 200 OK.
  - Preserve all existing styling, typography, brand identity, and direct email card.

## Verification Plan

### Security Verification
- **Security Scan**: Inspect all newly created and modified files for common CWE vulnerabilities (XSS, injection, exposed secrets, missing auth boundaries). Resolve any detected issues immediately.
- **Security Audit**: Audit the implementation against the component's threat model (`## Security Threat Model`). Document all findings, dispositions, and remediations in `walkthrough.md`.

### Functional Tests
- Test valid form submission payload via `/api/inquiries`.
- Test validation failures (missing required fields, malformed email, malformed URL).
- Test spam protections (honeypot triggering, rapid bot submissions).
- Test unconfigured API key behavior (returns informative error, does not crash).
- Test duplicate click prevention and loading state on client.
