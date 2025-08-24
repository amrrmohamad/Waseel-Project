import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {

    const authHeader = req.headers["authorization"]; // check header
    if (!authHeader) {
        return res.status(401).json({ error: "No token provided" });
    }

    jwt.verify(authHeader, 'ntig13', (err, decoded) => {
        if (err) return res.status(404).json({ error: "token error" });
        req.user = { id: decoded._id };
        next()
    })
}