import { readFileSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';

export const templateResources = [
  {
    uri: 'template://prd',
    name: 'PRD Template',
    description: 'Product Requirements Document 템플릿',
    mimeType: 'text/markdown',
  },
  {
    uri: 'template://schema/postgresql',
    name: 'PostgreSQL Schema Template',
    description: 'PostgreSQL 데이터베이스 스키마 템플릿',
    mimeType: 'text/markdown',
  },
  {
    uri: 'template://schema/mysql',
    name: 'MySQL Schema Template',
    description: 'MySQL 데이터베이스 스키마 템플릿',
    mimeType: 'text/markdown',
  },
  {
    uri: 'template://schema/mongodb',
    name: 'MongoDB Schema Template',
    description: 'MongoDB 스키마 템플릿',
    mimeType: 'text/markdown',
  },
  {
    uri: 'template://api/rest',
    name: 'REST API Template',
    description: 'RESTful API 명세 템플릿',
    mimeType: 'text/markdown',
  },
  {
    uri: 'template://api/graphql',
    name: 'GraphQL API Template',
    description: 'GraphQL API 명세 템플릿',
    mimeType: 'text/markdown',
  },
];

const defaultTemplates: Record<string, string> = {
  'template://prd': `# {{PROJECT_NAME}} PRD

## 1. 개요

### 1.1 프로젝트 정보
- **프로젝트명**: {{PROJECT_NAME}}
- **작성일**: {{DATE}}
- **버전**: 1.0

### 1.2 프로젝트 요약
(프로젝트 개요를 작성하세요)

## 2. 목표 및 목적

### 2.1 비즈니스 목표
- [ ] 목표 1
- [ ] 목표 2

### 2.2 성공 지표 (KPIs)
| 지표 | 목표값 | 측정 방법 |
|------|--------|----------|
| | | |

## 3. 사용자

### 3.1 대상 사용자
- **주요 사용자**:
- **보조 사용자**:

## 4. 기능 요구사항

### 4.1 핵심 기능 (Must Have)
| ID | 기능명 | 설명 | 우선순위 |
|----|--------|------|----------|
| F001 | | | P0 |

### 4.2 부가 기능 (Should Have)
| ID | 기능명 | 설명 | 우선순위 |
|----|--------|------|----------|
| F101 | | | P1 |

## 5. 비기능 요구사항

### 5.1 성능
- 응답 시간:
- 처리량:

### 5.2 보안
- 인증 방식:
- 권한 관리:

## 6. 기술 스택

(env.md 참조)

## 7. 릴리스 계획

### 7.1 마일스톤
| 마일스톤 | 목표일 | 주요 기능 |
|----------|--------|----------|
| MVP | | |
`,

  'template://schema/postgresql': `# PostgreSQL Schema

## 테이블 정의

### users
\`\`\`sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
\`\`\`

## 트리거

\`\`\`sql
-- updated_at 자동 업데이트
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
\`\`\`
`,

  'template://schema/mysql': `# MySQL Schema

## 테이블 정의

### users
\`\`\`sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
\`\`\`
`,

  'template://schema/mongodb': `# MongoDB Schema

## 컬렉션 정의

### users
\`\`\`javascript
// Collection: users
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["email", "name", "passwordHash"],
      properties: {
        email: {
          bsonType: "string",
          description: "User email - required"
        },
        name: {
          bsonType: "string",
          description: "User name - required"
        },
        passwordHash: {
          bsonType: "string",
          description: "Password hash - required"
        },
        createdAt: {
          bsonType: "date"
        },
        updatedAt: {
          bsonType: "date"
        }
      }
    }
  }
});

// Indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ createdAt: -1 });
\`\`\`
`,

  'template://api/rest': `# REST API Specification

## Base URL
\`/api/v1\`

## Authentication
Bearer Token (JWT)

## Endpoints

### Users

#### GET /users
목록 조회

**Query Parameters:**
- page: 페이지 번호 (기본: 1)
- limit: 페이지당 항목 수 (기본: 20)

**Response:**
\`\`\`json
{
  "data": [...],
  "meta": { "page": 1, "limit": 20, "total": 100 }
}
\`\`\`

#### POST /users
생성

**Request:**
\`\`\`json
{
  "email": "user@example.com",
  "name": "User Name",
  "password": "password123"
}
\`\`\`

## Error Responses

\`\`\`json
{
  "type": "/errors/validation",
  "title": "Validation Error",
  "status": 400,
  "detail": "Invalid request data"
}
\`\`\`
`,

  'template://api/graphql': `# GraphQL API Specification

## Endpoint
\`/graphql\`

## Schema

\`\`\`graphql
type Query {
  user(id: ID!): User
  users(first: Int, after: String): UserConnection
}

type Mutation {
  createUser(input: CreateUserInput!): UserPayload
  updateUser(id: ID!, input: UpdateUserInput!): UserPayload
  deleteUser(id: ID!): DeletePayload
}

type User {
  id: ID!
  email: String!
  name: String!
  createdAt: DateTime!
  updatedAt: DateTime!
}

input CreateUserInput {
  email: String!
  name: String!
  password: String!
}

input UpdateUserInput {
  name: String
}

type UserConnection {
  edges: [UserEdge!]!
  pageInfo: PageInfo!
}

type UserEdge {
  node: User!
  cursor: String!
}

type PageInfo {
  hasNextPage: Boolean!
  endCursor: String
}
\`\`\`
`,
};

export async function handleTemplateResource(
  uri: string
): Promise<{ contents: Array<{ uri: string; mimeType: string; text: string }> }> {
  const templatesDir = join(process.cwd(), 'templates');

  // Map URI to file path
  const uriToPath: Record<string, string> = {
    'template://prd': join(templatesDir, 'prd', 'template.md'),
    'template://schema/postgresql': join(templatesDir, 'schema', 'postgresql.md'),
    'template://schema/mysql': join(templatesDir, 'schema', 'mysql.md'),
    'template://schema/mongodb': join(templatesDir, 'schema', 'mongodb.md'),
    'template://api/rest': join(templatesDir, 'api', 'rest.md'),
    'template://api/graphql': join(templatesDir, 'api', 'graphql.md'),
  };

  const filePath = uriToPath[uri];

  if (!filePath) {
    throw new Error(`Unknown template resource: ${uri}`);
  }

  let content: string;

  if (existsSync(filePath)) {
    content = readFileSync(filePath, 'utf-8');
  } else if (defaultTemplates[uri]) {
    content = defaultTemplates[uri];
  } else {
    throw new Error(`Template not found: ${uri}`);
  }

  // Replace placeholders
  content = content
    .replace(/\{\{DATE\}\}/g, new Date().toISOString().split('T')[0])
    .replace(/\{\{PROJECT_NAME\}\}/g, 'MyProject');

  return {
    contents: [
      {
        uri,
        mimeType: 'text/markdown',
        text: content,
      },
    ],
  };
}
