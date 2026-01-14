# Hướng dẫn Deploy AntiLockin QR lên Railway

Hướng dẫn chi tiết từng bước để deploy ứng dụng lên Railway.

## Bước 1: Chuẩn bị GitHub Repository

### 1.1. Tạo GitHub Repository

1. Truy cập: **https://github.com**
2. Click **"+"** (góc trên bên phải) → **"New repository"**
3. Đặt tên repository: `AntiLockinQR` (hoặc tên bạn muốn)
4. Chọn **Public** hoặc **Private**
5. **KHÔNG** check "Initialize with README" (vì đã có code local)
6. Click **"Create repository"**

### 1.2. Add Remote và Push Code

Sau khi tạo repository, GitHub sẽ hiển thị hướng dẫn. Chạy các lệnh sau trong terminal:

```bash
# Kiểm tra git status
git status

# Add remote (thay YOUR_USERNAME bằng GitHub username của bạn)
git remote add origin https://github.com/YOUR_USERNAME/AntiLockinQR.git

# Hoặc nếu dùng SSH:
# git remote add origin git@github.com:YOUR_USERNAME/AntiLockinQR.git

# Verify remote đã được add
git remote -v

# Push code lên GitHub
git push -u origin main
```

**Lưu ý**: 
- Thay `YOUR_USERNAME` bằng GitHub username thực tế của bạn
- Nếu gặp lỗi authentication, bạn có thể cần setup GitHub Personal Access Token hoặc SSH key

## Bước 2: Tạo Railway Account

1. Truy cập: **https://railway.app**
2. Click **"Start a New Project"** hoặc **"Login"**
3. Chọn **"Login with GitHub"**
4. Authorize Railway để truy cập GitHub account của bạn
5. Đăng nhập thành công

## Bước 3: Tạo Project mới trên Railway

1. Sau khi login, bạn sẽ thấy dashboard
2. Click **"+ New Project"** (góc trên bên trái)
3. Chọn **"Deploy from GitHub repo"**
4. Chọn repository **AntiLockinQR** (hoặc tên repo của bạn)
5. Railway sẽ tự động detect Next.js và bắt đầu deploy

**Lưu ý**: Railway sẽ tự động detect Next.js và setup build process.

## Bước 4: Thêm PostgreSQL Database

1. Trong Railway project dashboard, click **"+ New"** (góc trên bên phải)
2. Chọn **"Database"**
3. Chọn **"Add PostgreSQL"**
4. Railway sẽ tự động tạo PostgreSQL instance
5. Đợi vài giây để PostgreSQL được setup xong

## Bước 5: Lấy Database Connection String

1. Click vào **PostgreSQL** service trong project dashboard
2. Vào tab **"Variables"**
3. Tìm biến `DATABASE_URL` hoặc `POSTGRES_URL`
4. Click vào giá trị để copy (hoặc click icon copy bên cạnh)

**Lưu ý**: Copy toàn bộ connection string, ví dụ:
```
postgresql://postgres:password@hostname:port/railway
```

## Bước 6: Configure Environment Variables

1. Quay lại project dashboard
2. Click vào **Web Service** (service chứa Next.js app)
3. Vào tab **"Variables"**
4. Click **"+ New Variable"** để thêm từng biến:

### 6.1. Thêm DATABASE_URL

- **Name**: `DATABASE_URL`
- **Value**: Paste connection string từ PostgreSQL service (đã copy ở bước 5)
- Click **"Add"**

### 6.2. Thêm JWT_SECRET

- **Name**: `JWT_SECRET`
- **Value**: Generate random secret bằng cách chạy lệnh sau trên máy local:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- Copy output và paste vào Value
- Click **"Add"**

### 6.3. Thêm Bank Configuration (VietQR)

Thêm các biến sau:

**NEXT_PUBLIC_BANK_ID**
- **Name**: `NEXT_PUBLIC_BANK_ID`
- **Value**: `vib`
- Click **"Add"**

**NEXT_PUBLIC_BANK_ACCOUNT**
- **Name**: `NEXT_PUBLIC_BANK_ACCOUNT`
- **Value**: `064334720`
- Click **"Add"**

**NEXT_PUBLIC_BANK_ACCOUNT_NAME**
- **Name**: `NEXT_PUBLIC_BANK_ACCOUNT_NAME`
- **Value**: `LAI HUU TOAN`
- Click **"Add"**

**NEXT_PUBLIC_BANK_NAME**
- **Name**: `NEXT_PUBLIC_BANK_NAME`
- **Value**: `VIB`
- Click **"Add"**

### 6.4. Kiểm tra lại

Sau khi thêm xong, bạn nên có các biến sau trong Variables tab:

```
DATABASE_URL=postgresql://...
JWT_SECRET=...
NEXT_PUBLIC_BANK_ID=vib
NEXT_PUBLIC_BANK_ACCOUNT=064334720
NEXT_PUBLIC_BANK_ACCOUNT_NAME=LAI HUU TOAN
NEXT_PUBLIC_BANK_NAME=VIB
```

## Bước 7: Chờ Deploy hoàn tất

1. Railway sẽ tự động:
   - Install dependencies
   - Generate Prisma Client
   - Run database migrations
   - Build Next.js app
   - Start production server

2. Xem progress trong tab **"Deployments"** hoặc **"Logs"**

3. Đợi đến khi thấy **"Deploy Successful"** hoặc **"Active"**

**Lưu ý**: Lần đầu deploy có thể mất 3-5 phút.

## Bước 8: Verify Deployment

### 8.1. Kiểm tra Health Check

1. Trong Web Service, vào tab **"Settings"**
2. Tìm **"Domains"** section
3. Copy domain (ví dụ: `antilockin-qr-production.up.railway.app`)
4. Mở browser và truy cập:
   ```
   https://your-domain.railway.app/api/health
   ```
5. Bạn sẽ thấy:
   ```json
   {
     "status": "ok",
     "database": "connected",
     "timestamp": "..."
   }
   ```

### 8.2. Test Application

1. Truy cập: `https://your-domain.railway.app`
2. Test register: `/register`
3. Test login: `/login`
4. Test dashboard: `/dashboard`

## Bước 9: Setup Custom Domain (Optional)

1. Trong Web Service → **"Settings"** → **"Domains"**
2. Click **"+ Custom Domain"**
3. Nhập domain của bạn (ví dụ: `antilockinqr.com`)
4. Follow instructions để setup DNS records
5. Railway sẽ tự động cấp SSL certificate

## Troubleshooting

### Lỗi: Build failed

**Nguyên nhân**: Thiếu environment variables hoặc database connection issue

**Giải pháp**:
1. Kiểm tra tất cả environment variables đã được set chưa
2. Kiểm tra `DATABASE_URL` có đúng không
3. Xem logs trong Railway dashboard để biết lỗi cụ thể

### Lỗi: Database connection failed

**Nguyên nhân**: `DATABASE_URL` không đúng hoặc PostgreSQL chưa ready

**Giải pháp**:
1. Verify PostgreSQL service đang chạy
2. Copy lại `DATABASE_URL` từ PostgreSQL service
3. Đảm bảo có `?sslmode=require` ở cuối connection string

### Lỗi: Migrations failed

**Nguyên nhân**: Database schema không khớp

**Giải pháp**:
1. Vào Web Service → **"Connect"** tab
2. Run command:
   ```bash
   npx prisma migrate deploy
   ```

### Lỗi: Health check failed

**Nguyên nhân**: Database không connect được

**Giải pháp**:
1. Kiểm tra PostgreSQL service đang chạy
2. Verify `DATABASE_URL` trong Variables
3. Check logs để xem lỗi cụ thể

## Kiểm tra Logs

1. Vào Web Service → **"Logs"** tab
2. Xem real-time logs để debug
3. Tìm các dòng có `ERROR` hoặc `WARN`

## Restart Service

Nếu cần restart service:

1. Vào Web Service → **"Settings"**
2. Scroll xuống **"Danger Zone"**
3. Click **"Restart"**

## Update Code

Khi bạn push code mới lên GitHub:

1. Railway sẽ tự động detect changes
2. Tự động trigger new deployment
3. Deploy sẽ chạy trong background
4. Khi xong, service sẽ tự động update

## Production Checklist

Sau khi deploy, kiểm tra:

- [ ] Health check endpoint hoạt động (`/api/health`)
- [ ] Database connection thành công
- [ ] Register user thành công
- [ ] Login thành công
- [ ] Dashboard load được
- [ ] Campaign creation hoạt động
- [ ] QR code generation hoạt động
- [ ] Payment flow hoạt động
- [ ] VietQR code hiển thị đúng

## Support

Nếu gặp vấn đề:
1. Xem logs trong Railway dashboard
2. Check [DEPLOYMENT.md](./DEPLOYMENT.md) để biết thêm chi tiết
3. Railway documentation: https://docs.railway.app

