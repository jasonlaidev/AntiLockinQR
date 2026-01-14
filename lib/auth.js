// Authentication utilities
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret-in-production'
const JWT_EXPIRES_IN = '7d'

// Hash password
export async function hashPassword(password) {
  return bcrypt.hash(password, 10)
}

// Verify password
export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash)
}

// Generate JWT token
export function generateToken(userId, email, name) {
  return jwt.sign(
    { userId, email, name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
}

// Verify JWT token
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

