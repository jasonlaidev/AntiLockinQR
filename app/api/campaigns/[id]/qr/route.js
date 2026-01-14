// QR code endpoint for campaign
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/utils'
import { generateQRCodeDataURL, generateCampaignQRURL } from '@/lib/qrcode'

export async function GET(request, context) {
  try {
    const authUser = await getAuthUser()
    if (!authUser) {
      return NextResponse.json(
        { error: 'Không được xác thực' },
        { status: 401 }
      )
    }

    const params = await context.params
    const campaignId = parseInt(params.id)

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

    // Get campaign and verify it belongs to user's shop
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: campaignId,
        shopId: shop.id,
      },
    })

    if (!campaign) {
      return NextResponse.json(
        { error: 'Không tìm thấy campaign' },
        { status: 404 }
      )
    }

    // Generate QR code URL
    const baseURL = request.nextUrl.origin
    const qrURL = generateCampaignQRURL(campaign.slug, baseURL)

    // Generate QR code image (data URL)
    const qrCodeDataURL = await generateQRCodeDataURL(qrURL)

    return NextResponse.json({
      qrCode: qrCodeDataURL,
      url: qrURL,
      slug: campaign.slug,
    })
  } catch (error) {
    console.error('QR code generation error:', error)
    return NextResponse.json(
      { error: 'Lỗi khi tạo QR code' },
      { status: 500 }
    )
  }
}

