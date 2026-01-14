// Leads dashboard page
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LeadsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [leads, setLeads] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    // Check auth and load leads
    Promise.all([
      fetch('/api/auth/me').then(res => res.json()),
      fetch('/api/leads').then(res => res.json())
    ])
      .then(([authRes, leadsRes]) => {
        if (!authRes.user) {
          router.push('/')
          return
        }
        if (leadsRes.error) {
          setError(leadsRes.error)
        } else {
          setLeads(leadsRes.leads || [])
        }
        setLoading(false)
      })
      .catch(err => {
        setError('Lỗi khi tải dữ liệu')
        setLoading(false)
      })
  }, [router])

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
        <h1 style={{ fontSize: '2rem', margin: 0 }}>Danh sách Leads</h1>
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

      {leads.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
          <p style={{ fontSize: '1.125rem', color: '#666' }}>
            Chưa có lead nào được thu thập.
          </p>
        </div>
      ) : (
        <div style={{ 
          overflowX: 'auto',
          backgroundColor: '#fff',
          border: '1px solid #ddd',
          borderRadius: '8px'
        }}>
          <table style={{ 
            width: '100%', 
            borderCollapse: 'collapse',
            fontSize: '0.875rem'
          }}>
            <thead>
              <tr style={{ backgroundColor: '#f5f5f5' }}>
                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid #ddd' }}>
                  Campaign
                </th>
                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid #ddd' }}>
                  Số điện thoại
                </th>
                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid #ddd' }}>
                  Email
                </th>
                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid #ddd' }}>
                  IP Address
                </th>
                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid #ddd' }}>
                  Thời gian
                </th>
              </tr>
            </thead>
            <tbody>
              {leads.map(lead => (
                <tr key={lead.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '1rem' }}>
                    {lead.campaign ? lead.campaign.name : 'N/A'}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {lead.phone}
                  </td>
                  <td style={{ padding: '1rem', color: lead.email ? '#000' : '#999' }}>
                    {lead.email || '-'}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.75rem', color: '#666' }}>
                    {lead.ipAddress || '-'}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.75rem', color: '#666' }}>
                    {new Date(lead.createdAt).toLocaleString('vi-VN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#666' }}>
        Tổng số: <strong>{leads.length}</strong> leads
      </div>
    </main>
  )
}

