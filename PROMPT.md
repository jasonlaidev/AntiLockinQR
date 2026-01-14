You are a senior full-stack JavaScript engineer.
You are helping me build an MVP SaaS product for small Shopee sellers in Vietnam.

Product name (working name): AntiLockin QR

Goal:
Help Shopee shops collect customer contact info (phone/email) legally via QR code placed inside Shopee orders, then send off-platform vouchers and reminders.

Constraints:
- Solo developer
- MVP-first mindset
- Simple UX (non-tech shop owners)
- JavaScript only (Node.js + Next.js)
- Deploy backend on Railway
- Use PostgreSQL
- No over-engineering
- Manual payment via QR bank transfer (no payment gateway)

Target users:
Small Shopee shops with no tech team.

Language:
UI in Vietnamese
Code comments in English

Architecture:
- Frontend: Next.js (App Router)
- Backend: Node.js API (can be Next.js API routes)
- Database: PostgreSQL
- Auth: Simple email + password (no OAuth)
- QR generation: server-side
- Email: placeholder (console.log / mock)
- Zalo: NOT implemented in MVP (leave hooks)

I want clean, readable, production-quality MVP code.


Design the PostgreSQL schema for this MVP.

Entities:
- User (shop owner)
- Shop
- Plan (FREE / BASIC / PRO)
- Campaign
- Lead (customer contact)
- Payment (manual)

Rules:
- One user owns one shop
- One shop can have multiple campaigns (QRs)
- One campaign has one landing page
- One campaign collects many leads
- Payment is manual and admin-approved

Output:
- SQL table definitions
- Key fields only (no over-design)
- Explain relationships briefly


Create a Next.js App Router backend setup suitable for Railway.

Requirements:
- PostgreSQL connection using Prisma
- Environment variables for DATABASE_URL
- Basic folder structure
- Example health check API: GET /api/health

Show:
- File structure
- Prisma schema
- DB connection setup


Implement simple authentication for shop owners.

Requirements:
- Email + password
- Password hashed
- Login / register APIs
- JWT-based session (httpOnly cookie)
- No role system (only shop owner)

Endpoints:
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout

Include:
- Validation
- Minimal error handling
- Example request/response

Implement campaign creation and QR code generation.

Campaign fields:
- id
- name
- auto-generated slug
- landing page title
- reward text (e.g. "Nhận voucher 50k")
- status (ACTIVE / PAUSED)

Rules:
- Slug auto-generated from campaign name
- Slug must be unique per shop
- Each campaign has ONE QR code

Endpoints:
- POST /api/campaigns
- GET /api/campaigns
- GET /api/campaigns/:id

QR:
- Generate QR pointing to:
  https://yourdomain.com/c/{slug}

Include:
- QR generation logic
- DB save

Build the public landing page for customers who scan the QR.

URL:
- /c/[slug]

UI (Vietnamese):
- Title: "Kích hoạt bảo hành / Nhận quà"
- Description from campaign
- Form:
  - Phone (required)
  - Email (optional)
- Submit button

Behavior:
- Validate phone
- Save lead to database
- Show success message
- Trigger mock voucher sending (console.log)

No auth required.
SEO friendly.

Implement API for collecting customer leads.

Endpoint:
- POST /api/leads

Input:
- campaignSlug
- phone
- email (optional)

Rules:
- One phone can submit multiple campaigns
- Prevent duplicate submission for same campaign + phone
- Store IP + timestamp

Response:
- Success / already claimed


Build shop owner dashboard UI.

Pages:
- /dashboard
- /dashboard/campaigns
- /dashboard/campaigns/new
- /dashboard/leads

Features:
- Create campaign
- View QR code
- Download QR image
- View collected leads (table)

UI:
- Very simple
- Vietnamese
- Mobile-friendly

Implement plan-based campaign limits.

Plans:
- BASIC (99k): 1 active campaign
- PRO (199k): up to 5 campaigns

Rules:
- Enforce limit when creating campaign
- Show upgrade hint if exceeded

No payment automation.
Plan is set manually by admin.

Implement manual payment flow.

Flow:
- User selects plan
- System generates payment code:
  ANTILOCKIN_{shopId}_{PLAN}
- Show bank QR (static image)
- User transfers manually
- Admin approves payment in DB

Pages:
- /dashboard/billing

No payment gateway.
No webhook.

Prepare the app for Railway deployment.

Requirements:
- Production-ready build
- Env variables
- Prisma migrate
- Health check

Explain:
- Railway setup steps
- How to deploy backend

