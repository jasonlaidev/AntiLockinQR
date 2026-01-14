# Railway Deployment Guide

Hướng dẫn deploy AntiLockin QR lên Railway.

## Prerequisites

- Railway account (đăng ký tại [railway.app](https://railway.app))
- GitHub repository với code
- PostgreSQL database trên Railway

## Bước 1: Setup Database trên Railway

1. Tạo Railway project mới
2. Thêm PostgreSQL service:
   - Click **"+ New"** → **"Database"** → **"Add PostgreSQL"**
3. Lấy `DATABASE_URL` từ PostgreSQL service → **"Variables"** tab

## Bước 2: Deploy Application

### Option 1: Deploy từ GitHub (Recommended)

1. Trong Railway project, click **"+ New"** → **"GitHub Repo"**
2. Chọn repository của bạn
3. Railway sẽ tự động detect Next.js và deploy

### Option 2: Deploy từ CLI

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Link project
railway link

# Deploy
railway up
```

## Bước 3: Configure Environment Variables

Trong Railway project → **"Variables"** tab, thêm các biến sau:

### Required Variables

```env
# Database (tự động từ PostgreSQL service)
DATABASE_URL=postgresql://...

# JWT Secret (generate random string)
JWT_SECRET=your-secret-key-here

# Bank Configuration (VietQR)
NEXT_PUBLIC_BANK_ID=vib
NEXT_PUBLIC_BANK_ACCOUNT=064334720
NEXT_PUBLIC_BANK_ACCOUNT_NAME=LAI HUU TOAN
NEXT_PUBLIC_BANK_NAME=VIB

# Base URL (sẽ được Railway tự động set, nhưng có thể override)
NEXT_PUBLIC_BASE_URL=https://your-app.railway.app
```

### Generate JWT Secret

```bash
# Generate random secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Bước 4: Run Database Migrations

Railway sẽ tự động chạy migrations trong build process (nhờ `build` script trong `package.json`).

Nếu cần chạy migrations manually:

```bash
# Via Railway CLI
railway run npm run db:migrate:deploy

# Hoặc trong Railway dashboard → PostgreSQL service → "Connect" → Run:
npx prisma migrate deploy
```

## Bước 5: Verify Deployment

1. **Health Check**: 
   ```
   https://your-app.railway.app/api/health
   ```
   Should return: `{"status":"ok","database":"connected"}`

2. **Test Application**:
   - Register new user: `/register`
   - Login: `/login`
   - Dashboard: `/dashboard`

## Build Process

Railway sẽ tự động:

1. Install dependencies (`npm install`)
2. Generate Prisma Client (`prisma generate`)
3. Run migrations (`prisma migrate deploy`)
4. Build Next.js app (`next build`)
5. Start production server (`npm start`)

## Health Check

Health check endpoint: `/api/health`

- Checks database connection
- Returns `200 OK` if healthy
- Returns `503 Service Unavailable` if database disconnected

Railway sẽ tự động monitor health check và restart nếu cần.

## Troubleshooting

### Database Connection Issues

- Verify `DATABASE_URL` is set correctly
- Check PostgreSQL service is running
- Ensure SSL mode is enabled: `?sslmode=require`

### Build Failures

- Check build logs in Railway dashboard
- Verify all environment variables are set
- Ensure Prisma migrations are up to date

### Migration Issues

```bash
# Check migration status
railway run npx prisma migrate status

# Reset database (⚠️ WARNING: Deletes all data)
railway run npx prisma migrate reset
```

## Production Checklist

- [ ] Database migrations deployed
- [ ] Environment variables configured
- [ ] Health check endpoint working
- [ ] JWT_SECRET set (strong random value)
- [ ] Bank configuration set (VietQR)
- [ ] Base URL configured
- [ ] SSL/HTTPS enabled (Railway default)

## Monitoring

- **Logs**: Railway dashboard → Service → "Logs" tab
- **Metrics**: Railway dashboard → Service → "Metrics" tab
- **Health**: Railway automatically monitors `/api/health`

## Custom Domain (Optional)

1. Railway dashboard → Service → **"Settings"** → **"Domains"**
2. Add custom domain
3. Update `NEXT_PUBLIC_BASE_URL` environment variable

