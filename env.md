# Environment Configuration

## Server Environment

### Development
- Host: localhost
- Port: 3000
- Database: PostgreSQL (localhost:5432)
- Debug: true
- Log Level: debug

### Production
- Host: api.example.com
- Port: 443
- Database: PostgreSQL (Primary-Replica)
- Debug: false
- Log Level: info

## Container Settings

### Docker
- Base Image: node:20-alpine
- Exposed Ports: 3000
- Working Directory: /app
- Node Environment: production

### Kubernetes
- Namespace: production
- Replicas: 3-10 (HPA)
- CPU Request: 100m
- CPU Limit: 500m
- Memory Request: 128Mi
- Memory Limit: 512Mi

## Technology Stack

### Frontend
- Framework: (프로젝트별 지정)
- Styling: (프로젝트별 지정)
- Build Tool: Vite
- Package Manager: npm

### Backend
- Runtime: Node.js 20 LTS
- Framework: (프로젝트별 지정)
- ORM: (프로젝트별 지정)
- API Style: RESTful

### Database
- Primary: PostgreSQL 15
- Cache: Redis 7
- Search: (프로젝트별 지정)

## Coding Conventions

### TypeScript
- Strict Mode: true
- Target: ES2022
- Module: ESNext

### Linting
- ESLint: enabled
- Prettier: enabled
- Husky: pre-commit hooks

### API Conventions
- Style: RESTful
- Versioning: URL prefix (/api/v1)
- Error Format: RFC 7807 Problem Details
- Date Format: ISO 8601

### Git Conventions
- Branch Strategy: GitFlow
- Commit Style: Conventional Commits
- PR Template: enabled
