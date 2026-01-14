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

