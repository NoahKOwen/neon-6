import rateLimit from 'express-rate-limit';

// Rate limiting for deposit/withdrawal endpoints (5 requests per 15 minutes per IP)
export const walletActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: {
    success: false,
    error: 'Too many wallet requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  keyGenerator: (req) => {
    // Use IP address as the key
    return req.ip || req.connection?.remoteAddress || 'unknown';
  },
  skip: (req) => {
    // Skip rate limiting for admin users if needed
    const userRole = (req as any).user?.role;
    return userRole === 'admin' || userRole === 'moderator';
  },
  onLimitReached: (req, res, options) => {
    console.warn(`Rate limit exceeded for IP: ${req.ip} on ${req.path}`);
  }
});

// Rate limiting for admin actions (stricter for sensitive operations)
export const adminActionLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // Limit each IP to 10 admin actions per 5 minutes
  message: {
    success: false,
    error: 'Too many admin actions from this IP, please try again later.',
    retryAfter: '5 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Combine IP and user ID for admin actions
    const userId = (req as any).user?.id || 'anonymous';
    const ip = req.ip || req.connection?.remoteAddress || 'unknown';
    return `${ip}:${userId}`;
  }
});

// General API rate limiting (higher limits for regular operations)
export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});