# Security Audit & Implementation Walkthrough: Inquiry Form & Email Delivery

## 1. Overview
Implemented a fully functional inquiry booking system for the **"GET STARTED • BOOK CUT"** section of the FONS portfolio. The system provides resilient client-side and server-side validation, anti-spam mechanisms, safe HTML email generation, and server-side email dispatch via Resend to `shivam.workroom@gmail.com`.

## 2. Threat Model & Security Controls

| Threat / Vulnerability | Risk | Mitigation Implemented | Disposition |
| :--- | :--- | :--- | :--- |
| **API Key Exposure** | High | `RESEND_API_KEY` is exclusively read on the server in Next.js API routes (`/app/api/inquiries/route.ts`). Never prefixed with `NEXT_PUBLIC_` or bundled in client JS. | Passed |
| **HTML / Email Injection** | High | All user inputs are sanitized through `escapeHtml()` replacing `&`, `<`, `>`, `"`, `'` before string interpolation into the HTML email template. Plain text alternative included. | Passed |
| **Automated Bot Spam** | Medium | Hidden honeypot field (`company_website`) rejected if filled. Submission speed check rejects automated scripts submitting in <1.5s. | Passed |
| **Denial of Service / Flooding** | Medium | In-memory sliding-window IP rate limiter restricting submissions to max 5 requests per 10 minutes per IP. Payload size validated via Zod max length constraints. | Passed |
| **Duplicate Submissions** | Low | Client-side submission lock (`loading` flag disables submit button and form controls; duplicate clicks are blocked). | Passed |
| **Header Injection / Open Relay** | High | Recipient address (`INQUIRY_TO_EMAIL`) is locked to `shivam.workroom@gmail.com` on the server and cannot be manipulated or overridden by client payload. | Passed |

## 3. Environment Setup & Configuration
To enable live email dispatch in production:
- In your environment settings, define:
  - `RESEND_API_KEY`: Your API key from [resend.com](https://resend.com) (e.g. `re_...`).
  - `INQUIRY_TO_EMAIL`: `shivam.workroom@gmail.com` (already defaulted in code).
  - `INQUIRY_FROM_EMAIL`: Sender address verified in Resend (e.g., `FONS Studio <onboarding@resend.dev>` or `FONS Studio <inquiries@yourdomain.com>`).
- If `RESEND_API_KEY` is not yet configured, the system provides a helpful, graceful warning in the UI without crashing.
