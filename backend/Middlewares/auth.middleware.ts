import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const authMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if(!authHeader || !authHeader.startsWith("Bearer")) {
        res.status(402).json({
            success: false,
            message: 'Authentication required'
        })

        return;
    }

    const token = authHeader.split(' ')[1]

    if(!token) {
        res.status(402).json({
            success: false,
            message: 'Invalid token'
        })
        return;
    }

    try{

        const decoded = jwt.verify(token, process.env.JWT_SECRET!)

        if (typeof decoded === 'string' || typeof decoded.id !== 'string') {
            res.status(402).json({
                success: false,
                message: 'Invalid token payload'
            })
            return;
        }

        req.user = {
            id : decoded.id,
        }
        next();

    } catch (err) {
        res.status(401).json({
                success: false,
                message: 'Invalid or expired token'
        });
    }
}
