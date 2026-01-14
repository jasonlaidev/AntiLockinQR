'use client'

import { useState } from 'react'

export default function CampaignForm({ campaignSlug }) {
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          campaignSlug: campaignSlug,
          phone: phone.trim(),
          email: email.trim() || null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Có lỗi xảy ra')
        setIsSubmitting(false)
        return
      }

      setSuccess(true)
      setPhone('')
      setEmail('')
      
      // Mock voucher sending (console.log)
      console.log('[VOUCHER] Would send voucher to:', {
        phone: phone.trim(),
        email: email.trim() || null,
        campaignSlug,
      })
    } catch (err) {
      setError('Có lỗi xảy ra, vui lòng thử lại')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (success) {
    return (
      <div style={{
        backgroundColor: '#d4edda',
        color: '#155724',
        padding: '1rem',
        borderRadius: '8px',
        textAlign: 'center'
      }}>
        <p style={{ margin: 0, fontWeight: 'bold' }}>
          Cảm ơn bạn đã tham gia!
        </p>
        <p style={{ margin: '0.5rem 0 0 0' }}>
          Chúng tôi sẽ liên hệ với bạn sớm nhất.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div>
        <label htmlFor="phone" style={{ 
          display: 'block', 
          marginBottom: '0.5rem',
          fontWeight: '500'
        }}>
          Số điện thoại <span style={{ color: 'red' }}>*</span>
        </label>
        <input
          type="tel"
          id="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          placeholder="Nhập số điện thoại"
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '1rem',
            boxSizing: 'border-box'
          }}
        />
      </div>

      <div>
        <label htmlFor="email" style={{ 
          display: 'block', 
          marginBottom: '0.5rem',
          fontWeight: '500'
        }}>
          Email (tùy chọn)
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Nhập email"
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '1rem',
            boxSizing: 'border-box'
          }}
        />
      </div>

      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '0.75rem',
          borderRadius: '4px',
          fontSize: '0.875rem'
        }}>
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        style={{
          backgroundColor: '#007bff',
          color: 'white',
          padding: '0.75rem 1.5rem',
          border: 'none',
          borderRadius: '4px',
          fontSize: '1rem',
          fontWeight: '500',
          cursor: isSubmitting ? 'not-allowed' : 'pointer',
          opacity: isSubmitting ? 0.6 : 1
        }}
      >
        {isSubmitting ? 'Đang xử lý...' : 'Gửi thông tin'}
      </button>
    </form>
  )
}

