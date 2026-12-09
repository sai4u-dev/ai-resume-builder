import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { ApiError } from './http.js'

const TOKEN_TTL = process.env.JWT_EXPIRES_IN || '7d'

function getSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    throw new ApiError(500, 'JWT_SECRET must be configured with at least 32 characters')
  }
  return secret
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash)
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      name: user.name,
    },
    getSecret(),
    { expiresIn: TOKEN_TTL, issuer: 'resumeai' },
  )
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, getSecret(), { issuer: 'resumeai' })
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(401, 'Invalid or expired token')
  }
}

export function requireAuth(req) {
  const header = req.headers.authorization || req.headers.Authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) throw new ApiError(401, 'Missing bearer token')
  return verifyToken(token)
}

export function optionalAuth(req) {
  try {
    return requireAuth(req)
  } catch {
    return null
  }
}

export function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  }
}
