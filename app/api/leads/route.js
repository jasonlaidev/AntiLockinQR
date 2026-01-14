// Leads collection endpoint
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/utils'
import { leadSchema } from '@/lib/validation'

// Get client IP address
function getClientIP(request) {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  if (realIP) {
    return realIP
  }
  
  return null
}

// GET - List leads for authenticated user's shop
export async function GET(request) {
  try {
    const authUser = await getAuthUser()
    if (!authUser) {
      return NextResponse.json(
        { error: 'Không được xác thực' },
        { status: 401 }
      )
    }

    // Get user's shop
    const shop = await prisma.shop.findUnique({
      where: { userId: authUser.userId },
    })

    if (!shop) {
      return NextResponse.json(
        { error: 'Không tìm thấy cửa hàng' },
        { status: 404 }
      )
    }

    const campaignId = request.nextUrl.searchParams.get('campaign_id')

    let leads
    if (campaignId) {
      // Verify campaign belongs to shop
      const campaign = await prisma.campaign.findFirst({
        where: {
          id: parseInt(campaignId),
          shopId: shop.id,
        },
      })

      if (!campaign) {
        return NextResponse.json(
          { error: 'Không tìm thấy campaign' },
          { status: 404 }
        )
      }

      leads = await prisma.lead.findMany({
        where: { campaignId: parseInt(campaignId) },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          phone: true,
          email: true,
          ipAddress: true,
          createdAt: true,
        },
      })
    } else {
      // Get all leads for shop's campaigns
      const campaigns = await prisma.campaign.findMany({
        where: { shopId: shop.id },
        select: { id: true },
      })

      const campaignIds = campaigns.map(c => c.id)

      leads = await prisma.lead.findMany({
        where: {
          campaignId: { in: campaignIds },
        },
        orderBy: { createdAt: 'desc' },
        include: {
          campaign: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      })
    }

    return NextResponse.json({ leads })
  } catch (error) {
    console.error('Get leads error:', error)
    return NextResponse.json(
      { error: 'Lỗi khi lấy danh sách leads' },
      { status: 500 }
    )
  }
}

// POST - Collect lead from campaign landing page
export async function POST(request) {
  try {
    const body = await request.json()
    
    // Validate input
    const validationResult = leadSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.errors[0].message },
        { status: 400 }
      )
    }

    const { campaignSlug, phone, email } = validationResult.data

    // Find campaign by slug (only ACTIVE campaigns)
    const campaign = await prisma.campaign.findFirst({
      where: {
        slug: campaignSlug,
        status: 'ACTIVE',
      },
    })

    if (!campaign) {
      return NextResponse.json(
        { error: 'Campaign không tồn tại hoặc đã bị tạm ngừng' },
        { status: 404 }
      )
    }

    // Check if lead already exists (prevent duplicate)
    const existingLead = await prisma.lead.findFirst({
      where: {
        campaignId: campaign.id,
        phone: phone.trim(),
      },
    })

    if (existingLead) {
      return NextResponse.json(
        { 
          error: 'Bạn đã tham gia campaign này rồi',
          alreadyClaimed: true 
        },
        { status: 400 }
      )
    }

    // Get client IP
    const ipAddress = getClientIP(request)

    // Create lead
    const lead = await prisma.lead.create({
      data: {
        campaignId: campaign.id,
        phone: phone.trim(),
        email: email?.trim() || null,
        ipAddress: ipAddress,
      },
      select: {
        id: true,
        phone: true,
        email: true,
        createdAt: true,
      },
    })

    // Mock voucher sending (console.log)
    console.log('[VOUCHER] Would send voucher to:', {
      campaignId: campaign.id,
      campaignSlug: campaign.slug,
      phone: lead.phone,
      email: lead.email,
      timestamp: lead.createdAt,
    })

    return NextResponse.json({
      success: true,
      message: 'Cảm ơn bạn đã tham gia!',
      lead: {
        id: lead.id,
        createdAt: lead.createdAt,
      },
    }, { status: 201 })
  } catch (error) {
    console.error('Create lead error:', error)
    
    // Handle unique constraint violation (duplicate phone for same campaign)
    if (error.code === 'P2002') {
      return NextResponse.json(
        { 
          error: 'Bạn đã tham gia campaign này rồi',
          alreadyClaimed: true 
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Lỗi khi lưu thông tin' },
      { status: 500 }
    )
  }
}
