import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || 'localhost',

    // File Paths
    rootDir: path.resolve(__dirname, '../../'),
    uploadDir: process.env.UPLOAD_DIR || 'uploads/generated',

    // Security
    jwtSecret: process.env.JWT_SECRET || 'dev-secret',
    corsOrigins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],

    // Limits
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
        max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '60', 10),
        generateMax: parseInt(process.env.GENERATE_RATE_LIMIT_MAX || '5', 10),
    },

    logging: {
        level: process.env.LOG_LEVEL || 'info',
    }
};
