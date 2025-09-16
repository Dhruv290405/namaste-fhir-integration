# NAMASTE-FHIR Integration Platform

> FHIR R4-compliant terminology microservice integrating India's NAMASTE AYUSH codes with WHO ICD-11 Traditional Medicine Module 2 (TM2) for Electronic Medical Record (EMR) systems.

## 🌟 Features

### 🔐 **ABHA Authentication**
- Native Ayushman Bharat Health Account (ABHA) OAuth2 integration
- JWT-based secure patient identity verification
- Multi-factor authentication support

### 🏥 **Dual Coding System**
- **NAMASTE AYUSH Codes**: Traditional Indian medicine classification
- **WHO ICD-11 TM2**: International traditional medicine standards
- **Biomedical ICD-11**: Complete healthcare coverage

### 🤖 **AI-Powered Smart Mapping**
- Automatic NAMASTE ↔ TM2 code suggestions
- Fuzzy matching algorithms for terminology resolution
- Machine learning-enhanced mapping accuracy

### 🌐 **Multilingual Support**
- Sanskrit, Arabic, Tamil → English terminology translation
- Cultural context-aware medical term mapping
- Unicode support for traditional scripts

### ⚡ **High Performance**
- Scalable microservices handling 1M+ daily transactions
- Sub-2-second response time for code lookups
- Redis caching and PostgreSQL optimization

### 📊 **FHIR R4 Compliance**
- Complete FHIR Bundle transaction support
- ConceptMap for terminology mappings
- CodeSystem definitions for NAMASTE and TM2

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  React Dashboard│    │   API Gateway   │    │ Activity Logger │
│      :3080      │    │      :3000      │    │      :3007      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
         ┌────────────────────┼────────────────────┐
         │                    │                    │
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│  ABHA Auth      │  │ NAMASTE Codes   │  │   ICD-11 TM2    │
│      :3001      │  │      :3002      │  │      :3003      │
└─────────────────┘  └─────────────────┘  └─────────────────┘
         │                    │                    │
         └────────────────────┼────────────────────┘
                              │
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│FHIR Terminology │  │  Smart Mapper   │  │  Multilingual   │
│      :3004      │  │      :3005      │  │      :3006      │
└─────────────────┘  └─────────────────┘  └─────────────────┘
         │                    │                    │
         └────────────────────┼────────────────────┘
                              │
         ┌────────────────────┼────────────────────┐
         │                    │                    │
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   PostgreSQL    │  │      Redis      │  │ Elasticsearch   │
│      :5432      │  │      :6379      │  │      :9200      │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** >= 18.0.0
- **Docker & Docker Compose** (recommended)
- **PostgreSQL** 15+ (or use Docker)
- **Redis** 7+ (or use Docker)
- **PowerShell** (on Windows)

### 🎯 One-Click Setup (Recommended)

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/namaste-fhir-integration.git
   cd namaste-fhir-integration
   ```

2. **Run the setup script**
   ```powershell
   # On Windows
   .\scripts\setup-dev.ps1
   
   # Follow the interactive menu to:
   # 1. Full Docker Setup (Easiest)
   # 2. Development Mode (Services + Frontend)
   # 3. Frontend Only
   ```

### 🛠️ Manual Setup

1. **Environment Configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration (ABHA keys, WHO API keys, etc.)
   ```

2. **Database Setup**
   ```bash
   # Using Docker (Recommended)
   docker-compose up -d postgres redis elasticsearch
   
   # Initialize database
   docker exec -i namaste-postgres psql -U postgres -d namaste_db < database/init.sql
   
   # Load sample data (optional)
   docker exec -i namaste-postgres psql -U postgres -d namaste_db < data/sample-seed.sql
   ```

3. **Install Dependencies**
   ```bash
   npm install
   cd services/api-gateway && npm install
   cd ../abha-auth && npm install
   cd ../../frontend/react-dashboard && npm install
   ```

4. **Start Services**
   ```bash
   # Full Docker environment
   docker-compose up --build
   
   # Or start services individually
   cd services/api-gateway && npm run dev
   cd services/abha-auth && npm run dev
   cd frontend/react-dashboard && npm start
   ```

### 🌐 Access Points

Once everything is running:

- **🎨 Dashboard**: http://localhost:3080
- **🔗 API Gateway**: http://localhost:3000  
- **📚 API Documentation**: http://localhost:3000/api/docs
- **❤️ Health Check**: http://localhost:3000/health
- **📊 Metrics**: http://localhost:3000/metrics
- **🗄️ Database**: localhost:5432 (postgres/password)
- **🗂️ Redis**: localhost:6379
- **📈 Kibana**: http://localhost:5601

### 🔐 Test Login

For development testing:
- **ABHA ID**: `91-0000-0000-0000`
- **OTP**: `123456` (mock OTP)

### 🎮 Demo Features

The platform comes with sample data for:
- 25+ NAMASTE AYUSH codes (Ayurveda, Unani, Siddha, Homeopathy, Yoga)
- 20+ WHO ICD-11 TM2 codes
- Pre-mapped terminology relationships
- Sample patient data and diagnoses
- Multi-language support (Hindi, Tamil, Arabic, Sanskrit)

## 📁 Project Structure

```
namaste-fhir-integration/
├── services/
│   ├── abha-auth/           # ABHA OAuth2 authentication
│   ├── namaste-codes/       # NAMASTE AYUSH codes service
│   ├── icd11-tm2/          # WHO ICD-11 TM2 integration
│   ├── fhir-terminology/    # FHIR R4 terminology server
│   ├── smart-mapper/        # AI-powered code mapping
│   ├── multilingual/        # Translation services
│   ├── activity-logger/     # Audit and monitoring
│   └── api-gateway/         # Service orchestration
├── frontend/
│   └── react-dashboard/     # Administrative interface
├── database/
│   ├── migrations/          # Database schema changes
│   └── seeds/              # Initial data population
├── tests/
│   ├── unit/               # Unit tests
│   ├── integration/        # Integration tests
│   └── performance/        # Load testing
├── docs/
│   ├── api/                # API documentation
│   ├── architecture/       # System design docs
│   └── deployment/         # Deployment guides
├── scripts/                # Automation scripts
└── config/                 # Configuration files
```

## 🔧 API Endpoints

### Authentication
- `POST /auth/abha/login` - ABHA authentication
- `POST /auth/refresh` - Token refresh
- `GET /auth/profile` - User profile

### Code Lookup
- `GET /codes/namaste/search` - Search NAMASTE codes
- `GET /codes/icd11/tm2/search` - Search ICD-11 TM2
- `GET /codes/map` - Get code mappings

### FHIR Operations
- `POST /fhir/ConceptMap` - Create terminology mapping
- `GET /fhir/CodeSystem` - Retrieve code systems
- `POST /fhir/Bundle` - Submit diagnosis bundle

### Patient Management
- `POST /patients` - Register patient
- `GET /patients/:id/visits` - Patient visit history
- `POST /patients/:id/diagnoses` - Submit diagnosis

## 🔐 Security Features

- **OAuth2 + JWT**: Secure authentication flow
- **Rate Limiting**: 1000 requests per 15-minute window
- **Input Validation**: Comprehensive request sanitization
- **Audit Logging**: Complete transaction tracking
- **Data Encryption**: At-rest and in-transit protection

## 🌍 Multilingual Support

| Language | Script | Status |
|----------|--------|--------|
| Sanskrit | Devanagari | ✅ Full |
| Arabic | Arabic | ✅ Full |
| Tamil | Tamil | ✅ Full |
| English | Latin | ✅ Full |
| Hindi | Devanagari | 🚧 Partial |

## 🧪 Testing

```bash
# Run all tests
npm test

# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# Performance tests
npm run test:performance

# Coverage report
npm run test:coverage
```

## 📊 Performance Metrics

- **Response Time**: < 2 seconds for code lookups
- **Throughput**: 1M+ transactions per day
- **Availability**: 99.9% uptime SLA
- **Cache Hit Rate**: > 85% for frequent lookups

## 🚀 Deployment

### Docker Production
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Kubernetes
```bash
kubectl apply -f k8s/
```

### Manual Deployment
```bash
npm run build
npm run start
```

## 📚 Documentation

- [API Documentation](docs/api/)
- [Architecture Guide](docs/architecture/)
- [Deployment Guide](docs/deployment/)
- [Contributing Guidelines](CONTRIBUTING.md)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [WHO ICD-11 Team](https://icd.who.int/) for Traditional Medicine Module 2
- [ABDM](https://abdm.gov.in/) for ABHA authentication standards
- [HL7 FHIR](https://hl7.org/fhir/) for healthcare interoperability standards
- [Ministry of Health & Family Welfare, India](https://mohfw.gov.in/) for EHR standards

## 🔗 References

- [NAMASTE Portal](https://namaste.gov.in/) - Development only
- [WHO ICD-11 API Documentation](https://icd.who.int/icdapi) - Development only
- [FHIR Terminology Service](https://www.hl7.org/fhir/terminology-service.html)
- [ABHA Integration Guide](https://abdm.gov.in/abha) - Development only
- [India EHR Standards 2016](https://mohfw.gov.in/) - Development only

---

**⚠️ Important**: This is a development and research project. Links provided are for development purposes only and should not be included in production websites without proper authorization.
