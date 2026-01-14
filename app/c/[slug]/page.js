// Public landing page for campaign
import CampaignForm from './CampaignForm'
import prisma from '@/lib/prisma'

async function getCampaign(slug) {
  try {
    const campaign = await prisma.campaign.findFirst({
      where: {
        slug,
        status: 'ACTIVE',
      },
      select: {
        id: true,
        name: true,
        slug: true,
        landingTitle: true,
        rewardText: true,
      },
    })
    
    return campaign
  } catch (error) {
    console.error('Error fetching campaign:', error)
    return null
  }
}

export default async function CampaignPage({ params }) {
  const { slug } = await params
  const campaign = await getCampaign(slug)

  if (!campaign) {
    return (
      <main style={{ padding: '2rem', textAlign: 'center' }}>
        <h1>Không tìm thấy campaign</h1>
        <p>Campaign này không tồn tại hoặc đã bị tạm ngừng.</p>
      </main>
    )
  }

  return (
    <main style={{ 
      maxWidth: '600px', 
      margin: '0 auto', 
      padding: '2rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <h1 style={{ 
        fontSize: '1.5rem', 
        marginBottom: '1rem',
        textAlign: 'center'
      }}>
        Kích hoạt bảo hành / Nhận quà
      </h1>
      
      <div style={{ 
        backgroundColor: '#f5f5f5',
        padding: '1.5rem',
        borderRadius: '8px',
        marginBottom: '2rem'
      }}>
        <h2 style={{ 
          fontSize: '1.25rem', 
          marginBottom: '0.5rem'
        }}>
          {campaign.landingTitle}
        </h2>
        <p style={{ 
          color: '#666',
          marginBottom: '0.5rem'
        }}>
          {campaign.rewardText}
        </p>
      </div>

      <CampaignForm campaignSlug={slug} />
    </main>
  )
}
