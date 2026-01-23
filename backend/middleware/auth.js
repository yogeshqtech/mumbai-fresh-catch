const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');

// Session timeout in minutes (30 minutes of inactivity)
const SESSION_TIMEOUT_MINUTES = 30;

// Protect routes - require authentication
const protect = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route. Please log in.'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if token is blacklisted (revoked)
      const session = await Session.findOne({
        userId: decoded.id,
        tokenHash: hashToken(token)
      });

      if (session && session.isRevoked) {
        return res.status(401).json({
          success: false,
          message: 'Session has been revoked. Please log in again.'
        });
      }

      // Check session timeout (inactive for too long)
      if (session && session.lastActivity) {
        const inactiveMinutes = (Date.now() - session.lastActivity.getTime()) / (1000 * 60);
        if (inactiveMinutes > SESSION_TIMEOUT_MINUTES) {
          session.isRevoked = true;
          await session.save();
          return res.status(401).json({
            success: false,
            message: 'Session expired due to inactivity. Please log in again.'
          });
        }
        // Update last activity
        session.lastActivity = new Date();
        await session.save();
      }

      // Get user from token
      const user = await User.findById(decoded.id).select('-password -phoneOTP');

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found. Please log in again.'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Your account has been deactivated. Please contact support.'
        });
      }

      // Attach user and session to request
      req.user = user;
      req.session = session;
      req.token = token;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Please log in again.'
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during authentication'
    });
  }
};

// Optional authentication - doesn't require but attaches user if present
const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password -phoneOTP');
        if (user && user.isActive) {
          req.user = user;
        }
      } catch (error) {
        // Token invalid, but continue without user
      }
    }

    next();
  } catch (error) {
    next();
  }
};

// Hash token for storage (don't store raw tokens)
const crypto = require('crypto');
const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

// Generate JWT token (reduced to 2 hours for security)
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: '2h' }
  );
};

// Create session with device tracking
const createSession = async (userId, token, req) => {
  const tokenHash = hashToken(token);
  const decoded = jwt.decode(token);

  // Extract device info
  const userAgent = req.headers['user-agent'] || 'Unknown';
  const ipAddress = req.ip || req.connection.remoteAddress || 'Unknown';

  // Limit concurrent sessions (max 5 per user)
  const activeSessions = await Session.countDocuments({
    userId,
    isRevoked: false,
    expiresAt: { $gt: new Date() }
  });

  if (activeSessions >= 5) {
    // Revoke oldest session
    const oldestSession = await Session.findOne({
      userId,
      isRevoked: false
    }).sort({ createdAt: 1 });

    if (oldestSession) {
      oldestSession.isRevoked = true;
      await oldestSession.save();
    }
  }

  // Create new session
  const session = await Session.create({
    userId,
    tokenHash,
    userAgent,
    ipAddress,
    deviceInfo: parseUserAgent(userAgent),
    lastActivity: new Date(),
    expiresAt: new Date(decoded.exp * 1000)
  });

  return session;
};

// Parse user agent for device info
const parseUserAgent = (userAgent) => {
  const ua = userAgent.toLowerCase();
  let device = 'Desktop';
  let browser = 'Unknown';
  let os = 'Unknown';

  // Detect device type
  if (ua.includes('mobile')) device = 'Mobile';
  else if (ua.includes('tablet') || ua.includes('ipad')) device = 'Tablet';

  // Detect browser
  if (ua.includes('chrome')) browser = 'Chrome';
  else if (ua.includes('firefox')) browser = 'Firefox';
  else if (ua.includes('safari')) browser = 'Safari';
  else if (ua.includes('edge')) browser = 'Edge';

  // Detect OS
  if (ua.includes('windows')) os = 'Windows';
  else if (ua.includes('mac')) os = 'macOS';
  else if (ua.includes('linux')) os = 'Linux';
  else if (ua.includes('android')) os = 'Android';
  else if (ua.includes('iphone') || ua.includes('ipad')) os = 'iOS';

  return { device, browser, os };
};

// Revoke session (for logout)
const revokeSession = async (token) => {
  const tokenHash = hashToken(token);
  await Session.findOneAndUpdate(
    { tokenHash },
    { isRevoked: true }
  );
};

// Revoke all user sessions (for password change, security breach)
const revokeAllUserSessions = async (userId, exceptTokenHash = null) => {
  const query = { userId, isRevoked: false };
  if (exceptTokenHash) {
    query.tokenHash = { $ne: exceptTokenHash };
  }
  await Session.updateMany(query, { isRevoked: true });
};

// Verify token and return user data (for frontend token verification)
const verifyToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password -phoneOTP');
    return user;
  } catch (error) {
    return null;
  }
};

module.exports = {
  protect,
  optionalAuth,
  generateToken,
  verifyToken,
  createSession,
  revokeSession,
  revokeAllUserSessions,
  hashToken
};
