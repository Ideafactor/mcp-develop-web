# MCP Development Workflow Automation Server

개발 워크플로우를 자동화하는 MCP(Model Context Protocol) 서버입니다.

## 개요

이 서버는 Claude가 개발 작업을 수행할 때 필요한 환경 정보, 템플릿, 가이드를 제공합니다.

**핵심 컨셉**: MCP가 환경 정보와 템플릿/가이드를 제공하고, 실제 코드 작성은 Claude가 수행

## 설치

```bash
# 의존성 설치
npm install

# 빌드
npm run build

# 실행
npm start
```

## 프로젝트 구조

```
/Users/youngwon/Docs/MCP/
├── package.json                 # 프로젝트 설정
├── tsconfig.json                # TypeScript 설정
├── env.md                       # 환경 설정 파일
├── orchestration.md             # 워크플로우 문서
├── Dockerfile                   # Docker 빌드 설정
├── docker-compose.yml           # Docker Compose 설정
├── src/
│   ├── index.ts                 # 진입점
│   ├── server.ts                # MCP 서버 설정
│   ├── tools/                   # 도구 구현
│   │   ├── prd.ts              # PRD 도구
│   │   ├── schema.ts           # 스키마/API 도구
│   │   ├── codegen.ts          # 코드 생성 가이드 도구
│   │   └── debug.ts            # 디버깅 도구
│   ├── resources/               # 리소스 구현
│   │   ├── env-config.ts       # 환경 설정 리소스
│   │   └── templates.ts        # 템플릿 리소스
│   ├── prompts/                 # 프롬프트 정의
│   │   └── workflow.ts         # 워크플로우 프롬프트
│   └── utils/
│       └── env-parser.ts       # env.md 파서
└── templates/                   # 템플릿 파일
    ├── prd/template.md
    ├── schema/postgresql.md
    ├── schema/mongodb.md
    ├── api/rest.md
    └── api/graphql.md
```

## 도구 (Tools)

### PRD 도구

| Tool | 설명 | 파라미터 |
|------|------|----------|
| `create_prd` | PRD 템플릿 생성 | `projectName`, `projectType`, `brief?` |
| `validate_prd` | PRD 완성도 검증 | `prdContent` |

### 스키마/API 도구

| Tool | 설명 | 파라미터 |
|------|------|----------|
| `create_db_schema` | DB 스키마 템플릿 생성 | `dbType`, `entities?`, `projectName?` |
| `create_api_spec` | API 명세 템플릿 생성 | `style`, `resources?`, `projectName?` |

### 코드 생성 가이드 도구

| Tool | 설명 | 파라미터 |
|------|------|----------|
| `get_codegen_guide` | 코드 생성 가이드 제공 | `component`, `framework?` |
| `get_project_context` | 프로젝트 환경 컨텍스트 제공 | - |

### 환경 관리 도구

| Tool | 설명 | 파라미터 |
|------|------|----------|
| `read_env_config` | env.md 설정 읽기 | `section?`, `subsection?` |
| `update_env_config` | env.md 설정 업데이트 | `section`, `subsection`, `key`, `value` |

### 디버깅 도구

| Tool | 설명 | 파라미터 |
|------|------|----------|
| `analyze_error` | 에러 분석 가이드 제공 | `errorMessage`, `errorType?`, `stackTrace?`, `context?` |
| `suggest_fix` | 수정 방안 제안 | `issue`, `codeSnippet?`, `language?`, `framework?` |

## 리소스 (Resources)

| URI | 설명 | MIME Type |
|-----|------|-----------|
| `workflow://orchestration` | 워크플로우 문서 | text/markdown |
| `env://config` | 전체 환경 설정 | text/markdown |
| `env://config/server` | 서버 환경 설정 | application/json |
| `env://config/container` | 컨테이너 설정 | application/json |
| `env://config/stack` | 기술 스택 설정 | application/json |
| `env://config/conventions` | 코딩 컨벤션 | application/json |
| `template://prd` | PRD 템플릿 | text/markdown |
| `template://schema/postgresql` | PostgreSQL 스키마 템플릿 | text/markdown |
| `template://schema/mysql` | MySQL 스키마 템플릿 | text/markdown |
| `template://schema/mongodb` | MongoDB 스키마 템플릿 | text/markdown |
| `template://api/rest` | REST API 템플릿 | text/markdown |
| `template://api/graphql` | GraphQL API 템플릿 | text/markdown |

## 프롬프트 (Prompts)

| 프롬프트 | 설명 | 파라미터 |
|----------|------|----------|
| `start-project` | 새 프로젝트 시작 가이드 | `projectName`, `projectType` |
| `debug-session` | 디버깅 세션 시작 | `errorType?` |
| `code-review` | 코드 리뷰 가이드 | `language?` |
| `api-design` | API 설계 가이드 | `style` |

## 사용 방법

### 로컬 실행

```bash
npm run build
node dist/index.js
```

### Docker 실행

```bash
# 프로덕션
docker-compose up mcp-workflow-server

# 개발 (핫 리로드)
docker-compose --profile dev up mcp-workflow-server-dev
```

### Claude Desktop 통합

`~/Library/Application Support/Claude/claude_desktop_config.json`에 추가:

```json
{
  "mcpServers": {
    "mcp-workflow-server": {
      "command": "node",
      "args": ["/Users/youngwon/Docs/MCP/dist/index.js"],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

## 워크플로우

### 1단계: PRD 작성
```
create_prd → validate_prd
```

### 2단계: 설계
```
create_db_schema → create_api_spec
```

### 3단계: 구현
```
get_project_context → get_codegen_guide
```

### 4단계: 디버깅
```
analyze_error → suggest_fix
```

## env.md 형식

```markdown
# Environment Configuration

## Server Environment
### Development
- Host: localhost
- Port: 3000

## Technology Stack
### Backend
- Runtime: Node.js 20 LTS
- Framework: Express

## Coding Conventions
### TypeScript
- Strict Mode: true
```

## 의존성

```json
{
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "zod": "^3.25.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0"
  }
}
```

## 라이선스

MIT
