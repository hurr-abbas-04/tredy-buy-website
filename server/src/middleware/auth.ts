import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../db'

export interface AuthRequest extends Request {
  user?: {
    id: string
    email: string
    role: string
    roleId?: string
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'

export function authenticate(req: AuthRequest, res: Response, next: NextFunction): void {
  const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '')

  if (!token) {
    res.status(401).json({ error: 'Authentication required' })
    return
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: string
      email: string
      role: string
      roleId?: string
    }
    req.user = decoded
    next()
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' })
  }
}

export function authorize(...allowedRoles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' })
      return
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' })
      return
    }
    next()
  }
}

export function generateToken(user: { id: string; email: string; role: string; roleId?: string }): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '7d' as any })
}

export function setAuthCookie(res: Response, token: string): void {
  const isSecure = process.env.SESSION_COOKIE_SECURE === 'true'
  res.cookie('token', token, {
    httpOnly: true,
    secure: isSecure,
    sameSite: (process.env.SESSION_COOKIE_SAME_SITE || 'Lax') as 'lax' | 'strict' | 'none',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  })
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie('token', { path: '/' })
}

export async function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' })
    return
  }

  if (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN') {
    res.status(403).json({ error: 'Admin access required' })
    return
  }

  next()
}

export { prisma }
