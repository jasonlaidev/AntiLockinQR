// Billing page
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { generateVietQRUrl, getPlanAmount } from '@/lib/vietqr'

export default function BillingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [shopPlan, setShopPlan] = useState(null)
  const [payments, setPayments] = useState([])
  const [selectedPlan, setSelectedPlan] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [currentPayment, setCurrentPayment] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    // Check auth and load shop info
    Promise.all([
      fetch('/api/auth/me').then(res => res.json()),
      fetch('/api/payments').then(res => res.json())
    ])
      .then(([authRes, paymentsRes]) => {
        if (!authRes.user) {
          router.push('/')
          return
        }
        if (paymentsRes.payments) {
          setPayments(paymentsRes.payments || [])
          // Get latest payment if exists
          const latestPayment = paymentsRes.payments[0]
          if (latestPayment && latestPayment.status === 'PENDING') {
            setCurrentPayment(latestPayment)
          }
        }
        setLoading(false)
      })
      .catch(err => {
        setError('Lỗi khi tải dữ liệu')
        setLoading(false)
      })
  }, [router])

  const handleSelectPlan = async (plan) => {
    setSelectedPlan(plan)
    setError('')
    setIsCreating(true)

    try {
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ plan }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Lỗi khi tạo payment')
        setIsCreating(false)
        return
      }

      setCurrentPayment(data.payment)
      // Reload payments
      const paymentsRes = await fetch('/api/payments')
      const paymentsData = await paymentsRes.json()
      if (paymentsData.payments) {
        setPayments(paymentsData.payments)
      }
      setIsCreating(false)
    } catch (err) {
      setError('Có lỗi xảy ra, vui lòng thử lại')
      setIsCreating(false)
    }
  }

  if (loading) {
    return (
      <main style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Đang tải...</p>
      </main>
    )
  }

  return (
    <main style={{ 
      maxWidth: '1200px', 
      margin: '0 auto', 
      padding: '2rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', margin: 0 }}>Nâng cấp gói</h1>
        <a 
          href="/dashboard"
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#6c757d',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px'
          }}
        >
          ← Về Dashboard
        </a>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '1rem',
          borderRadius: '4px',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      {/* Plans */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div style={{
          backgroundColor: '#fff',
          border: '2px solid #ddd',
          borderRadius: '8px',
          padding: '2rem',
          textAlign: 'center'
        }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>BASIC</h2>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#007bff', marginBottom: '1rem' }}>
            99,000₫
          </p>
          <ul style={{ listStyle: 'none', padding: 0, marginBottom: '1.5rem', textAlign: 'left' }}>
            <li style={{ padding: '0.5rem 0' }}>✓ 1 campaign</li>
            <li style={{ padding: '0.5rem 0' }}>✓ Thu thập leads</li>
            <li style={{ padding: '0.5rem 0' }}>✓ QR code generation</li>
          </ul>
          <button
            onClick={() => handleSelectPlan('BASIC')}
            disabled={isCreating}
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: isCreating ? 'not-allowed' : 'pointer',
              opacity: isCreating ? 0.6 : 1
            }}
          >
            {isCreating && selectedPlan === 'BASIC' ? 'Đang xử lý...' : 'Chọn BASIC'}
          </button>
        </div>

        <div style={{
          backgroundColor: '#fff',
          border: '2px solid #28a745',
          borderRadius: '8px',
          padding: '2rem',
          textAlign: 'center',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            top: '-10px',
            right: '20px',
            backgroundColor: '#28a745',
            color: 'white',
            padding: '0.25rem 0.75rem',
            borderRadius: '4px',
            fontSize: '0.875rem',
            fontWeight: '500'
          }}>
            Phổ biến
          </div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>PRO</h2>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745', marginBottom: '1rem' }}>
            199,000₫
          </p>
          <ul style={{ listStyle: 'none', padding: 0, marginBottom: '1.5rem', textAlign: 'left' }}>
            <li style={{ padding: '0.5rem 0' }}>✓ Tối đa 5 campaigns</li>
            <li style={{ padding: '0.5rem 0' }}>✓ Thu thập leads</li>
            <li style={{ padding: '0.5rem 0' }}>✓ QR code generation</li>
            <li style={{ padding: '0.5rem 0' }}>✓ Priority support</li>
          </ul>
          <button
            onClick={() => handleSelectPlan('PRO')}
            disabled={isCreating}
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: isCreating ? 'not-allowed' : 'pointer',
              opacity: isCreating ? 0.6 : 1
            }}
          >
            {isCreating && selectedPlan === 'PRO' ? 'Đang xử lý...' : 'Chọn PRO'}
          </button>
        </div>
      </div>

      {/* Payment Instructions */}
      {currentPayment && currentPayment.status === 'PENDING' && (
        <div style={{
          backgroundColor: '#fff',
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '2rem',
          marginBottom: '2rem'
        }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Hướng dẫn thanh toán</h2>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <p style={{ fontWeight: '500', marginBottom: '0.5rem' }}>Mã thanh toán:</p>
            <div style={{
              backgroundColor: '#f5f5f5',
              padding: '1rem',
              borderRadius: '4px',
              fontFamily: 'monospace',
              fontSize: '1.125rem',
              fontWeight: 'bold',
              textAlign: 'center'
            }}>
              {currentPayment.paymentCode}
            </div>
            <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.5rem', textAlign: 'center' }}>
              Vui lòng ghi chú mã này khi chuyển khoản
            </p>
          </div>

          <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
            <p style={{ fontWeight: '500', marginBottom: '0.5rem' }}>Quét QR code để chuyển khoản:</p>
            <div style={{
              backgroundColor: '#f5f5f5',
              padding: '2rem',
              borderRadius: '8px',
              display: 'inline-block',
              marginBottom: '1rem'
            }}>
              {(() => {
                // Get bank config from env or use defaults
                const bankId = process.env.NEXT_PUBLIC_BANK_ID || 'vietinbank'
                const accountNo = process.env.NEXT_PUBLIC_BANK_ACCOUNT || '113366668888'
                const accountName = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME || 'ANTILOCKIN QR'
                const amount = getPlanAmount(currentPayment.plan)
                
                const qrUrl = generateVietQRUrl({
                  bankId,
                  accountNo,
                  amount,
                  addInfo: currentPayment.paymentCode,
                  accountName,
                })
                
                return (
                  <>
                    <img 
                      src={qrUrl}
                      alt="VietQR Payment Code"
                      style={{
                        width: '300px',
                        height: '300px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        backgroundColor: '#fff'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none'
                        e.target.nextSibling.style.display = 'block'
                      }}
                    />
                    <div style={{ display: 'none', padding: '2rem', color: '#666' }}>
                      <p>Không thể tải QR code</p>
                      <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                        Vui lòng chuyển khoản đến:<br/>
                        <strong>STK: {accountNo}</strong><br/>
                        <strong>Ngân hàng: {process.env.NEXT_PUBLIC_BANK_NAME || '[Tên ngân hàng]'}</strong><br/>
                        <strong>Chủ TK: {accountName}</strong><br/>
                        <strong>Số tiền: {amount.toLocaleString('vi-VN')}₫</strong><br/>
                        <strong>Nội dung: {currentPayment.paymentCode}</strong>
                      </p>
                    </div>
                  </>
                )
              })()}
            </div>
            <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.5rem' }}>
              Quét QR code để tự động điền thông tin chuyển khoản
            </p>
          </div>

          <div style={{
            backgroundColor: '#fff3cd',
            color: '#856404',
            padding: '1rem',
            borderRadius: '4px',
            fontSize: '0.875rem'
          }}>
            <strong>Lưu ý:</strong> Sau khi chuyển khoản, vui lòng đợi admin phê duyệt. Thời gian xử lý: 24-48 giờ.
          </div>
        </div>
      )}

      {/* Payment History */}
      {payments.length > 0 && (
        <div style={{
          backgroundColor: '#fff',
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '1.5rem'
        }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Lịch sử thanh toán</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f5f5f5' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Mã thanh toán</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Gói</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Trạng thái</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Ngày tạo</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Ngày duyệt</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(payment => (
                  <tr key={payment.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.75rem', fontFamily: 'monospace' }}>{payment.paymentCode}</td>
                    <td style={{ padding: '0.75rem' }}>{payment.plan}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        backgroundColor: 
                          payment.status === 'APPROVED' ? '#d4edda' :
                          payment.status === 'PENDING' ? '#fff3cd' :
                          '#f8d7da',
                        color:
                          payment.status === 'APPROVED' ? '#155724' :
                          payment.status === 'PENDING' ? '#856404' :
                          '#721c24'
                      }}>
                        {payment.status === 'APPROVED' ? 'Đã duyệt' :
                         payment.status === 'PENDING' ? 'Chờ duyệt' :
                         'Từ chối'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: '#666' }}>
                      {new Date(payment.createdAt).toLocaleString('vi-VN')}
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: '#666' }}>
                      {payment.approvedAt ? new Date(payment.approvedAt).toLocaleString('vi-VN') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  )
}

