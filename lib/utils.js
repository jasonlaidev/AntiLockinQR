// Utility functions
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'

// Generate slug from text
export function generateSlug(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric with hyphen
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
    .substring(0, 100) // Limit length
}

// Make slug unique by appending number if needed
export async function makeUniqueSlug(prisma, shopId, baseSlug) {
  let slug = baseSlug
  let counter = 1

  while (true) {
    const existing = await prisma.campaign.findFirst({
      where: {
        shopId,
        slug,
      },
    })

    if (!existing) {
      return slug
    }

    slug = `${baseSlug}-${counter}`
    counter++
  }
}

// Get authenticated user from cookie
export async function getAuthUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value

  if (!token) {
    return null
  }

  return verifyToken(token)
}

// Check if shop can create campaign based on plan limits
export async function canCreateCampaign(prisma, shop) {
  // Check if trial has expired
  const now = new Date()
  const isTrialExpired = shop.trialEndsAt && new Date(shop.trialEndsAt) < now

  // If trial expired and plan is TRIAL, downgrade to FREE and stop service
  if (isTrialExpired && shop.plan === 'TRIAL') {
    // Update shop plan to FREE
    await prisma.shop.update({
      where: { id: shop.id },
      data: { plan: 'FREE' },
    })
    shop.plan = 'FREE'
  }

  // Get current active campaigns count
  const activeCampaignsCount = await prisma.campaign.count({
    where: {
      shopId: shop.id,
      status: 'ACTIVE',
    },
  })

  // Determine plan limits
  let limit
  let effectivePlan = shop.plan

  if (shop.plan === 'TRIAL') {
    // Trial uses BASIC plan limits (1 campaign)
    limit = 1
    effectivePlan = 'TRIAL (BASIC)'
  } else if (shop.plan === 'BASIC') {
    limit = 1
  } else if (shop.plan === 'PRO') {
    limit = 5
  } else {
    // FREE plan: 0 campaigns
    limit = 0
  }

  // Check if limit exceeded
  if (activeCampaignsCount >= limit) {
    if (shop.plan === 'TRIAL' && isTrialExpired) {
      return {
        allowed: false,
        message: 'Trial đã hết hạn. Vui lòng nâng cấp để tiếp tục sử dụng.',
        reason: 'TRIAL_EXPIRED',
        currentCount: activeCampaignsCount,
        limit: limit,
        effectivePlan: effectivePlan,
      }
    } else if (shop.plan === 'TRIAL') {
      return {
        allowed: false,
        message: `Bạn đã đạt giới hạn ${limit} campaign cho gói ${effectivePlan}. Nâng cấp lên PRO để tạo thêm campaigns.`,
        reason: 'LIMIT_EXCEEDED',
        currentCount: activeCampaignsCount,
        limit: limit,
        effectivePlan: effectivePlan,
      }
    } else if (shop.plan === 'FREE') {
      return {
        allowed: false,
        message: 'Gói FREE không cho phép tạo campaign. Vui lòng nâng cấp để sử dụng.',
        reason: 'FREE_PLAN_LIMIT',
        currentCount: activeCampaignsCount,
        limit: limit,
        effectivePlan: effectivePlan,
      }
    } else {
      return {
        allowed: false,
        message: `Bạn đã đạt giới hạn ${limit} campaign cho gói ${shop.plan}. Nâng cấp lên PRO để tạo thêm campaigns.`,
        reason: 'LIMIT_EXCEEDED',
        currentCount: activeCampaignsCount,
        limit: limit,
        effectivePlan: effectivePlan,
      }
    }
  }

  return {
    allowed: true,
    currentCount: activeCampaignsCount,
    limit: limit,
    effectivePlan: effectivePlan,
  }
}
