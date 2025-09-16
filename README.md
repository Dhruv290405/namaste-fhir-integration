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
- Node.js >= 18.0.0
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/namaste-fhir-integration.git
   cd namaste-fhir-integration
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

4. **Database Setup**
   ```bash
   npm run migrate
   npm run seed
   ```

5. **Start Development Environment**
   ```bash
   # Using Docker (Recommended)
   npm run docker:up
   
   # Or manually
   npm run dev
   ```

6. **Access Services**
   - **Dashboard**: http://localhost:3080
   - **API Gateway**: http://localhost:3000
   - **API Documentation**: http://localhost:3000/docs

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
