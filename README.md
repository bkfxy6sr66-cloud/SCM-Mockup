# Helix Labelling Suite — Structured Content Management (Mockup)

A walking-skeleton / mockup of a **Structured Content Management System (SCMS)** for a life-science company that manages **labelling documents** for medicinal products (CCDS, SmPC, PIL, ePI).

The mockup is intentionally opinionated and fictional: the products **Cardivex 10 mg** and **Neuromil 25 mg**, all indications, adverse events and the marketing authorisation holder are made up. Document structure follows the EMA **QRD template** (Annex I — Summary of Product Characteristics, Package Leaflet) so the UX feels realistic.

## What it demonstrates

- **Dashboard** of products and their labelling documents:
  - CCDS, EU SmPC (EN), SmPC (DE), SmPC (FR), Package Leaflet (EN)
  - Status pills (Effective / Updated / Draft / …), version, owner, language, updated date.
- **Structured editor** for the EU SmPC of *Cardivex 10 mg* (marked **Updated**):
  - QRD section outline on the left (§1, §2, §3, §4.1 …).
  - Component-based canvas: each QRD section is an editable **component** with its own status and source-of-truth link to the CCDS.
  - §4.1 *Therapeutic indications* is flagged **update available** (the CCDS added a third indication that is not yet reflected in the SmPC).
  - Inspector on the right shows reuse type, source of truth, QRD section, and automated consistency checks.
- **Side-by-side CCDS ↔ SmPC compare drawer** (opens from the *Update* button):
  - Left: CCDS (source of truth). Right: the SmPC working draft.
  - Paragraph-level diff highlighting (added / changed / missing).
  - **Drag-and-drop** a CCDS paragraph into any drop-zone in the SmPC draft, or use **Replace with CCDS** to accept all changes at once.
  - *Apply & close* writes the new content back into the editor state and clears the update flag.
- **PIL viewer** for *Neuromil 25 mg*:
  - Each PIL section shows a **reuse badge**: **Verbatim reuse**, **Derivative reuse** or **Newly created**, plus the exact CCDS section it traces back to.
  - A reuse analytics panel summarises how much of the leaflet is reused verbatim vs. re-authored.
- **Real export** from the editor header or the PIL header:
  - **Microsoft Word** (`.docx`) — generated server-side with the `docx` library.
  - **PDF** — generated with `pdf-lib` (A4, Times body, Helvetica footer).
  - **FHIR ePI (XML)** — a FHIR R5 `Bundle` with a `Composition` (profiled against the HL7 Europe ePI IG 1.0.0) and a `MedicinalProductDefinition`. Each section carries its QRD code and, where applicable, reuse / source-of-truth extensions.

All three exports return real files with correct MIME types and content-disposition headers; they open in Word / a PDF reader / any FHIR-aware tool.

## Tech stack

| Layer | Choice |
|------|--------|
| App framework | Next.js 14 (App Router, React Server Components + client islands) |
| Language | TypeScript |
| Styling | Tailwind CSS, custom design tokens (brand / ink / accent) |
| Icons | lucide-react |
| Word export | [`docx`](https://www.npmjs.com/package/docx) |
| PDF export | [`pdf-lib`](https://pdf-lib.js.org/) |
| FHIR export | Hand-built XML Bundle (R5) |
| Data | In-memory mock (`lib/data.ts`) |

No database, no auth — it's a mockup. Swapping `lib/data.ts` for a real backend (PostgreSQL + Prisma, or a headless structured-content service like Vasont / SDL Tridion Docs / an XML-native store such as MarkLogic) is the obvious next step.

## Running locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Build + run the production bundle:

```bash
npm run build
npm run start
```

## Project structure

```
app/
  page.tsx                         # Dashboard
  editor/[docId]/page.tsx          # SmPC / CCDS editor (RSC wrapper)
  pil/[docId]/page.tsx             # PIL viewer with reuse analytics
  api/export/word/[docId]/route.ts # DOCX endpoint
  api/export/pdf/[docId]/route.ts  # PDF endpoint
  api/export/fhir/[docId]/route.ts # FHIR ePI XML endpoint
components/
  EditorShell.tsx                  # Editor client component (state, selection, compare)
  CompareDrawer.tsx                # Side-by-side compare + drag-and-drop
  ExportMenu.tsx                   # Word / PDF / FHIR dropdown
lib/
  data.ts                          # Fictional products, QRD-structured documents
```

## Walkthrough for a demo

1. **Dashboard** — point out the *Cardivex EU SmPC* row with the amber **Updated** badge.
2. Click it → **Editor** opens with §4.1 highlighted; note the *update available* pill, the *CCDS update available* inspector card and the **Update** button inside the component.
3. Click **Update** → **Compare drawer** opens.
   - Drag the third CCDS paragraph ("…reduction of cardiovascular risk…") into the drop-zone at the end of the SmPC draft.
   - Or hit **Replace with CCDS** to accept everything at once.
   - **Apply & close** → the editor now shows the new indication and the *updated* pill is gone.
4. Use **Export → Microsoft Word / PDF / FHIR ePI (XML)** from the editor header to download real files.
5. Go back to the dashboard and open **Neuromil — Package Leaflet (EN)**.
   - The left pane shows the reuse breakdown (verbatim / derivative / new).
   - Each section carries a **reuse badge** and, where applicable, the CCDS section it traces back to.
   - Export the PIL as Word, PDF or FHIR ePI XML.

## Deployment guide

Pick whichever target your organisation already operates in. The app is a standard Next.js 14 application with `output: "standalone"`, so it is portable.

### Option A — Vercel (fastest for a demo)

1. Push the repository to GitHub.
2. In [vercel.com](https://vercel.com) → *New Project* → import the repo.
3. Framework preset: **Next.js** (auto-detected). No env vars required.
4. Click *Deploy*. A preview URL is available within ~1 minute and every PR gets its own preview.

### Option B — Docker (portable)

A production container uses the `standalone` output:

```dockerfile
# Dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

```bash
docker build -t helix-labelling-suite:mock .
docker run --rm -p 3000:3000 helix-labelling-suite:mock
```

Push the image to ECR/GCR/ACR and run it on whichever container platform you have (ECS Fargate, Cloud Run, App Service, Kubernetes).

### Option C — Kubernetes (enterprise default)

Use the Docker image above and a minimal `Deployment` + `Service` + `Ingress`. For a production SCMS the additional pieces you will want are:

- **TLS** at the ingress (cert-manager + Let's Encrypt or corporate CA).
- **AuthN/AuthZ** in front (Azure AD / Okta / Keycloak via OAuth2 proxy or middleware) — every labelling action must be attributable for **21 CFR Part 11 / EU Annex 11** compliance.
- **Audit log** shipping to a WORM store (S3 Object Lock / Azure Blob Immutable).
- **Database** (PostgreSQL) for components, versions, reuse links and workflow state. Replace `lib/data.ts` with data-access functions.
- **Object storage** (S3/GCS/Azure Blob) for the generated Word/PDF/FHIR files. The current API routes stream bytes in the response; in production you'd also persist a copy alongside a signed URL.
- **Validation service** for the FHIR ePI output against the official HL7 Europe IG profiles (`java -jar validator_cli.jar -ig hl7.fhir.eu.epi#1.0.0`).

### Option D — Node host (simplest private deploy)

On any Linux VM with Node 20:

```bash
git clone <this repo>
cd scm-mockup
npm ci
npm run build
PORT=3000 npm run start
# (or run under pm2 / systemd)
```

Front with nginx for TLS and HTTP/2.

### Environment variables

None are required for the mockup. For a real deployment you'd introduce:

| Variable | Purpose |
|---------|---------|
| `DATABASE_URL` | PostgreSQL connection string for the component store |
| `STORAGE_BUCKET` | S3/GCS bucket for generated exports and attachments |
| `AUTH_ISSUER` / `AUTH_CLIENT_ID` / `AUTH_CLIENT_SECRET` | OIDC provider for authentication |
| `AUDIT_SINK_URL` | Endpoint for the WORM audit log |

### Hardening checklist for a real rollout

- GxP validation plan (URS → FS → DS → IQ/OQ/PQ).
- Electronic signatures for *Approve* and *Effective* transitions.
- Role-based access control (Author, Reviewer, Approver, Regulatory, Read-only).
- Full version history with change reasons per component.
- Translation memory and term bases per product / therapeutic area.
- FHIR ePI validation against the HL7 Europe IG in CI.
- SBOM + container vulnerability scanning (Trivy / Snyk) in the build pipeline.

## License

Internal mockup — not for regulatory use.
