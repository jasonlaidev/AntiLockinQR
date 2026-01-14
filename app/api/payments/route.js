// Payments endpoints
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/utils'

// GET - List payments for authenticated user's shop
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

    // Get payments for this shop
    const payments = await prisma.payment.findMany({
      where: { shopId: shop.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        plan: true,
        paymentCode: true,
        status: true,
        createdAt: true,
        approvedAt: true,
      },
    })

    return NextResponse.json({ payments })
  } catch (error) {
    console.error('Get payments error:', error)
    return NextResponse.json(
      { error: 'Lỗi khi lấy danh sách payments' },
      { status: 500 }
    )
  }
}

// POST - Create payment request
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
    const { plan } = body

    // Validate plan
    if (!plan || !['BASIC', 'PRO'].includes(plan)) {
      return NextResponse.json(
        { error: 'Plan không hợp lệ. Chọn BASIC hoặc PRO' },
        { status: 400 }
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

    // Generate payment code: ANTILOCKIN_{shopId}_{PLAN}
    const paymentCode = `ANTILOCKIN_${shop.id}_${plan}`

    // Check if payment code already exists
    const existingPayment = await prisma.payment.findUnique({
      where: { paymentCode },
    })

    if (existingPayment) {
      // Return existing payment if already exists
      return NextResponse.json({
        payment: {
          id: existingPayment.id,
          plan: existingPayment.plan,
          paymentCode: existingPayment.paymentCode,
          status: existingPayment.status,
          createdAt: existingPayment.createdAt,
          approvedAt: existingPayment.approvedAt,
        },
      })
    }

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        shopId: shop.id,
        plan: plan,
        paymentCode: paymentCode,
        status: 'PENDING',
      },
      select: {
        id: true,
        plan: true,
        paymentCode: true,
        status: true,
        createdAt: true,
        approvedAt: true,
      },
    })

    return NextResponse.json({ payment }, { status: 201 })
  } catch (error) {
    console.error('Create payment error:', error)
    
    // Handle unique constraint violation
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Payment code đã tồn tại' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Lỗi khi tạo payment' },
      { status: 500 }
    )
  }
}

