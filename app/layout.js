// Root layout for AntiLockin QR
export const metadata = {
  title: 'AntiLockin QR',
  description: 'Giúp cửa hàng Shopee thu thập thông tin khách hàng qua QR code',
}

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  )
}

