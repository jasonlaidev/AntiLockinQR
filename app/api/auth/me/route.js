// Get current user endpoint
import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/utils'

export async function GET() {
  try {
    const authUser = await getAuthUser()
    
    if (!authUser) {
      return NextResponse.json(
        { error: 'Không được xác thực' },
        { status: 401 }
      )
    }

    return NextResponse.json({ user: authUser })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Lỗi khi lấy thông tin user' },
      { status: 500 }
    )
  }
}

