import { z } from 'zod';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

export const schemaTools = [
  {
    name: 'create_db_schema',
    description: 'Create a database schema template based on the specified database type. Returns a template with guidelines for schema design.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        dbType: {
          type: 'string',
          enum: ['postgresql', 'mysql', 'mongodb', 'sqlite'],
          description: 'Database type',
        },
        entities: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of main entities/tables to include',
        },
        projectName: {
          type: 'string',
          description: 'Project name for context',
        },
      },
      required: ['dbType'],
    },
  },
  {
    name: 'create_api_spec',
    description: 'Create an API specification template. Returns a template with RESTful or GraphQL API design guidelines.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        style: {
          type: 'string',
          enum: ['rest', 'graphql'],
          description: 'API style',
        },
        resources: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of main resources/endpoints',
        },
        projectName: {
          type: 'string',
          description: 'Project name for context',
        },
      },
      required: ['style'],
    },
  },
];

const CreateDbSchemaSchema = z.object({
  dbType: z.enum(['postgresql', 'mysql', 'mongodb', 'sqlite']),
  entities: z.array(z.string()).optional(),
  projectName: z.string().optional(),
});

const CreateApiSpecSchema = z.object({
  style: z.enum(['rest', 'graphql']),
  resources: z.array(z.string()).optional(),
  projectName: z.string().optional(),
});

function getDbSchemaTemplate(dbType: string, entities: string[], projectName?: string): string {
  const templatePath = join(process.cwd(), 'templates', 'schema', `${dbType}.md`);

  if (existsSync(templatePath)) {
    let template = readFileSync(templatePath, 'utf-8');
    template = template.replace(/\{\{PROJECT_NAME\}\}/g, projectName || 'MyProject');
    return template;
  }

  const entitySection = entities.length > 0
    ? entities.map((e) => getEntityTemplate(dbType, e)).join('\n\n')
    : getEntityTemplate(dbType, 'example');

  return getDefaultDbSchemaTemplate(dbType, projectName || 'MyProject', entitySection);
}

function getDefaultDbSchemaTemplate(dbType: string, projectName: string, entitySection: string): string {
  const dbSpecific = {
    postgresql: {
      types: 'UUID, JSONB, ARRAY, TIMESTAMP WITH TIME ZONE',
      features: 'Indexes, Constraints, Triggers, Functions',
    },
    mysql: {
      types: 'INT, VARCHAR, JSON, DATETIME',
      features: 'Indexes, Foreign Keys, Stored Procedures',
    },
    mongodb: {
      types: 'ObjectId, String, Number, Date, Array, Object',
      features: 'Indexes, Validation, Aggregation Pipeline',
    },
    sqlite: {
      types: 'INTEGER, TEXT, REAL, BLOB',
      features: 'Indexes, Views, Triggers',
    },
  };

  const spec = dbSpecific[dbType as keyof typeof dbSpecific];

  return `# ${projectName} Database Schema

## 데이터베이스 정보
- **타입**: ${dbType.toUpperCase()}
- **지원 타입**: ${spec.types}
- **주요 기능**: ${spec.features}

## 스키마 설계 가이드라인

### 네이밍 컨벤션
- 테이블명: snake_case, 복수형 (예: users, orders)
- 컬럼명: snake_case (예: created_at, user_id)
- 인덱스명: idx_{table}_{column} (예: idx_users_email)
- 외래키: fk_{table}_{referenced_table}

### 필수 컬럼
모든 테이블에 포함할 것을 권장:
- \`id\`: Primary Key
- \`created_at\`: 생성 시각
- \`updated_at\`: 수정 시각

### 정규화 체크리스트
- [ ] 1NF: 원자값만 포함
- [ ] 2NF: 부분 함수 종속 제거
- [ ] 3NF: 이행 함수 종속 제거

## 엔티티 정의

${entitySection}

## 관계 다이어그램

\`\`\`
[Entity Relationship Diagram]
테이블 간의 관계를 여기에 작성하세요.

예시:
users 1──── * orders
orders *───── * products (through order_items)
\`\`\`

## 인덱스 전략

| 테이블 | 인덱스명 | 컬럼 | 타입 | 용도 |
|--------|----------|------|------|------|
| | | | | |

## 마이그레이션 계획

### 초기 마이그레이션
\`\`\`sql
-- Migration: 001_initial_schema
-- ${dbType === 'mongodb' ? '// MongoDB는 스키마리스이지만 검증 규칙 정의 권장' : ''}
\`\`\`
`;
}

function getEntityTemplate(dbType: string, entityName: string): string {
  if (dbType === 'mongodb') {
    return `### ${entityName}

\`\`\`javascript
// Collection: ${entityName}s
{
  _id: ObjectId,
  // 필드 정의
  created_at: Date,
  updated_at: Date
}

// Validation
db.createCollection("${entityName}s", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["created_at"],
      properties: {
        // 스키마 검증 규칙
      }
    }
  }
});

// Indexes
db.${entityName}s.createIndex({ /* index fields */ });
\`\`\``;
  }

  return `### ${entityName}

\`\`\`sql
CREATE TABLE ${entityName}s (
  id ${dbType === 'postgresql' ? 'UUID PRIMARY KEY DEFAULT gen_random_uuid()' : 'INTEGER PRIMARY KEY AUTO_INCREMENT'},
  -- 필드 정의
  created_at TIMESTAMP ${dbType === 'postgresql' ? 'WITH TIME ZONE' : ''} DEFAULT ${dbType === 'postgresql' ? 'NOW()' : 'CURRENT_TIMESTAMP'},
  updated_at TIMESTAMP ${dbType === 'postgresql' ? 'WITH TIME ZONE' : ''} DEFAULT ${dbType === 'postgresql' ? 'NOW()' : 'CURRENT_TIMESTAMP'}
);

-- Indexes
CREATE INDEX idx_${entityName}s_created_at ON ${entityName}s(created_at);
\`\`\``;
}

function getApiSpecTemplate(style: string, resources: string[], projectName?: string): string {
  const templatePath = join(process.cwd(), 'templates', 'api', `${style}.md`);

  if (existsSync(templatePath)) {
    let template = readFileSync(templatePath, 'utf-8');
    template = template.replace(/\{\{PROJECT_NAME\}\}/g, projectName || 'MyProject');
    return template;
  }

  if (style === 'graphql') {
    return getGraphQLTemplate(resources, projectName);
  }

  return getRestApiTemplate(resources, projectName);
}

function getRestApiTemplate(resources: string[], projectName?: string): string {
  const resourceSection = resources.length > 0
    ? resources.map((r) => getRestResourceTemplate(r)).join('\n\n')
    : getRestResourceTemplate('resource');

  return `# ${projectName || 'MyProject'} REST API Specification

## 개요
- **Base URL**: \`/api/v1\`
- **인증**: Bearer Token (JWT)
- **Content-Type**: application/json

## 공통 규칙

### HTTP 메서드
| 메서드 | 용도 |
|--------|------|
| GET | 조회 |
| POST | 생성 |
| PUT | 전체 수정 |
| PATCH | 부분 수정 |
| DELETE | 삭제 |

### 응답 형식

#### 성공 응답
\`\`\`json
{
  "data": { /* 응답 데이터 */ },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
\`\`\`

#### 에러 응답 (RFC 7807)
\`\`\`json
{
  "type": "https://api.example.com/errors/validation",
  "title": "Validation Error",
  "status": 400,
  "detail": "The request body contains invalid data",
  "instance": "/api/v1/users",
  "errors": [
    { "field": "email", "message": "Invalid email format" }
  ]
}
\`\`\`

### HTTP 상태 코드
| 코드 | 의미 |
|------|------|
| 200 | OK - 성공 |
| 201 | Created - 생성됨 |
| 204 | No Content - 삭제 성공 |
| 400 | Bad Request - 잘못된 요청 |
| 401 | Unauthorized - 인증 필요 |
| 403 | Forbidden - 권한 없음 |
| 404 | Not Found - 리소스 없음 |
| 422 | Unprocessable Entity - 검증 실패 |
| 500 | Internal Server Error |

## 인증

### 로그인
\`\`\`
POST /api/v1/auth/login
\`\`\`

**Request:**
\`\`\`json
{
  "email": "user@example.com",
  "password": "password123"
}
\`\`\`

**Response:**
\`\`\`json
{
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
    "expires_in": 3600
  }
}
\`\`\`

## 리소스 API

${resourceSection}
`;
}

function getRestResourceTemplate(resource: string): string {
  const plural = resource.endsWith('s') ? resource : `${resource}s`;
  const singular = resource.endsWith('s') ? resource.slice(0, -1) : resource;

  return `### ${plural.charAt(0).toUpperCase() + plural.slice(1)}

#### 목록 조회
\`\`\`
GET /api/v1/${plural}
\`\`\`

**Query Parameters:**
| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| page | integer | N | 페이지 번호 (기본: 1) |
| limit | integer | N | 페이지당 항목 수 (기본: 20, 최대: 100) |
| sort | string | N | 정렬 기준 (예: -created_at) |

#### 단일 조회
\`\`\`
GET /api/v1/${plural}/{id}
\`\`\`

#### 생성
\`\`\`
POST /api/v1/${plural}
\`\`\`

**Request Body:**
\`\`\`json
{
  // ${singular} 필드
}
\`\`\`

#### 수정
\`\`\`
PATCH /api/v1/${plural}/{id}
\`\`\`

#### 삭제
\`\`\`
DELETE /api/v1/${plural}/{id}
\`\`\``;
}

function getGraphQLTemplate(resources: string[], projectName?: string): string {
  const typeSection = resources.length > 0
    ? resources.map((r) => getGraphQLTypeTemplate(r)).join('\n\n')
    : getGraphQLTypeTemplate('Resource');

  return `# ${projectName || 'MyProject'} GraphQL API Specification

## 개요
- **Endpoint**: \`/graphql\`
- **인증**: Bearer Token (HTTP Header)

## 스키마

### 스칼라 타입
\`\`\`graphql
scalar DateTime
scalar JSON
scalar UUID
\`\`\`

### 공통 타입
\`\`\`graphql
type PageInfo {
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
  startCursor: String
  endCursor: String
}

type Error {
  field: String
  message: String!
}

interface Node {
  id: ID!
}
\`\`\`

## 타입 정의

${typeSection}

## 쿼리

\`\`\`graphql
type Query {
  # 노드 조회
  node(id: ID!): Node

  # 리소스 쿼리
  ${resources.map((r) => `${r.toLowerCase()}(id: ID!): ${r}\n  ${r.toLowerCase()}s(first: Int, after: String): ${r}Connection`).join('\n  ')}
}
\`\`\`

## 뮤테이션

\`\`\`graphql
type Mutation {
  ${resources.map((r) => `create${r}(input: Create${r}Input!): ${r}Payload\n  update${r}(id: ID!, input: Update${r}Input!): ${r}Payload\n  delete${r}(id: ID!): DeletePayload`).join('\n  ')}
}
\`\`\`

## 에러 처리

\`\`\`graphql
union ${resources[0] || 'Resource'}Payload = ${resources[0] || 'Resource'} | ValidationError | NotFoundError

type ValidationError {
  errors: [Error!]!
}

type NotFoundError {
  message: String!
}
\`\`\`
`;
}

function getGraphQLTypeTemplate(resource: string): string {
  const capitalized = resource.charAt(0).toUpperCase() + resource.slice(1);

  return `### ${capitalized}

\`\`\`graphql
type ${capitalized} implements Node {
  id: ID!
  # 필드 정의
  createdAt: DateTime!
  updatedAt: DateTime!
}

type ${capitalized}Edge {
  node: ${capitalized}!
  cursor: String!
}

type ${capitalized}Connection {
  edges: [${capitalized}Edge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}

input Create${capitalized}Input {
  # 생성 필드
}

input Update${capitalized}Input {
  # 수정 필드
}
\`\`\``;
}

export async function handleSchemaTool(
  name: string,
  args: Record<string, unknown> | undefined
): Promise<{ content: Array<{ type: string; text: string }> }> {
  if (name === 'create_db_schema') {
    const parsed = CreateDbSchemaSchema.parse(args);
    const template = getDbSchemaTemplate(
      parsed.dbType,
      parsed.entities || [],
      parsed.projectName
    );

    return {
      content: [
        {
          type: 'text',
          text: `# DB 스키마 템플릿 생성 완료

## 다음 단계
1. 엔티티별 필드를 정의하세요
2. 관계(1:1, 1:N, N:M)를 설정하세요
3. 인덱스 전략을 수립하세요
4. 마이그레이션 스크립트를 작성하세요

${template}`,
        },
      ],
    };
  }

  if (name === 'create_api_spec') {
    const parsed = CreateApiSpecSchema.parse(args);
    const template = getApiSpecTemplate(
      parsed.style,
      parsed.resources || [],
      parsed.projectName
    );

    return {
      content: [
        {
          type: 'text',
          text: `# API 명세 템플릿 생성 완료

## 다음 단계
1. 각 엔드포인트의 요청/응답 스키마를 정의하세요
2. 인증/권한 요구사항을 명시하세요
3. 에러 케이스를 문서화하세요
4. 예제 요청/응답을 추가하세요

${template}`,
        },
      ],
    };
  }

  throw new Error(`Unknown schema tool: ${name}`);
}
