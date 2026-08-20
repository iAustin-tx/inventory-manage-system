const jwt = require('jsonwebtoken');

// Middleware to verify the token
exports.protect = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Check if Authorization header exists
    if (!authHeader) {
        return res.status(401).json({
            message: 'Not authorized, no token'
        });
    }

    // Expected format: Bearer <header.payload.signature>
    const [scheme, token] = authHeader.trim().split(/\s+/);

    if (scheme.toLowerCase() !== 'bearer' || !token || token.split('.').length !== 3) {
        return res.status(401).json({
            message: 'Not authorized, provide a valid Bearer JWT'
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: error.name === 'TokenExpiredError'
                ? 'Not authorized, token has expired. Please log in again'
                : 'Not authorized, token is invalid or its signature could not be verified'
        });
    }
};
