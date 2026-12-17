# Olyss session handoff

Saved 16 December 2026 in `D:\Olyss`. Resume with live Firebase verification for the existing enquiry inbox. The site is built. Preserve the approved design and existing components.

## Where we stopped

- The owner supplied the Firebase web configuration, admin UID and service account for project `olyss-92f67`. They are configured locally. The key matched the project and passed a local RSA signing test. Do not ask for the credentials again or paste them into logs, documentation or chat.
- The private server configuration is in ignored `.env.local` and `.env.development.local`. The service account was moved from the project root to ignored `.secrets/firebase-admin.json`. Keep it out of public files and source control.
- The sign-in page worked at [development](http://localhost:3000/admin) and [production preview](http://127.0.0.1:3001/admin). Both returned HTTP 401 with no inbox data when signed out. Use these exact origins for the local forms. Check which processes are running before restarting anything. See [README](README.md) for startup commands.
- **Live Firebase access is unverified.** The workspace denied outbound Google OAuth and Firebase Auth project requests with `EACCES`. The read-only check stopped before reaching Firestore. No real sign-in, live enquiry, notification, rules deployment or public deployment was confirmed.

## Resume here

1. From a network-enabled runtime, check Google OAuth access and confirm that the default Firestore database is reachable with the configured service account. Use a read-only check without printing tokens or customer data. Verify Email/Password authentication is enabled and the configured UID belongs to the intended account.
2. Review the deployed Firestore rules against [firestore.rules](firestore.rules). Direct client access to `olyssEnquiries` should be denied. Check for overlapping grants and preserve unrelated rules. See [Firebase setup](README.md#firebase-enquiry-inbox).
3. Verify a real admin sign-in privately. Check that only the intended account can see the inbox. In an isolated test project or with approval for live test data, submit a fictional enquiry from each form, change a status, refresh, then sign out and verify access is denied. Keep outbound notifications disabled for testing.
4. Record the outcomes and remaining blockers. Before deployment, set the exact public HTTPS origin and configure server secrets on the host. Local settings do not transfer automatically.

## Implementation and checks

- `/contact` and `/products/services` share `src/app/contact/form.tsx` and `src/app/api/enquiries/route.ts`. Firestore uses the submission UUID to prevent duplicate records. Optional email or webhook delivery follows a successful new save. Email delivery was not activated.
- `src/app/admin`, `src/app/api/admin/route.ts`, `src/server/admin-auth.ts` and `src/server/firestore.ts` implement the inbox. Server-side Firebase REST calls, a single allowed UID and an HttpOnly session cookie protect reads and status updates. The inbox supports paging, copying email, New, In progress and Resolved, plus cross-tab logout.
- Production build, TypeScript, 12 automated tests and browser checks passed. Admin layouts were checked at 1440, 390 and 320 pixels. The local integration test passed both forms, status persistence and sign-out with simulated Google responses. These checks do not establish cloud connectivity.
- Offline checks include `npm test`, `npm run test:admin` and the local production-build harness `node qa/_admin/integration.cjs`. For Playwright, set `BROWSER_PATH` to the installed Chrome executable if needed. Use `tests/preview.mjs` only on a credential-free instance because it submits test data.

## Website context

Olyss is positioned as an AI engineering company across Vision, Voice, Agents, Automation and Physical AI. Keep the interactive scenarios, themed selectors, blue glass core, waveform, activity logs, responsive layouts and Swiss typography. The product catalogue features Vision, Reception (voice), Reach for AI search visibility, and Custom AI services. Preserve legacy links. The original brief and references were reviewed earlier. See [the build brief](OLYSS_CODEX_BUILD.md), [visual review](REVIEW.md) and [asset notes](ASSETS.md). Later product and demo refinements supersede the original pickup-focused examples.
