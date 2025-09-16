# NAMASTE-FHIR Integration Platform - Development Setup Script
# PowerShell script to set up and run the complete development environment

Write-Host "🚀 NAMASTE-FHIR Integration Platform Setup" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green

# Check prerequisites
function Test-Prerequisites {
    Write-Host "📋 Checking prerequisites..." -ForegroundColor Yellow
    
    # Check Node.js
    try {
        $nodeVersion = node --version
        Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
    } catch {
        Write-Host "❌ Node.js not found. Please install Node.js 18+ from https://nodejs.org" -ForegroundColor Red
        exit 1
    }
    
    # Check npm
    try {
        $npmVersion = npm --version
        Write-Host "✅ npm: v$npmVersion" -ForegroundColor Green
    } catch {
        Write-Host "❌ npm not found." -ForegroundColor Red
        exit 1
    }
    
    # Check Docker (optional)
    try {
        $dockerVersion = docker --version
        Write-Host "✅ Docker: $dockerVersion" -ForegroundColor Green
        $global:hasDocker = $true
    } catch {
        Write-Host "⚠️  Docker not found. You can still run services individually." -ForegroundColor Yellow
        $global:hasDocker = $false
    }
    
    # Check Docker Compose (optional)
    try {
        $composeVersion = docker-compose --version
        Write-Host "✅ Docker Compose: $composeVersion" -ForegroundColor Green
        $global:hasCompose = $true
    } catch {
        Write-Host "⚠️  Docker Compose not found. You can still run services individually." -ForegroundColor Yellow
        $global:hasCompose = $false
    }
}

# Create environment file
function Set-Environment {
    Write-Host "🔧 Setting up environment..." -ForegroundColor Yellow
    
    $envPath = ".\.env"
    if (!(Test-Path $envPath)) {
        Copy-Item ".\.env.example" $envPath
        Write-Host "✅ Created .env file from template" -ForegroundColor Green
        Write-Host "📝 Please edit .env file with your configuration before running services" -ForegroundColor Cyan
    } else {
        Write-Host "✅ .env file already exists" -ForegroundColor Green
    }
}

# Install dependencies
function Install-Dependencies {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    
    # Root dependencies
    if (Test-Path "package.json") {
        Write-Host "Installing root dependencies..." -ForegroundColor Cyan
        npm install
    }
    
    # API Gateway
    $gatewayPath = ".\services\api-gateway"
    if (Test-Path "$gatewayPath\package.json") {
        Write-Host "Installing API Gateway dependencies..." -ForegroundColor Cyan
        Set-Location $gatewayPath
        npm install
        Set-Location ..\..\..
    }
    
    # ABHA Auth Service
    $abhaPath = ".\services\abha-auth"
    if (Test-Path "$abhaPath\package.json") {
        Write-Host "Installing ABHA Auth dependencies..." -ForegroundColor Cyan
        Set-Location $abhaPath
        npm install
        Set-Location ..\..
    }
    
    # React Dashboard
    $frontendPath = ".\frontend\react-dashboard"
    if (Test-Path "$frontendPath\package.json") {
        Write-Host "Installing React Dashboard dependencies..." -ForegroundColor Cyan
        Set-Location $frontendPath
        npm install
        Set-Location ..\..
    }
    
    Write-Host "✅ All dependencies installed!" -ForegroundColor Green
}

# Create required directories
function New-Directories {
    Write-Host "📁 Creating required directories..." -ForegroundColor Yellow
    
    $directories = @(
        "logs",
        "data\uploads",
        "models",
        "uploads",
        "temp"
    )
    
    foreach ($dir in $directories) {
        if (!(Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
            Write-Host "✅ Created directory: $dir" -ForegroundColor Green
        }
    }
}

# Database setup
function Set-Database {
    Write-Host "🗄️ Setting up database..." -ForegroundColor Yellow
    
    if ($global:hasCompose) {
        Write-Host "Starting PostgreSQL with Docker Compose..." -ForegroundColor Cyan
        docker-compose up -d postgres
        
        # Wait for database to be ready
        Write-Host "Waiting for database to be ready..." -ForegroundColor Cyan
        Start-Sleep -Seconds 10
        
        Write-Host "✅ PostgreSQL is running" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Please ensure PostgreSQL is running manually" -ForegroundColor Yellow
        Write-Host "   Database: namaste_db" -ForegroundColor Cyan
        Write-Host "   User: postgres" -ForegroundColor Cyan
        Write-Host "   Password: password" -ForegroundColor Cyan
        Write-Host "   Port: 5432" -ForegroundColor Cyan
    }
}

# Main menu
function Show-Menu {
    Write-Host ""
    Write-Host "🎯 What would you like to do?" -ForegroundColor Yellow
    Write-Host "1. Full Docker Setup (Recommended)" -ForegroundColor Cyan
    Write-Host "2. Development Mode (Services + Frontend)" -ForegroundColor Cyan
    Write-Host "3. Frontend Only" -ForegroundColor Cyan
    Write-Host "4. API Gateway Only" -ForegroundColor Cyan
    Write-Host "5. Database Setup Only" -ForegroundColor Cyan
    Write-Host "6. Install Dependencies Only" -ForegroundColor Cyan
    Write-Host "0. Exit" -ForegroundColor Red
    
    $choice = Read-Host "Enter your choice (0-6)"
    return $choice
}

# Docker setup
function Start-DockerEnvironment {
    Write-Host "🐳 Starting Docker environment..." -ForegroundColor Yellow
    
    if (!$global:hasCompose) {
        Write-Host "❌ Docker Compose not available" -ForegroundColor Red
        return
    }
    
    # Build and start all services
    Write-Host "Building and starting all services..." -ForegroundColor Cyan
    docker-compose up --build -d
    
    Write-Host "✅ All services are starting up!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🌐 Service URLs:" -ForegroundColor Cyan
    Write-Host "   📊 Dashboard: http://localhost:3080" -ForegroundColor White
    Write-Host "   🔗 API Gateway: http://localhost:3000" -ForegroundColor White
    Write-Host "   📚 API Docs: http://localhost:3000/api/docs" -ForegroundColor White
    Write-Host "   💾 Database: localhost:5432" -ForegroundColor White
    Write-Host "   🗂️  Redis: localhost:6379" -ForegroundColor White
    Write-Host "   🔍 Elasticsearch: localhost:9200" -ForegroundColor White
    Write-Host "   📈 Kibana: http://localhost:5601" -ForegroundColor White
    Write-Host ""
    Write-Host "To view logs: docker-compose logs -f" -ForegroundColor Cyan
    Write-Host "To stop: docker-compose down" -ForegroundColor Cyan
}

# Development mode
function Start-Development {
    Write-Host "👨‍💻 Starting development mode..." -ForegroundColor Yellow
    
    # Start database first
    Set-Database
    
    Write-Host "Starting services in development mode..." -ForegroundColor Cyan
    
    # Start API Gateway in background
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PWD\services\api-gateway'; npm run dev"
    
    # Start ABHA Auth service in background
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PWD\services\abha-auth'; npm run dev"
    
    # Wait a bit for services to start
    Start-Sleep -Seconds 3
    
    # Start React dashboard
    Write-Host "Starting React dashboard..." -ForegroundColor Cyan
    Set-Location "frontend\react-dashboard"
    npm start
}

# Frontend only
function Start-Frontend {
    Write-Host "🎨 Starting frontend only..." -ForegroundColor Yellow
    
    Set-Location "frontend\react-dashboard"
    
    if (!(Test-Path "node_modules")) {
        Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
        npm install
    }
    
    Write-Host "Starting React development server..." -ForegroundColor Cyan
    npm start
}

# API Gateway only
function Start-ApiGateway {
    Write-Host "🚪 Starting API Gateway only..." -ForegroundColor Yellow
    
    Set-Location "services\api-gateway"
    
    if (!(Test-Path "node_modules")) {
        Write-Host "Installing API Gateway dependencies..." -ForegroundColor Cyan
        npm install
    }
    
    Write-Host "Starting API Gateway development server..." -ForegroundColor Cyan
    npm run dev
}

# Main execution
function Main {
    Test-Prerequisites
    Set-Environment
    New-Directories
    
    do {
        $choice = Show-Menu
        
        switch ($choice) {
            1 { Start-DockerEnvironment }
            2 { 
                Install-Dependencies
                Start-Development 
            }
            3 { Start-Frontend }
            4 { Start-ApiGateway }
            5 { Set-Database }
            6 { Install-Dependencies }
            0 { 
                Write-Host "👋 Goodbye!" -ForegroundColor Green
                exit 0
            }
            default { 
                Write-Host "❌ Invalid choice. Please try again." -ForegroundColor Red 
            }
        }
        
        if ($choice -ne 0) {
            Write-Host ""
            Write-Host "Press any key to return to menu..." -ForegroundColor Yellow
            $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
        }
        
    } while ($choice -ne 0)
}

# Run main function
Main
