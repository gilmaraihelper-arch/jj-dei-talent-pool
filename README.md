# J&J DEI Talent Pool

Market mapping dashboard para o pool de talentos diversos da Johnson & Johnson LATAM.

## Stack

- **Frontend:** React 19 + TypeScript + Vite 7
- **UI:** Tailwind CSS + shadcn/ui (Radix)
- **Charts:** Recharts
- **Auth:** senha local (admin/cliente) — localStorage
- **Data source:** Google Sheets via Apps Script Web App

## Estrutura

- `src/types/` — Schema (Candidate, AffinityGroup, DashboardStats)
- `src/hooks/useData.ts` — Carrega candidatos do Sheets, cacheia 5min, computa stats
- `src/components/` — Dashboard, CandidateList, CandidateDetail, RecruitersView, AnalyticsView

## Setup local

```bash
npm install
cp .env.example .env
# editar .env com VITE_SHEETS_API_URL
npm run dev
```

## Deploy

Push em `main` → GitHub Actions → Cloudflare Pages.

Secrets necessários (em GitHub → Settings → Secrets):
- `CLOUDFLARE_API_TOKEN` — token com permissão "Edit Cloudflare Pages"
- `CLOUDFLARE_ACCOUNT_ID` — ID da conta Cloudflare
- `CLOUDFLARE_PROJECT_NAME` — nome do projeto Pages (sugestão: `jj-dei-talent-pool`)
- `VITE_SHEETS_API_URL` — URL do Apps Script Web App
- `VITE_ADMIN_PASSWORD` — senha admin (opcional, padrão: `admin-deitalent-2026`)

## Senhas padrão

- **Admin:** `admin-deitalent-2026`
- **Cliente:** `cliente-deitalent-2026`

Configure via secrets do GitHub para produção.