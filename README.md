# Olyss

Next.js App Router, React, TypeScript, Motion, CSS Modules, CSS custom properties, Canvas and SVG. Use Node 22.15 or a newer compatible LTS and npm. Run commands from the repository root.

```sh
npm ci
npm run dev
```

Open [the development site](http://localhost:3000). For a production preview, use the following commands.

```sh
npm run build
npm start -- -H 127.0.0.1 -p 3001
```

The [local production preview](http://127.0.0.1:3001) needs no credentials. Copy .env.example to .env.local to configure services, then rebuild. Leave the review flag off. Set SITE_ORIGIN to the public HTTPS origin without a path before building for publication. Unconfigured builds discourage indexing. Use a persistent Node server behind HTTPS. Do not expose the working directory through a static web server.

## Demos and navigation

Start at / or /modules. Use the core selector to switch between the five modules. The café journey starts in /modules/vision. Check-in and campaign permissions are fictional, independently editable settings. The order, analytics and channel previews stay local to this simulation. The original café pickup chain remains at /modules/vision?scenario=pickup. Use /modules/agents?scenario=unmatched to inspect staff review. Change the retail threshold at /?industry=retail#use-cases. The threshold carries into both the camera and automation demos. The call and sorting examples are under /modules/voice and /modules/physical-ai. Visit /products for Vision, Reception, Reach and Custom AI services. Dispatch stays accessible by its original link at /products/dispatch. The Reach concept uses fictional store data and sampled answers with local, reversible listing edits. The custom AI service page reuses the project enquiry form. Visit /privacy for data flows.

## Scenario data

The shared controls, log rail and demo layout live in src/panel.tsx and src/shell.tsx. The industry, call and workflow records live in src/industries-data.ts, src/calls.ts and src/flows.ts. The agent and physical examples live in src/agents.tsx and src/physical.tsx. src/metrics.ts reconciles the three simulated reporting periods. The calendar ends on a fictional Sunday on day 30. Camera views use stills with timed overlays. Recommendations use deterministic demo data. No business system, loyalty data or message delivery is connected to these demos.

Use the scenario IDs as query parameters to open an example directly, for example /modules/automation?scenario=documents and /modules/physical-ai?scenario=navigation. The old /products/counter URL redirects permanently to /products/vision. Old enquiry context values are translated to vision.

## Firebase enquiry inbox

Open [the local inbox](http://127.0.0.1:3001/admin) or visit `/admin` on the deployed site. There is no public sign-up. Both public forms save to `olyssEnquiries` in the default Firestore database. The inbox shows 25 submissions per page. Open a message to copy the sender's email or change the status to New, In progress or Resolved. Refresh returns to the newest submissions.

### Connect Firebase

1. In [Firebase Console](https://console.firebase.google.com/), select the project, enable Email/Password in Authentication and create the administrator under Users. Copy the exact UID. Never put the administrator password in source, environment variables or chat.
2. Create the default Cloud Firestore database in Native mode. For a new dedicated project, publish [firestore.rules](firestore.rules) under Firestore Database → Rules. For an existing database, merge the collection rule while preserving unrelated rules. Remove any [overlapping permissions](https://firebase.google.com/docs/firestore/security/rules-structure#overlapping_match_statements) that grant client access to this collection. Verify that both signed-in and anonymous client requests are denied.
3. Give a dedicated service account the minimum [Firestore IAM permissions](https://firebase.google.com/docs/firestore/security/iam) to create, list, read and update documents. The server uses [Firestore REST](https://firebase.google.com/docs/firestore/use-rest-api) with Google OAuth. Its IAM permissions are independent of Firestore client rules. Keep its JSON key in a private location outside the repository and public directory.
4. Set the following server settings in `.env.local` for development or in your deployment's environment. Get the project ID and Web API key from Firebase project settings. The key must work with the [Firebase Authentication API](https://firebase.google.com/docs/reference/rest/auth) from your server. Use an exact origin including the port locally. Use HTTPS for the live site.

```dotenv
SITE_ORIGIN=http://127.0.0.1:3001
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_WEB_API_KEY=your-web-api-key
GOOGLE_APPLICATION_CREDENTIALS=C:/private/olyss-service-account.json
```

5. If your host cannot mount a private file, use the complete JSON as a secret named `FIREBASE_SERVICE_ACCOUNT_JSON` in place of the file path. Never use a `NEXT_PUBLIC_` prefix. Rebuild and restart after setup. Configure the reverse proxy to overwrite X-Real-IP and rate-limit both public submissions and sign-in attempts. Keep passwords, cookies, tokens and message bodies out of logs.
6. In a private window confirm that `/api/admin` gives 401 while signed out. Sign in to `/admin` using the one authorized account. Check an approved test enquiry from each form in an isolated test project, update a status, refresh, and sign out. Keep optional delivery settings blank during the test. Agree on data retention and restrict project console access before accepting real enquiries.

The server validates the Firebase session and configured UID on every read or update. The HttpOnly cookie expires within one hour. Manage the administrator directly in Netlify. Keep the UID out of local dotenv files. A local preview without an injected UID keeps the inbox disabled.

Firebase storage uses the submission ID as a document ID. A successful save is required before the visitor sees confirmation. A retry with identical fields preserves any status changes. Email or webhook notifications are optional and run once in the background after creation. A failed notification leaves the message in the inbox. With all Firebase settings empty the previous email or webhook delivery mode remains available. With no destination configured, the public form offers a clipboard fallback.

### Netlify production

The Windows path in `GOOGLE_APPLICATION_CREDENTIALS` only works locally. The deployed function needs the service account JSON. From the configured Windows workspace, run `node scripts/netlify-env.cjs` to check the settings locally. Run `node scripts/netlify-env.cjs --copy` when ready to paste. This places the private production settings on the clipboard. Use a trusted machine with clipboard sync and history disabled.

1. In [Olyss environment variables](https://app.netlify.com/projects/olyss/configuration/env), set `FIREBASE_ADMIN_UID` directly to the exact Firebase Authentication UID for the authorized account. Use Production with Functions enabled. Keep the existing value if it already matches.
2. Manage `SITE_ORIGIN` directly in Netlify. Set it to the exact primary HTTPS address, including `www` when applicable. For example, use `https://www.olyss.ai` if that is the working primary domain. Enable Production, Builds and Functions. When this setting is blank, the app accepts Netlify's built-in `URL` for `https://www.olyss.ai`, `https://olyss.ai` or `https://olyss.netlify.app`. An invalid explicit setting disables the origin check's fallback. The old `olyss.netlify.app/admin` page redirects to the configured Olyss custom domain before login.
   For the three Firebase settings select **Add a variable → Import from a .env file**. The helper includes the project ID, web API key and `FIREBASE_SERVICE_ACCOUNT_JSON`. It omits the UID, origin and local paths. Choose Production and enable Functions. If your plan only supports All scopes, that includes Functions. Check the existing scopes after merging. Treat the service account as a secret. Clear the clipboard after importing.
3. [Trigger a new production deploy](https://app.netlify.com/projects/olyss/deploys). Settings are applied per deploy. See [Netlify's function environment guide](https://docs.netlify.com/build/functions/environment-variables/).
4. Visit `/admin` on the primary domain in a private window. A configured page with no session cookie opens the login form without requesting inbox data. A direct signed-out GET to `/api/admin` still returns 401. For a 503, look for `[admin-config]` in Netlify's function logs. It lists missing or invalid setting names without their values. The import helper deliberately excludes the origin and UID.

### Troubleshooting admin sign-in

Filter the Network panel by `/api/admin` and click Sign in once. A POST returning 401 means sign-in or authorization failed. An origin mismatch is a 403. After POST 200 check the next GET. A 401 at that point means the session cookie was missing or rejected. Firebase session checks run before Firestore reads.

The optional `node scripts/check-admin.cjs` diagnostic requires the host to supply `FIREBASE_ADMIN_UID` through the process environment. It skips the lookup when the variable is absent. It uses local credentials for a read-only check and cannot inspect Netlify's deployed variables.

After deploying the current code, retry once and find the matching `[admin-auth]` line in Netlify function logs. Share only the category. Keep full request bodies, tokens, environment files and passwords private.

| Server log | Check |
| --- | --- |
| `sign-in/INVALID_LOGIN_CREDENTIALS` | Confirm the intended Firebase account and web API key belong to the same project. |
| `ADMIN_UID_MISMATCH` | Compare the account UID with the value in the active production deploy. |
| `TOKEN_PROJECT_MISMATCH` | Compare the project ID with the project that issued the web API key. |
| `lookup/INVALID_ID_TOKEN` | Firebase rejected the session token during account lookup. Check the project configuration and token revocation. |
| `MFA_REQUIRED` | The account requires a second factor. The current form cannot complete that challenge. |
| `TOKEN_EXPIRED_OR_REVOKED` | Check for a recent password reset, token revocation or clock discrepancy. |

## Optional notifications

Both the Contact and Custom AI services forms use `/api/enquiries`. The destination for direct email is fixed in `src/app/api/enquiries/route.ts`. Configure the following server environment variables for automatic email delivery and restart the server.

- Set `SITE_ORIGIN` to the public HTTPS origin, including the scheme and excluding paths.
- Set `ENQUIRY_FROM_EMAIL` to a plain sender address on a [domain verified with Resend](https://resend.com/docs/dashboard/domains/introduction).
- Set `RESEND_API_KEY` to a sending key in the hosting provider's secret settings. Keep credentials out of the repository and browser.

Setting the sender selects email delivery. The visitor's contact email is in the plain-text body. A successful [Resend response](https://resend.com/docs/api-reference/emails/send-email) must contain a message ID. Provider acceptance does not guarantee inbox placement. The same submission ID is reused for retries, subject to Resend's 24-hour deduplication window. With Firebase disabled, the website keeps no separate database copy.

### Alternative webhook

Leave `ENQUIRY_FROM_EMAIL` unset to use the existing webhook. The webhook receives the notification in place of email.

Set ENQUIRY_WEBHOOK_URL to a fixed HTTPS receiver and ENQUIRY_WEBHOOK_SECRET to a shared secret. The receiver gets a JSON POST containing id, name, email, company, context and message. Verify X-Olyss-Signature as HMAC-SHA256 in lowercase hex over the exact UTF-8 body. The receiver must persist the Idempotency-Key with its accepted submission, reject conflicting reuse and return a 2xx response for an accepted delivery or the same accepted retry. A 2xx is interpreted as acceptance. The app blocks concurrent duplicate IDs within the process. Failures preserve the message and ID for retry. Missing configuration offers a clipboard fallback.

The app enforces request size, same origin, schema validation and process-local throttles. Both validation paths use the Zod runtime bundled with the pinned Next release. Recheck that internal import when upgrading Next. Configure a trusted proxy to overwrite X-Real-IP and apply shared throttles across replicas. The application hashes the key with a temporary secret. With no forwarded IP, callers share a local bucket. Configure the receiver, retention, privacy contact and processor disclosures before accepting live data. Do not put secrets in public variables.

## Optional voice

With VOICE_DEMO_ENABLED=false, no mic permission is requested. To enable a supervised test, configure SITE_ORIGIN, OPENAI_API_KEY and VOICE_MODEL with an available Realtime model, and set VOICE_DEMO_ENABLED=true. The browser asks for confirmation before audio capture. The server accepts only audio SDP negotiation and posts instructions from the selected fictional scenario in src/calls.ts and empty tool list through the [OpenAI unified WebRTC interface](https://developers.openai.com/api/docs/guides/voice-webrtc?voice-api=realtime). The browser receives the answer and connects directly to OpenAI. The app does not persist call content. The UI ends the call at 90 seconds. The Node process also schedules a [provider hangup](https://developers.openai.com/api/reference/resources/realtime/subresources/calls/methods/hangup) using the returned call ID. The server reserves up to three slots for the full window. Timers and concurrency limits assume a long-lived single process. Use shared quotas and durable expiry for distributed or serverless deployment. Review provider data handling and call costs before activation. The sample player uses only local browser speech voices.

## Verification

```sh
node qa/review.mjs --check
npm run typecheck
npm run lint
npm test
npx playwright install chromium firefox webkit
npm run test:browser
npm run test:sizes
npm run test:scenarios
npm run test:catalogue
npm run test:admin
node tests/playback.mjs
npm run test:captures
node tests/preview.mjs
node tests/performance.mjs
node tests/accessibility.mjs
```

The browser scripts target an isolated, unconfigured loopback production preview on port 3001. TEST_URL overrides this. Set BROWSER_PATH for an installed executable and ENGINE to firefox or webkit for the interaction suite. The form test intercepts success and error responses. Run tests/preview.mjs only on a credential-free instance. It posts synthetic cases to the local validation handler. Allow the one-minute limiter to clear before repeating. The performance script uses Chromium.

The refined captures are in qa/_refined. The original kit checks still expect the earlier pickup examples, including the old Counter page, so treat those results as a historical comparison. To compare real states with the kit, run the development server in a separate terminal with NEXT_PUBLIC_OLYSS_REVIEW=1. In PowerShell use the following commands.

```powershell
$env:NEXT_PUBLIC_OLYSS_REVIEW='1'
npm run dev -- -H 127.0.0.1
```

```powershell
node qa/review.mjs http://127.0.0.1:3000
```

Set CHROMIUM_PATH if needed. Open qa/_captures/index.html for the overlays. Review flags are ignored in production. See [the asset ledger](ASSETS.md) and [verification notes](REVIEW.md).
