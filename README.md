# DocsVerse - Node.js Backend

Production-ready MVP backend for DocsVerse document generator.

## 🛠 Tech Stack
- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Database**: Prisma + SQLite (dev) / PostgreSQL (prod)
- **PDF Engine**: Playwright
- **Views**: Handlebars
- **Security**: Helmet, CORS, Ratelimiting, Zod

## 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```
   *Note: This will also install Playwright browsers.*

2. **Initialize Database**
   ```bash
   npx prisma migrate dev --name init
   ```

3. **Seed Templates**
   ```bash
   npm run seed:templates
   ```

4. **Start Dev Server**
   ```bash
   npm run dev
   ```
   Visit: http://localhost:3000

## 📂 Project Structure
```
src/
├── config/         # App configuration
├── controllers/    # Request handlers
├── services/       # Business logic (PDF, DB)
├── middleware/     # Security checks
├── validators/     # Zod schemas
└── server.ts       # Entry point
views/              # Handlebars templates
prisma/             # DB schema
```

## 🔒 Security Notes
- Rate limiting is active (5 gens/min/IP)
- Inputs are sanitized for XSS
- PDFs generated in sandboxed browser
- Secure headers via Helmet
