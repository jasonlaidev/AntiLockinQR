// Campaigns dashboard page
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function CampaignsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [campaigns, setCampaigns] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    // Check auth and load campaigns
    Promise.all([
      fetch('/api/auth/me').then(res => res.json()),
      fetch('/api/campaigns').then(res => res.json())
    ])
      .then(([authRes, campaignsRes]) => {
        if (!authRes.user) {
          router.push('/')
          return
        }
        if (campaignsRes.error) {
          setError(campaignsRes.error)
        } else {
          setCampaigns(campaignsRes.campaigns || [])
        }
        setLoading(false)
      })
      .catch(err => {
        setError('Lỗi khi tải dữ liệu')
        setLoading(false)
      })
  }, [router])

  const handleViewQR = async (campaignId) => {
    try {
      const res = await fetch(`/api/campaigns/${campaignId}/qr`)
      const data = await res.json()
      
      if (data.qrCode) {
        // Open QR code in new window
        const newWindow = window.open('', '_blank')
        newWindow.document.write(`
          <html>
            <head><title>QR Code</title></head>
            <body style="text-align:center;padding:2rem;font-family:system-ui">
              <h1>QR Code</h1>
              <img src="${data.qrCode}" alt="QR Code" style="max-width:400px;margin:1rem 0" />
              <p>URL: ${data.url}</p>
              <p>Slug: ${data.slug}</p>
            </body>
          </html>
        `)
      }
    } catch (err) {
      alert('Lỗi khi tải QR code')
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
        <h1 style={{ fontSize: '2rem', margin: 0 }}>Quản lý Campaigns</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <a 
            href="/dashboard/campaigns/new"
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#28a745',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '4px',
              fontWeight: '500'
            }}
          >
            + Tạo Campaign
          </a>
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

      {campaigns.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
          <p style={{ fontSize: '1.125rem', color: '#666', marginBottom: '1.5rem' }}>
            Chưa có campaign nào. Tạo campaign đầu tiên của bạn!
          </p>
          <a 
            href="/dashboard/campaigns/new"
            style={{
              display: 'inline-block',
              padding: '0.75rem 1.5rem',
              backgroundColor: '#28a745',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '4px',
              fontWeight: '500',
              fontSize: '1rem'
            }}
          >
            + Tạo Campaign Mới
          </a>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {campaigns.map(campaign => (
            <div 
              key={campaign.id}
              style={{
                backgroundColor: '#fff',
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '1.5rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.5rem 0' }}>
                    {campaign.name}
                  </h2>
                  <p style={{ color: '#666', margin: '0 0 0.5rem 0' }}>
                    <strong>Tiêu đề:</strong> {campaign.landingTitle}
                  </p>
                  <p style={{ color: '#666', margin: '0 0 0.5rem 0' }}>
                    <strong>Phần thưởng:</strong> {campaign.rewardText}
                  </p>
                  <p style={{ color: '#666', margin: '0', fontSize: '0.875rem' }}>
                    Slug: <code>{campaign.slug}</code> | 
                    Trạng thái: <span style={{ 
                      color: campaign.status === 'ACTIVE' ? '#28a745' : '#6c757d',
                      fontWeight: '500'
                    }}>
                      {campaign.status === 'ACTIVE' ? 'Đang hoạt động' : 'Tạm ngừng'}
                    </span>
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                  <button
                    onClick={() => handleViewQR(campaign.id)}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#007bff',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.875rem'
                    }}
                  >
                    Xem QR Code
                  </button>
                  <a
                    href={`/c/${campaign.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#28a745',
                      color: 'white',
                      textDecoration: 'none',
                      borderRadius: '4px',
                      fontSize: '0.875rem',
                      textAlign: 'center'
                    }}
                  >
                    Xem Landing Page
                  </a>
                </div>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#999', margin: 0 }}>
                Tạo lúc: {new Date(campaign.createdAt).toLocaleString('vi-VN')}
              </p>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}

