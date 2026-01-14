// Campaigns endpoints
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser, canCreateCampaign } from '@/lib/utils'
import { generateSlug, makeUniqueSlug } from '@/lib/utils'
import { campaignSchema } from '@/lib/validation'

// GET - List campaigns for authenticated user's shop
export async function GET() {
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

    // Get campaigns for this shop
    const campaigns = await prisma.campaign.findMany({
      where: { shopId: shop.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        slug: true,
        landingTitle: true,
        rewardText: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({ campaigns })
  } catch (error) {
    console.error('Get campaigns error:', error)
    return NextResponse.json(
      { error: 'Lỗi khi lấy danh sách campaigns' },
      { status: 500 }
    )
  }
}

// POST - Create new campaign
export async function POST(request) {
  try {
    const authUser = await getAuthUser()
    if (!authUser) {
      return NextResponse.json(
        { error: 'Không được xác thực' },
        { status: 401 }
      )
    }

    const body = await request.json()

    // Validate input
    const validationResult = campaignSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.errors[0].message },
        { status: 400 }
      )
    }

    const { name, landingTitle, rewardText } = validationResult.data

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

    // Check plan limits
    const canCreate = await canCreateCampaign(prisma, shop)
    if (!canCreate.allowed) {
      return NextResponse.json(
        { 
          error: canCreate.message,
          reason: canCreate.reason,
          currentCount: canCreate.currentCount,
          limit: canCreate.limit,
        },
        { status: 403 }
      )
    }

    // Generate slug from campaign name
    const baseSlug = generateSlug(name)
    const slug = await makeUniqueSlug(prisma, shop.id, baseSlug)

    // Create campaign
    const campaign = await prisma.campaign.create({
      data: {
        shopId: shop.id,
        name,
        slug,
        landingTitle,
        rewardText,
        status: 'ACTIVE',
      },
      select: {
        id: true,
        name: true,
        slug: true,
        landingTitle: true,
        rewardText: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({ campaign }, { status: 201 })
  } catch (error) {
    console.error('Create campaign error:', error)
    
    // Handle unique constraint violation
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Slug đã tồn tại cho cửa hàng này' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Lỗi khi tạo campaign' },
      { status: 500 }
    )
  }
}

