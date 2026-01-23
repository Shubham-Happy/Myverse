import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import cors from 'cors';
import { config } from '../config';
import { logger } from '../utils/logger';
import xss from 'xss-clean';

// 1. Helmet Security Headers
export const secureHeaders = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"], // Allow Tailwind CDN
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:", "blob:"],
            connectSrc: ["'self'"],
            upgradeInsecureRequests: [],
        },
    },
    crossOriginEmbedderPolicy: false,
});

// 2. CORS Configuration - Strict
const allowedOrigins = [config.corsOrigins, 'http://localhost:3000', 'http://127.0.0.1:3000'];

export const corsOptions = cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1 || !process.env.NODE_ENV || process.env.NODE_ENV === 'development') {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
});

// 3. Rate Limiters
export const generalLimiter = rateLimit({
    windowMs: config.rateLimit.windowMs || 15 * 60 * 1000, // 15 minutes default
    max: config.rateLimit.max || 100,
    message: { error: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});

export const generationLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 5, // 5 requests per minute per IP for generation
    message: { error: 'Generation limit exceeded. Please wait a minute.' },
    handler: (req, res, next, options) => {
        logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
        res.status(429).json(options.message);
    }
});

// 4. Input Sanitization
// Using xss-clean for basic sanitization of req.body, req.query, and req.params
export const sanitizeInputs = xss();

// Path Traversal Check for Downloads
export const validateDownloadPath = (req: Request, res: Response, next: NextFunction) => {
    const token = req.params.token;
    if (!token || !/^[a-zA-Z0-9-_]+$/.test(token)) {
        return res.status(400).json({ error: 'Invalid token format' });
    }
    next();
};

