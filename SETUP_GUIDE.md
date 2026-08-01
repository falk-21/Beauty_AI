# 🎨 Beauty AI - Setup & Deployment Guide

Complete guide to set up and run the Beauty AI platform locally and on servers.

---

## 📋 Prerequisites

- **Python 3.11+** ([Download](https://www.python.org/downloads/))
- **Node.js 18+** ([Download](https://nodejs.org/))
- **Git** ([Download](https://git-scm.com/))
- **Docker & Docker Compose** (Optional, for containerized deployment)

---

## 🚀 Quick Start (Local Development)

### Option 1: Automated Setup (Recommended)

#### On Linux/macOS:
```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

#### On Windows (PowerShell):
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\scripts\setup.ps1
```

### Option 2: Manual Setup

#### 1. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
pip install pydantic-settings email-validator

# Run server
python -m uvicorn main:app --reload --port 8000
```

The backend will run on `http://localhost:8000`

#### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The frontend will run on `http://localhost:3000`

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the project root (copy from `.env.example`):

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
# Backend
BACKEND_URL=http://localhost:8000
DATABASE_URL=sqlite:///./beauty_ai.db
SECRET_KEY=your-secret-key
GOOGLE_API_KEY=your-google-api-key

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8000
NODE_ENV=development
```

---

## 🐳 Docker Deployment

### Development with Docker

```bash
docker-compose -f docker-compose.dev.yml up
```

- Backend: http://localhost:8000
- Frontend: http://localhost:3000

### Production with Docker

1. Create `.env.prod`:
```bash
cp .env.example .env.prod
```

2. Update `.env.prod` with production values

3. Start services:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

#### What's included in production:
- FastAPI backend
- Next.js frontend
- PostgreSQL database
- Health checks
- Auto-restart policies

---

## 📚 Project Structure

```
Beauty_AI/
├── backend/                    # FastAPI Python Backend
│   ├── app/
│   │   ├── core/              # Configuration & Database
│   │   ├── models/            # SQLAlchemy models
│   │   ├── routers/           # API endpoints
│   │   ├── schemas/           # Pydantic schemas
│   │   └── services/          # Business logic
│   ├── main.py                # FastAPI app entry
│   ├── requirements.txt        # Python dependencies
│   └── Dockerfile             # Backend container config
│
├── frontend/                   # Next.js 15 Frontend
│   ├── src/app/               # Pages & routes
│   ├── public/                # Static assets
│   ├── package.json           # Node dependencies
│   └── Dockerfile             # Frontend container config
│
├── scripts/
│   ├── setup.sh              # Linux/macOS setup
│   ├── setup.ps1             # Windows setup
│   └── docker-run.sh         # Docker management
│
├── docker-compose.dev.yml     # Dev environment
├── docker-compose.prod.yml    # Prod environment
├── .env.example              # Environment template
└── SETUP_GUIDE.md            # This file
```

---

## 🌐 API Endpoints

### Health Check
```
GET http://localhost:8000/docs
```
View interactive API documentation (Swagger UI)

### Core Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/analyze` - Analyze face
- `GET /api/recommendations` - Get beauty recommendations

---

## 🔍 Troubleshooting

### Backend won't start
```bash
# Clear Python cache
rm -rf __pycache__ .pytest_cache

# Reinstall dependencies
pip install --force-reinstall -r requirements.txt
```

### Frontend build fails
```bash
# Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json

# Reinstall
npm install
npm run build
```

### Docker issues
```bash
# Clean up containers
docker-compose down -v

# Rebuild
docker-compose -f docker-compose.dev.yml build --no-cache
```

### Port already in use
Change ports in `.env` or docker-compose files:
- Backend: `BACKEND_PORT=8001`
- Frontend: `FRONTEND_PORT=3001`

---

## 📊 Monitoring

### Backend Logs
```bash
cd backend
python -m uvicorn main:app --reload --log-level debug
```

### Frontend Logs
```bash
cd frontend
npm run dev
```

### Docker Logs
```bash
# View all services
docker-compose -f docker-compose.dev.yml logs -f

# Specific service
docker-compose -f docker-compose.dev.yml logs -f backend
```

---

## 🚢 Deployment to Server

### Option 1: Direct Server Deployment

1. Clone repository:
```bash
git clone https://github.com/falk-21/Beauty_AI.git
cd Beauty_AI
```

2. Run setup script:
```bash
./scripts/setup.sh
```

3. Update production `.env`:
```bash
export SECRET_KEY="your-secure-random-key"
export GOOGLE_API_KEY="your-api-key"
```

4. Start services with PM2 (recommended):
```bash
npm install -g pm2

# Backend
cd backend
pm2 start "python -m uvicorn main:app --host 0.0.0.0 --port 8000" --name "beauty-ai-backend"

# Frontend
cd ../frontend
pm2 start "npm start" --name "beauty-ai-frontend"

pm2 save
```

### Option 2: Docker Deployment (Recommended)

1. Install Docker on server
2. Clone repository
3. Create `.env.prod` with server values
4. Run:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

## 🔒 Security Checklist

- [ ] Change `SECRET_KEY` in production
- [ ] Use strong `DB_PASSWORD`
- [ ] Add `GOOGLE_API_KEY` for AI features
- [ ] Enable HTTPS on production
- [ ] Set `NODE_ENV=production`
- [ ] Configure CORS properly
- [ ] Use environment variables for secrets
- [ ] Enable rate limiting
- [ ] Set up database backups

---

## 📞 Support

For issues or questions:
1. Check the GitHub Issues
2. Review error logs
3. Check this guide's troubleshooting section
4. Contact the development team

---

## 📄 License

See LICENSE file in the repository

---

**Last Updated:** August 1, 2026
