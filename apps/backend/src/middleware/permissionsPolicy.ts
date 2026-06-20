/**
 * Permissions Policy Middleware
 * Sets helpful headers for microphone and camera access
 */

import { Request, Response, NextFunction } from 'express'

/**
 * Set Permissions-Policy header for microphone and camera
 */
export function permissionsPolicy(req: Request, res: Response, next: NextFunction) {
  // Set Permissions-Policy header
  res.setHeader(
    'Permissions-Policy',
    'microphone=(self), camera=(self), geolocation=(), payment=()'
  )
  
  // Set CORS headers for media access
  const origin = req.headers.origin
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Credentials', 'true')
  }
  
  // Allow specific headers for media requests
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Requested-With'
  )
  
  // Allow methods
  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, DELETE, OPTIONS'
  )
  
  next()
}

