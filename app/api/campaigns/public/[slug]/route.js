// Public campaign endpoint (no auth required)
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request, context) {
  try {
    const params = await context.params
    const slug = params.slug

    // Get campaign by slug (only active campaigns)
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

    if (!campaign) {
      return NextResponse.json(
        { error: 'Không tìm thấy campaign' },
        { status: 404 }
      )
    }

    return NextResponse.json({ campaign })
  } catch (error) {
    console.error('Get campaign by slug error:', error)
    return NextResponse.json(
      { error: 'Lỗi khi lấy thông tin campaign' },
      { status: 500 }
    )
  }
}

