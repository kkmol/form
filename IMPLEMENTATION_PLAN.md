# HL Forms framework — Vite + S3 implementation plan

> Proof of concept for migrating ~170 paper/PDF forms into a single digital onboarding
> framework. Deployed as a static site on S3 + CloudFront. API layer on Lambda.

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Build | Vite 5 | Fast HMR, native ESM, multi-entry rollup for the embed script |
| UI | React 18 + TypeScript | Already JSX-based; TS gives form schema type-safety |
| Routing | React Router v6 (HashRouter) | Pure S3 — no server to rewrite `/*` to `index.html`; hash routes just work |
| Forms | React Hook Form + Zod | RHF for perf (uncontrolled); Zod for schema-driven validation shared with the API |
| Accessibility | Radix UI primitives | Headless; ships correct ARIA, focus traps, and keyboard nav for the hard bits (Select, Dialog, Checkbox) |
| Styling | CSS Modules + existing `tokens.css` | Scoped styles without a new paradigm; tokens are already solid |
| Server state | TanStack Query | Draft saves, submission, and presigned uploads all need loading/error states |

---

## Project structure

```
form/
├── index.html                   # Vite entry — hub page
├── vite.config.ts
├── src/
│   ├── main.tsx                 # Router root + QueryClientProvider
│   ├── pages/
│   │   ├── Hub.tsx              # "/" — the landing page
│   │   ├── Form.tsx             # "/:formId" — generic form shell
│   │   ├── ComponentLibrary.tsx # "/components"
│   │   └── EmbedDemo.tsx        # "/embed"
│   ├── components/
│   │   ├── fields/              # One file per field type
│   │   │   ├── TextField.tsx
│   │   │   ├── CurrencyField.tsx
│   │   │   ├── DateOfBirthField.tsx
│   │   │   ├── NINumberField.tsx
│   │   │   ├── SortCodeField.tsx
│   │   │   ├── AddressField.tsx
│   │   │   ├── SelectField.tsx
│   │   │   ├── RadioGroupField.tsx
│   │   │   ├── CheckboxField.tsx
│   │   │   ├── SignatureField.tsx
│   │   │   ├── FileUploadField.tsx
│   │   │   └── LegalCopyBlock.tsx
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── ProgressRail.tsx
│   │   │   ├── StepHeader.tsx
│   │   │   ├── InlineError.tsx
│   │   │   ├── Callout.tsx
│   │   │   └── RecapSection.tsx
│   │   └── layout/
│   │       ├── FormShell.tsx    # Header, progress, form area, sticky footer
│   │       └── AppHeader.tsx
│   ├── schemas/
│   │   ├── shared.ts            # Zod: niNumber(), sortCode(), ukPostcode()
│   │   └── lisa-transfer.ts     # Per-step Zod schemas for the LISA form
│   ├── forms/
│   │   └── lisa-transfer/
│   │       ├── schema.ts        # Field config (label, type, conditions, copy)
│   │       ├── steps.ts         # Step order + which fields appear per step
│   │       └── demo-data.ts     # Autofill scenarios
│   ├── hooks/
│   │   ├── useFormDraft.ts      # Persist/restore draft via API + localStorage fallback
│   │   ├── useFormStep.ts       # Step navigation, focus management
│   │   └── useConditionals.ts   # Evaluate which fields/steps are visible
│   ├── lib/
│   │   └── api.ts               # Typed API client (fetch wrapper)
│   └── styles/
│       ├── tokens.css
│       └── components.css
└── embed/
    ├── launcher.ts              # Separate Vite entry — self-contained IIFE
    └── launcher.css
```

---

## Routing

Use `HashRouter`. Every URL looks like `https://forms.hl.co.uk/#/lisa-transfer`. No
CloudFront rule needed — S3 serves `index.html` once and the hash handles the rest.

```
/#/                    Hub
/#/form/lisa-transfer  The worked form
/#/components          Component library
/#/embed               Embed demo
```

`Form.tsx` reads `:formId` from the URL, imports the matching schema/steps config, and
renders the same `FormShell`. Adding form #2 means dropping a new file into `src/forms/`
— no new routes, no new page components.

---

## The embed script

The launcher (`embed/launcher.ts`) is a **separate Vite entry** that builds to a single
self-contained IIFE (`hl-form-launcher.js`). It injects its own minimal CSS, creates the
button, and either opens an `<iframe>` modal or `window.location`s to the full page.

```ts
// vite.config.ts
build: {
  rollupOptions: {
    input: {
      main: 'index.html',
      launcher: 'embed/launcher.ts',
    },
    output: {
      entryFileNames: (chunk) =>
        chunk.name === 'launcher' ? 'hl-form-launcher.js' : 'assets/[name]-[hash].js',
    },
  },
}
```

The launcher stays under ~8 KB and never imports React.

---

## API design

The static site handles rendering. A thin HTTP API handles persistence and submission.
All endpoints live behind `https://api.hl.co.uk/forms/v1/`.

### Endpoints

```
POST   /drafts                   Create a new draft session
GET    /drafts/:draftId          Load a saved draft
PATCH  /drafts/:draftId          Auto-save draft state
DELETE /drafts/:draftId          Clean up after submission

POST   /submit/:formId           Final submission

POST   /uploads/presign          Get a presigned S3 URL for file uploads
```

### `POST /drafts`

Creates a new draft session. Returns a `draftId` and an opaque `resumeToken`.

**Request:**
```json
{ "formId": "lisa-transfer", "email": "user@example.com" }
```

**Response:**
```json
{
  "draftId": "d_abc123",
  "resumeToken": "eyJhbG...",
  "resumeUrl": "https://forms.hl.co.uk/#/form/lisa-transfer?draft=d_abc123&token=eyJhbG..."
}
```

The resume URL is emailed to the user. The token is never stored in localStorage — it
lives in the URL only. See security notes below for token-in-URL caveats.

### `GET /drafts/:draftId` + `PATCH /drafts/:draftId`

Requires `Authorization: Bearer <resumeToken>`. Returns or replaces the draft payload —
a JSON blob of the form state keyed by field ID.

Auto-save fires `PATCH` on a 2-second debounce after any field change. The client falls
back to `localStorage` if the API is unavailable.

### `DELETE /drafts/:draftId`

Called after successful submission — cleans up the session.

### `POST /submit/:formId`

Final submission. Validates the full payload server-side using the same Zod schema.

**Success response:**
```json
{ "referenceId": "REF-2026-0001", "confirmedAt": "2026-06-02T10:00:00Z" }
```

**Validation error (422):**
```json
{
  "errors": {
    "niNumber": "National Insurance number is not valid",
    "transferAmount": "Amount must be a positive number"
  }
}
```

### `POST /uploads/presign`

Returns a presigned S3 URL. The browser PUT goes directly to S3 — never through the API.

**Request:**
```json
{ "draftId": "d_abc123", "filename": "cover-letter.pdf", "contentType": "application/pdf" }
```

**Response:**
```json
{
  "uploadUrl": "https://hl-form-uploads.s3.eu-west-2.amazonaws.com/...",
  "fileKey": "drafts/d_abc123/cover-letter.pdf"
}
```

The `fileKey` is stored in the draft payload and referenced in the final submission.

### Infrastructure

```
S3 bucket (static assets)  →  CloudFront (CDN, HTTPS, custom domain)
API Gateway + Lambda        →  DynamoDB (drafts) + S3 (uploads bucket)
SES                         →  save-and-resume emails
```

---

## Validation architecture

Single source of truth: **Zod schemas in `src/schemas/`**.

The same schemas run on the client and on the Lambda. No divergence — share via a
monorepo package (`@hl-forms/schemas`) rather than duplicating.

```ts
// src/schemas/shared.ts
export const niNumber = () =>
  z.string().regex(/^[A-Z]{2}\d{6}[A-D]$/i, 'Enter a valid National Insurance number');

export const ukSortCode = () =>
  z.string().regex(/^\d{2}-\d{2}-\d{2}$/, 'Enter a sort code in the format 00-00-00');
```

```ts
// src/schemas/lisa-transfer.ts — per step, so only visible fields are validated
export const step1Schema = z.object({
  title: z.string().min(1, 'Select a title'),
  firstName: z.string().min(1, 'Enter your first name'),
  lastName: z.string().min(1, 'Enter your last name'),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date of birth'),
  niNumber: niNumber(),
});
```

React Hook Form's `resolver: zodResolver(stepSchema)` wires these to the form.

---

## Accessibility — non-negotiables

**Focus management between steps.** Move focus to the step heading on transition — not
the first field, which is disorienting:

```ts
// useFormStep.ts
const stepHeadingRef = useRef<HTMLHeadingElement>(null);
const goToStep = (n: number) => {
  setStep(n);
  requestAnimationFrame(() => stepHeadingRef.current?.focus());
};
```

**Live error announcements.** A single `role="status"` region announces summary errors on
submit attempt:

```html
<div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
  {submitAttempted && errorCount > 0 && `${errorCount} errors. Please review your answers.`}
</div>
```

**Inline errors are linked.** Every field has `aria-describedby` pointing at its error
and hint text IDs. Never rely on proximity or colour alone.

**Radix for complex components.** Use `Radix Select` for custom-styled dropdowns,
`Radix Dialog` for the embed modal — both ship correct ARIA and keyboard nav by default.

**Keyboard-navigable progress rail.** Step indicators are `<button>` elements. Completed
steps enabled; future steps `disabled`.

**No colour-only validation.** Error borders are always paired with an icon and text.

---

## S3 deployment pipeline

```yaml
# .github/workflows/deploy.yml
- run: npm run build          # outputs to dist/
- run: aws s3 sync dist/ s3://hl-forms-poc/ --delete
- run: aws cloudfront create-invalidation --paths "/*"
```

`vite build` produces:

```
dist/
  index.html                      # Cache-Control: no-cache
  assets/main-[hash].js           # Cache-Control: max-age=31536000, immutable
  assets/main-[hash].css          # Cache-Control: max-age=31536000, immutable
  hl-form-launcher.js             # Cache-Control: no-cache (no hash — stable filename)
  styles/tokens.css
```

---

## Phased build order

1. **Tokens + base styles** — port `tokens.css`, configure CSS Modules
2. **Field components** — each type with RHF `Controller`, all states, full a11y attributes; verify in the Component Library page
3. **Form engine** — `useFormStep`, `useConditionals`, `useFormDraft` hooks against an in-memory mock
4. **LISA Transfer form** — schema + steps config rendered through the engine
5. **API** — Lambda + DynamoDB; swap the mock client in `api.ts`
6. **Embed launcher** — separate Vite entry
7. **Deployment** — S3 + CloudFront + GitHub Actions

Each phase is independently shippable. The form works offline (localStorage fallback)
until Phase 5 lands.

---

## Known issues and security vulnerabilities

### 1. Resume token exposed in the URL

**Severity: Medium**

The `resumeToken` appears as a query parameter (`?token=...`). Query parameters are
recorded in:
- Server and CDN access logs (CloudFront, S3)
- Browser history
- Referrer headers if the page contains any external resource (analytics, fonts, etc.)

**Mitigations:**
- Set `Referrer-Policy: no-referrer` in CloudFront response headers.
- Make tokens short-lived (e.g. 7-day TTL).
- Consider exchanging the URL token for a `HttpOnly` session cookie on first load
  via a Lambda@Edge function, then stripping it from the URL. The token in the URL
  becomes a one-time nonce rather than a persistent credential.
- Never log query parameters in API Gateway access logs.

---

### 2. Sensitive data in localStorage

**Severity: High for production, acceptable for POC**

The localStorage fallback for offline save/resume persists NI numbers, sort codes, and
bank account details in plaintext. localStorage is readable by any JavaScript on the
same origin — including third-party scripts (analytics, chat widgets, etc.).

**Mitigations:**
- For the POC: document this clearly and disable the fallback on a production build
  (`process.env.NODE_ENV === 'production'`).
- For production: either remove the fallback entirely (require network for save/resume),
  or encrypt the payload with a key derived from the user's session token before writing
  to localStorage.
- Audit what third-party scripts are loaded on the same origin.

---

### 3. Presigned upload URL abuse

**Severity: Medium**

Anyone who intercepts a presigned URL has a window to upload arbitrary content to your S3
bucket.

**Mitigations:**
- Set a short expiry on presigned URLs (15 minutes is enough for a typical upload).
- Enforce content-type and max file size as conditions in the presigned URL policy — S3
  will reject uploads that don't match.
- Restrict accepted content types to what the form actually needs (PDF, JPG, PNG).
- Validate that the `draftId` in the presign request belongs to the authenticated token
  before issuing the URL.
- Set up an S3 event trigger to scan uploaded files with an antivirus Lambda before they
  are ever referenced in a submission. Never serve user-uploaded files to other users
  without scanning first.
- Use a separate S3 bucket for uploads with no public access — serve via presigned GET
  URLs only.

---

### 4. No server-side re-validation on submission

**Severity: High**

Client-side Zod validation can be bypassed (disable JavaScript, intercept the request,
use curl). The Lambda must run the full Zod schema against the submitted payload
regardless of what the client says it validated.

This is mentioned in the plan but worth being explicit: the Lambda should treat all
submitted data as untrusted. Returning a 422 with structured field errors is the correct
behaviour — the client knows how to render them.

---

### 5. CORS configuration on the uploads S3 bucket

**Severity: Medium**

An overly permissive CORS policy on the uploads bucket would allow any website to
initiate uploads. The CORS configuration must restrict `AllowedOrigins` to your actual
domain.

```json
{
  "CORSRules": [{
    "AllowedOrigins": ["https://forms.hl.co.uk"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["Content-Type"],
    "MaxAgeSeconds": 3600
  }]
}
```

---

### 6. The embed iframe and accessibility

**Severity: Medium — architectural concern**

An `<iframe>` modal has a fundamental accessibility problem: focus traps cannot cross
iframe boundaries. The host page and the iframe are separate browsing contexts. A screen
reader user Tab-bing through the host page will reach the iframe but the focus management
story is complex and browser-inconsistent.

**Better approach:** instead of an iframe, the embed launcher injects a `<div>` into the
host page's DOM, loads the form bundle inline (or uses a Web Component), and manages its
own `Radix Dialog` focus trap — all within the same browsing context. This is more work
but gives a first-class experience.

If the iframe approach is kept for the POC, add `title="HL form"` to the iframe element
and test explicitly with NVDA + Chrome and VoiceOver + Safari.

---

### 7. Form schema versioning and draft compatibility

**Severity: Low now, High at scale**

When the LISA form schema changes — fields added, removed, or regulatory copy updated —
saved drafts from before the change may be structurally incompatible with the new schema.
At 170 forms with ongoing legal changes, this will happen.

**Mitigation:** store a `schemaVersion` field in every draft. On load, check the draft's
version against the current schema version. If they diverge, show a warning ("Your saved
progress may be incomplete — some answers may need to be re-entered") rather than
silently loading a broken state or crashing.

---

### 8. No rate limiting on the API

**Severity: Medium**

Without rate limiting, the `/drafts` endpoint can be used to enumerate tokens, and
`/submit` can be flooded.

**Mitigations:**
- Enable API Gateway throttling (e.g. 100 rps per IP at the stage level).
- Add AWS WAF in front of API Gateway with rate-based rules.
- Consider requiring a CAPTCHA token on final submission for anonymous (non-authenticated)
  flows — AWS WAF's managed CAPTCHA rule, or a lightweight alternative.

---

### 9. Content Security Policy

**Severity: Medium**

Without a CSP, any XSS vulnerability (e.g. from an improperly escaped field in the recap
screen) can read the resume token from the URL or exfiltrate form data.

Set a strict CSP in CloudFront response headers:

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' https://fonts.googleapis.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' https://fonts.gstatic.com;
  connect-src 'self' https://api.hl.co.uk https://hl-form-uploads.s3.eu-west-2.amazonaws.com;
  frame-src 'none';
  object-src 'none';
```

React renders via JSX which escapes by default — `dangerouslySetInnerHTML` must not be
used for any user-controlled content. The legal copy blocks (static regulatory text) are
the only safe candidate for `dangerouslySetInnerHTML`, and only from a trusted internal
source.

---

### 10. HashRouter vs BrowserRouter — future-proofing note

HashRouter works for pure S3 but has two minor downsides:
- Some analytics tools strip the fragment before recording the URL, so step-level
  tracking is harder.
- URLs look slightly less clean (the `#` is visible).

If the project later adds CloudFront, switching to `BrowserRouter` with a CloudFront
Function that rewrites all non-asset paths to `index.html` is a one-line change to the
router and a 5-line CloudFront Function. Design the app to make this migration trivial —
don't encode assumptions about `#` routing anywhere outside `main.tsx`.

---

### 11. Shared Zod schemas — don't duplicate

The plan mentions "duplicated or via a shared npm package". Duplication will drift. Set
up a minimal monorepo (`packages/schemas`) from day one. The Lambda imports
`@hl-forms/schemas`; the Vite app imports `@hl-forms/schemas`. One change updates both.
This is the most important architectural discipline in the whole project.

---

### 12. DynamoDB draft TTL

Set a TTL attribute on every draft record (e.g. 30 days from last update). Without it,
abandoned drafts accumulate indefinitely and you're paying for storage of sensitive PII
you have no reason to keep.

---

*Last updated: 2026-06-02*
