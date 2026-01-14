# Railway PostgreSQL Setup Guide

Hướng dẫn chi tiết setup PostgreSQL database trên Railway cho AntiLockin QR.

## Tổng quan

Railway là platform đơn giản để deploy và quản lý database. PostgreSQL trên Railway có free tier và rất dễ setup.

## Bước 1: Tạo tài khoản Railway

1. Truy cập: https://railway.app
2. Click **"Login"** hoặc **"Start a New Project"**
3. Chọn **"Login with GitHub"** (khuyến nghị)
4. Authorize Railway để truy cập GitHub account

**Lưu ý nếu gặp lỗi "Team not found":**
- Sau khi login lần đầu, Railway có thể yêu cầu tạo team
- Chọn **"Create Team"** hoặc **"Skip"** để dùng Personal account
- Hoặc click vào profile → **"Settings"** → **"Projects"** → Tạo project từ Personal account
- Không cần team cho project cá nhân/MVP

## Bước 2: Tạo Project mới

1. Sau khi login, click **"+ New Project"**
2. Chọn **"Empty Project"** hoặc **"Deploy from GitHub repo"** (nếu đã push code)
3. Đặt tên project: `antilockin-qr` (hoặc tên bạn muốn)

## Bước 3: Thêm PostgreSQL Database

1. Trong project dashboard, click **"+ New"** (góc trên bên phải)
2. Chọn **"Database"**
3. Chọn **"Add PostgreSQL"**
4. Railway sẽ tự động:
   - Tạo PostgreSQL instance
   - Generate connection string
   - Setup SSL

## Bước 4: Lấy Database Connection String

Có 2 cách:

### Cách 1: Từ Variables tab (Khuyến nghị)

1. Click vào PostgreSQL service trong project
2. Vào tab **"Variables"**
3. Tìm biến `DATABASE_URL` hoặc `POSTGRES_URL`
4. Click vào giá trị để copy (hoặc click icon copy)

### Cách 2: Từ Connect tab

1. Click vào PostgreSQL service
2. Vào tab **"Connect"**
3. Copy **"Connection URL"**

**Format connection string:**
```
postgresql://postgres:password@containers-us-west-xxx.railway.app:5432/railway
```

## Bước 5: Cấu hình Local Development

1. Tạo file `.env.local` trong project root (nếu chưa có):
```bash
touch .env.local
```

2. Thêm DATABASE_URL vào file:
```env
DATABASE_URL="postgresql://postgres:password@hostname:port/railway?sslmode=require"
```

3. **Quan trọng:** Thay thế connection string bằng giá trị thực từ Railway

**Lưu ý:**
- File `.env.local` đã được gitignore, không bị commit
- Không share connection string này public
- Railway connection string có SSL, cần thêm `?sslmode=require`

## Bước 6: Setup Database Schema

1. Generate Prisma Client:
```bash
npm run db:generate
```

2. Run migrations để tạo tables:
```bash
npm run db:migrate
```

3. Khi được hỏi migration name, đặt tên: `init`

4. Verify migration thành công:
```bash
npm run db:studio
```
Prisma Studio sẽ mở tại http://localhost:5555 - bạn sẽ thấy các tables đã được tạo.

## Bước 7: Test Connection

1. Start dev server:
```bash
npm run dev
```

2. Test health check:
```bash
curl http://localhost:3000/api/health
```

Hoặc mở browser: http://localhost:3000/api/health

**Response mong đợi:**
```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Troubleshooting

### Lỗi: "Environment variable not found: DATABASE_URL"

**Giải pháp:**
- Kiểm tra file `.env.local` có tồn tại
- Đảm bảo `DATABASE_URL` được set đúng
- Restart dev server sau khi thêm env variable

### Lỗi: "Connection refused" hoặc "SSL required"

**Giải pháp:**
- Thêm `?sslmode=require` vào cuối connection string
- Kiểm tra firewall/network không block port 5432

### Lỗi: "Database does not exist"

**Giải pháp:**
- Railway tự động tạo database, không cần tạo thủ công
- Kiểm tra connection string có đúng format không

### Migration failed

**Giải pháp:**
- Kiểm tra Prisma schema có lỗi: `npx prisma validate`
- Reset database (cẩn thận, sẽ xóa data): `npx prisma migrate reset`

## Production Setup

Khi deploy app lên Railway:

1. Railway tự động detect `DATABASE_URL` từ PostgreSQL service
2. Không cần set environment variable thủ công
3. Railway tự link services với nhau

## Pricing

- **Free tier:** $5 credit/tháng
- **PostgreSQL:** ~$5-10/tháng tùy usage
- Đủ cho MVP và development

## Tài liệu tham khảo

- Railway Docs: https://docs.railway.app
- Prisma Docs: https://www.prisma.io/docs
- PostgreSQL on Railway: https://docs.railway.app/databases/postgresql

