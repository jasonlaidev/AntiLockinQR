# AntiLockin QR

MVP SaaS product giúp cửa hàng Shopee thu thập thông tin khách hàng (số điện thoại/email) hợp pháp qua QR code đặt trong đơn hàng Shopee, sau đó gửi voucher và nhắc nhở ngoài nền tảng.

## Mục tiêu

Giúp các cửa hàng Shopee nhỏ thu thập thông tin liên hệ khách hàng qua QR code, sau đó gửi voucher và nhắc nhở off-platform.

## Đối tượng

Các cửa hàng Shopee nhỏ không có đội ngũ kỹ thuật.

## Công nghệ

- **Frontend**: Next.js (App Router)
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL
- **Deployment**: Railway
- **Language**: JavaScript

## Cấu trúc dự án

```
antilockin-qr/
├── app/                    # Next.js App Router
│   ├── layout.js          # Root layout
│   ├── page.js            # Home page
│   └── ...
├── public/                 # Static assets
├── package.json
├── next.config.js
└── README.md
```

## Setup Database (Railway PostgreSQL)

### Bước 1: Tạo tài khoản Railway

1. Truy cập [railway.app](https://railway.app)
2. Đăng ký/đăng nhập bằng GitHub
3. Tạo project mới (New Project)

### Bước 2: Thêm PostgreSQL Database

1. Trong project, click **"+ New"**
2. Chọn **"Database"** → **"Add PostgreSQL"**
3. Railway sẽ tự động tạo PostgreSQL instance

### Bước 3: Lấy Connection String

1. Click vào PostgreSQL service vừa tạo
2. Vào tab **"Variables"**
3. Copy giá trị của `DATABASE_URL` (hoặc `POSTGRES_URL`)

### Bước 4: Cấu hình Local Environment

1. Tạo file `.env.local` trong project root:
```bash
DATABASE_URL="postgresql://user:password@hostname:port/railway?sslmode=require"
```

2. Paste connection string từ Railway vào (thay thế giá trị mẫu)

### Bước 5: Chạy Migration

```bash
# Generate Prisma Client
npm run db:generate

# Run database migrations
npm run db:migrate
```

### Bước 6: Verify Connection

```bash
# Test health check endpoint
curl http://localhost:3000/api/health
```

Hoặc mở Prisma Studio để xem database:
```bash
npm run db:studio
```

## Phát triển

### Cài đặt dependencies

```bash
npm install
```

### Chạy development server

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) trong trình duyệt.

### Build production

```bash
npm run build
npm start
```

### Database Commands

```bash
# Generate Prisma Client
npm run db:generate

# Run migrations
npm run db:migrate

# Open Prisma Studio (database GUI)
npm run db:studio
```

## Deployment

Xem [DEPLOYMENT.md](./DEPLOYMENT.md) để biết chi tiết về cách deploy lên Railway.

### Quick Start

1. Setup PostgreSQL trên Railway (xem [RAILWAY_SETUP.md](./RAILWAY_SETUP.md))
2. Deploy từ GitHub repository
3. Configure environment variables
4. Migrations sẽ tự động chạy trong build process

### Environment Variables

Xem [DEPLOYMENT.md](./DEPLOYMENT.md#bước-3-configure-environment-variables) để biết danh sách đầy đủ các biến môi trường cần thiết.

## Trạng thái

MVP đã hoàn thành với các tính năng:
- ✅ Authentication (register/login)
- ✅ Campaign management
- ✅ QR code generation
- ✅ Lead collection
- ✅ Dashboard UI
- ✅ Plan limits (TRIAL/BASIC/PRO)
- ✅ Manual billing flow với VietQR

