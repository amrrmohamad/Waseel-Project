import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
    const authHeader = req.headers["authorization"]; // check header
    if (!authHeader) {
        return res.status(401).json({ error: "No token provided" });
    }

    // Extract token from "Bearer <token>"
    const token = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : authHeader;

    jwt.verify(token, 'ntig13', (err, decoded) => {
        if (err) return res.status(401).json({ error: "Invalid token" }); // Changed from 404 to 401
        req.user = { id: decoded._id };
        next();
    });
};