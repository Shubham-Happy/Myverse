import express from 'express';
import { create } from 'express-handlebars';
import path from 'path';
import { config } from './config';
import { logger } from './utils/logger';
import { secureHeaders, corsOptions, generalLimiter, sanitizeInputs } from './middleware/security';
import apiRoutes from './routes/api';
import viewRoutes from './routes/views';
import pinoHttp from 'pino-http';

const app = express();

// 1. Logging
app.use(pinoHttp({ logger }));

// 2. Security Middleware
app.use(secureHeaders);
app.use(corsOptions);
app.use(generalLimiter);
app.use(express.json({ limit: '100kb' })); // Body limit
app.use(sanitizeInputs);

// 3. View Engine Setup (Handlebars)
const hbs = create({
    extname: '.handlebars',
    defaultLayout: 'main',
    layoutsDir: path.join(config.rootDir, 'views/layouts'),
    partialsDir: path.join(config.rootDir, 'views/partials'),
    helpers: {
        eq: (a: any, b: any) => a === b,
        json: (obj: any) => JSON.stringify(obj)
    }
});
app.engine('.handlebars', hbs.engine);
app.set('view engine', '.handlebars');
app.set('views', path.join(config.rootDir, 'views'));

// 4. Static Files
// Serve from root for landing page assets (if any)
app.use(express.static(path.join(config.rootDir, 'public')));

// 5. Routes
app.use('/', viewRoutes);
app.use('/api', apiRoutes);
app.use('/download', apiRoutes); // Reusing controller logic but mounted here for /download/:token

// Health Check
app.get('/health', (req, res) => res.status(200).send('OK'));

// 6. Error Handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    logger.error(err);
    res.status(500).render('error', { layout: false, error: 'Internal Server Error' });
});

// Start Server
// Start Server
app.listen(config.port, config.host, () => {
    logger.info(`🚀 DocsVerse running at http://${config.host}:${config.port}`);
});

export default app;
