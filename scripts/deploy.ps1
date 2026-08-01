# @powershell -NoProfile -ExecutionPolicy Unrestricted -Command "& 'scripts/deploy.ps1' @args"
# powershell -ExecutionPolicy Bypass -File .\scripts\deploy.ps1

param(
    [Parameter(Position=0)]
    [ValidateSet("pages", "vercel", "heroku", "docker", "all")]
    [string]$DeployTarget = "all"
)

function Deploy-Pages {
    Write-Host "📄 Setting up GitHub Pages..." -ForegroundColor Cyan
    Write-Host "✓ GitHub Pages enabled via Actions workflow" -ForegroundColor Green
    Write-Host "  Access at: https://falk-21.github.io/Beauty_AI/"
}

function Deploy-Vercel {
    Write-Host "🎯 Deploying Frontend to Vercel..." -ForegroundColor Cyan
    
    if (-not (Get-Command vercel -ErrorAction SilentlyContinue)) {
        Write-Host "❌ Vercel CLI not installed" -ForegroundColor Red
        Write-Host "Install with: npm i -g vercel"
        return $false
    }
    
    Push-Location frontend
    vercel --prod
    Pop-Location
    
    Write-Host "✓ Frontend deployed to Vercel" -ForegroundColor Green
    return $true
}

function Deploy-Heroku {
    Write-Host "🎯 Deploying Backend to Heroku..." -ForegroundColor Cyan
    
    if (-not (Get-Command heroku -ErrorAction SilentlyContinue)) {
        Write-Host "❌ Heroku CLI not installed" -ForegroundColor Red
        Write-Host "Install with: npm i -g heroku"
        return $false
    }
    
    Push-Location backend
    
    if (-not (Test-Path "Procfile")) {
        "web: uvicorn main:app --host 0.0.0.0 --port `$PORT" | Out-File Procfile -Encoding ASCII
        Write-Host "✓ Procfile created" -ForegroundColor Green
    }
    
    heroku login
    git push heroku main
    
    Pop-Location
    Write-Host "✓ Backend deployed to Heroku" -ForegroundColor Green
    return $true
}

function Deploy-Docker {
    Write-Host "🐳 Building and pushing Docker images..." -ForegroundColor Cyan
    
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        Write-Host "❌ Docker not installed" -ForegroundColor Red
        return $false
    }
    
    Write-Host "  Building backend..." -ForegroundColor Yellow
    docker build -f Dockerfile.backend -t falk-21/beauty-ai-backend:latest .
    
    Write-Host "  Building frontend..." -ForegroundColor Yellow
    docker build -f Dockerfile.frontend -t falk-21/beauty-ai-frontend:latest .
    
    Write-Host "  Login to Docker Hub..." -ForegroundColor Yellow
    docker login
    
    Write-Host "  Pushing images..." -ForegroundColor Yellow
    docker push falk-21/beauty-ai-backend:latest
    docker push falk-21/beauty-ai-frontend:latest
    
    Write-Host "✓ Docker images pushed to Docker Hub" -ForegroundColor Green
    return $true
}

# Main script
Write-Host "🚀 Beauty AI Deployment Script" -ForegroundColor Green
Write-Host "==============================" -ForegroundColor Green
Write-Host ""

switch ($DeployTarget) {
    "pages" { Deploy-Pages }
    
    "vercel" { Deploy-Vercel | Out-Null }
    
    "heroku" { Deploy-Heroku | Out-Null }
    
    "docker" { Deploy-Docker | Out-Null }
    
    "all" {
        Write-Host "🎯 Deploying to all platforms..." -ForegroundColor Yellow
        Write-Host ""
        
        Deploy-Pages
        Write-Host ""
        
        if (Deploy-Vercel) { Write-Host "" }
        else { Write-Host "⚠️  Skipping Vercel (not installed)" -ForegroundColor Yellow; Write-Host "" }
        
        if (Deploy-Heroku) { Write-Host "" }
        else { Write-Host "⚠️  Skipping Heroku (not installed)" -ForegroundColor Yellow; Write-Host "" }
        
        if (Deploy-Docker) { }
        else { Write-Host "⚠️  Skipping Docker (not installed)" -ForegroundColor Yellow }
        
        Write-Host ""
        Write-Host "✅ Deployment complete!" -ForegroundColor Green
    }
    
    default {
        Write-Host "Usage: .\scripts\deploy.ps1 [pages|vercel|heroku|docker|all]" -ForegroundColor Yellow
        exit 1
    }
}
