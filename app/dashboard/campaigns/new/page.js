// Create new campaign page
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function NewCampaignPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    landingTitle: '',
    rewardText: '',
  })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/campaigns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Lỗi khi tạo campaign')
        setIsSubmitting(false)
        return
      }

      // Redirect to campaigns list
      router.push('/dashboard/campaigns')
    } catch (err) {
      console.error('Create campaign error:', err)
      setError('Có lỗi xảy ra, vui lòng thử lại')
      setIsSubmitting(false)
    }
  }

  return (
    <main style={{
      maxWidth: '800px',
      margin: '0 auto',
      padding: '2rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', margin: 0 }}>Tạo Campaign Mới</h1>
        <a
          href="/dashboard/campaigns"
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#6c757d',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px'
          }}
        >
          ← Quay lại
        </a>
      </div>

      <form onSubmit={handleSubmit} style={{
        backgroundColor: '#fff',
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '2rem'
      }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <label htmlFor="name" style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '500',
            fontSize: '1rem'
          }}>
            Tên Campaign <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Ví dụ: Khuyến mãi tháng 1"
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem',
              boxSizing: 'border-box'
            }}
          />
          <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.25rem' }}>
            Tên này chỉ hiển thị trong dashboard của bạn
          </p>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label htmlFor="landingTitle" style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '500',
            fontSize: '1rem'
          }}>
            Tiêu đề Landing Page <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            type="text"
            id="landingTitle"
            name="landingTitle"
            value={formData.landingTitle}
            onChange={handleChange}
            required
            placeholder="Ví dụ: Nhận ngay voucher 50.000đ"
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem',
              boxSizing: 'border-box'
            }}
          />
          <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.25rem' }}>
            Tiêu đề hiển thị trên trang landing page khi khách hàng quét QR
          </p>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label htmlFor="rewardText" style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '500',
            fontSize: '1rem'
          }}>
            Nội dung Phần thưởng <span style={{ color: 'red' }}>*</span>
          </label>
          <textarea
            id="rewardText"
            name="rewardText"
            value={formData.rewardText}
            onChange={handleChange}
            required
            rows={4}
            placeholder="Ví dụ: Nhập thông tin để nhận voucher 50.000đ. Áp dụng cho đơn hàng từ 200.000đ."
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem',
              boxSizing: 'border-box',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
          />
          <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.25rem' }}>
            Mô tả phần thưởng mà khách hàng sẽ nhận được
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#f8d7da',
            color: '#721c24',
            padding: '0.75rem',
            borderRadius: '4px',
            marginBottom: '1rem',
            fontSize: '0.875rem'
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          <a
            href="/dashboard/campaigns"
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#6c757d',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '4px',
              fontWeight: '500'
            }}
          >
            Hủy
          </a>
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              opacity: isSubmitting ? 0.6 : 1
            }}
          >
            {isSubmitting ? 'Đang tạo...' : 'Tạo Campaign'}
          </button>
        </div>
      </form>
    </main>
  )
}

