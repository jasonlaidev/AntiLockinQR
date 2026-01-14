// Leads collection endpoint
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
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

