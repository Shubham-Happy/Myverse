# Setup Script for DocsVerse (Node.js)

Write-Host "🚀 Setting up DocsVerse Backend..." -ForegroundColor Green

# 1. Install Dependencies
Write-Host "`n📦 Installing NPM packages..." -ForegroundColor Yellow
call npm install
call npx playwright install chromium

# 2. Database Setup
Write-Host "`n🗄️ Setting up Database..." -ForegroundColor Yellow
call npx prisma generate
call npx prisma migrate dev --name init

# 3. Seed Data
Write-Host "`n🌱 Seeding Templates..." -ForegroundColor Yellow
call npm run seed:templates

# 4. Start Server
Write-Host "`n✅ Setup Complete! Starting server..." -ForegroundColor Green
Write-Host "Visit http://localhost:3000" -ForegroundColor Cyan
call npm run dev
