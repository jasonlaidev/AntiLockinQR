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

## Trạng thái

Dự án đang trong giai đoạn khởi tạo. Các tính năng sẽ được phát triển theo từng bước.

