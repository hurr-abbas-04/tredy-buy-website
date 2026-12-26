import { ErrorRequestHandler, Request, Response, NextFunction } from 'express'
import { ZodError } from 'zod'

interface AppError extends Error {
  statusCode?: number
  isOperational?: boolean
}

export default function errorHandler(
  err: ErrorRequestHandler extends never ? AppError : AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  let error: AppError = { ...err } as AppError
  error.message = err.message

  // Zod validation errors
  if (err instanceof ZodError) {
    error.statusCode = 400
    error.message = 'Validation error'
    res.status(400).json({
      error: 'Validation error',
      details: err.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
    })
    return
  }

  // Prisma errors
  if (typeof (err as any).code === 'string' && (err as any).code.startsWith('P')) {
    error.statusCode = 400
    res.status(400).json({ error: 'Database error', message: err.message })
    return
  }

  const statusCode = error.statusCode || 500
  const isDev = process.env.NODE_ENV === 'development'

  res.status(statusCode).json({
    error: error.message || 'Internal server error',
    ...(isDev && { stack: err.stack }),
  })
}
