# Setup Script for DocsVerse (Node.js)
$ErrorActionPreference = 'Stop'

Write-Host "🚀 Setting up DocsVerse Backend..." -ForegroundColor Green

# 1. Install Dependencies
Write-Host "`n📦 Installing NPM packages..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) { Write-Error "npm install failed"; exit 1 }

Write-Host "   Installing Playwright browsers..." -ForegroundColor Yellow
npx playwright install chromium
if ($LASTEXITCODE -ne 0) { Write-Warning "Playwright install failed. You may need to run 'npx playwright install' manually." }

# 2. Database Setup
Write-Host "`n🗄️ Setting up Database..." -ForegroundColor Yellow
Write-Host "   Generating Prisma Client..." -ForegroundColor Cyan
npx prisma generate
if ($LASTEXITCODE -ne 0) { Write-Error "Prisma generate failed"; exit 1 }

Write-Host "   Running Migrations..." -ForegroundColor Cyan
npx prisma migrate dev --name init
if ($LASTEXITCODE -ne 0) { Write-Error "Database migration failed"; exit 1 }

# 3. Seed Data
Write-Host "`n🌱 Seeding Templates..." -ForegroundColor Yellow
npm run seed:templates
if ($LASTEXITCODE -ne 0) { Write-Error "Seeding failed"; exit 1 }

# 4. Start Server
Write-Host "`n✅ Setup Complete! Starting server..." -ForegroundColor Green
Write-Host "   Open http://localhost:3000 in your browser" -ForegroundColor Cyan
Write-Host "   (Press Ctrl+C to stop)" -ForegroundColor Gray
npm run dev
