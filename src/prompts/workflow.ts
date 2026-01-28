export const workflowPrompts = [
  {
    name: 'start-project',
    description: '새 프로젝트 시작 가이드',
    arguments: [
      {
        name: 'projectName',
        description: '프로젝트 이름',
        required: true,
      },
      {
        name: 'projectType',
        description: '프로젝트 유형 (web-app, api, mobile, cli, library)',
        required: true,
      },
    ],
  },
  {
    name: 'debug-session',
    description: '디버깅 세션 시작',
    arguments: [
      {
        name: 'errorType',
        description: '에러 유형 (runtime, compile, network, database, validation, auth)',
        required: false,
      },
    ],
  },
  {
    name: 'code-review',
    description: '코드 리뷰 가이드',
    arguments: [
      {
        name: 'language',
        description: '프로그래밍 언어',
        required: false,
      },
    ],
  },
  {
    name: 'api-design',
    description: 'API 설계 가이드',
    arguments: [
      {
        name: 'style',
        description: 'API 스타일 (rest, graphql)',
        required: true,
      },
    ],
  },
];

export async function handleWorkflowPrompt(
  name: string,
  args?: Record<string, string>
): Promise<{ messages: Array<{ role: string; content: { type: string; text: string } }> }> {
  const prompts: Record<string, (args?: Record<string, string>) => string> = {
    'start-project': (args) => `# 새 프로젝트 시작: ${args?.projectName || 'MyProject'}

## 프로젝트 유형: ${args?.projectType || 'web-app'}

## 워크플로우 단계

### 1단계: PRD 작성
\`create_prd\` 도구를 사용하여 PRD를 작성하세요.

\`\`\`
create_prd({
  projectName: "${args?.projectName || 'MyProject'}",
  projectType: "${args?.projectType || 'web-app'}",
  brief: "프로젝트 설명"
})
\`\`\`

### 2단계: 환경 설정 확인
\`read_env_config\` 도구로 현재 환경 설정을 확인하세요.

### 3단계: DB 스키마 설계
PRD의 엔티티를 기반으로 \`create_db_schema\` 도구를 사용하세요.

### 4단계: API 명세 작성
\`create_api_spec\` 도구로 API를 설계하세요.

### 5단계: 코드 작성 가이드 확인
\`get_codegen_guide\` 도구로 코딩 가이드라인을 확인하세요.

## 리소스
- workflow://orchestration - 전체 워크플로우 문서
- env://config - 환경 설정
- template://prd - PRD 템플릿
`,

    'debug-session': (args) => `# 디버깅 세션

## 에러 유형: ${args?.errorType || '미지정'}

## 디버깅 단계

### 1단계: 에러 분석
\`analyze_error\` 도구에 에러 메시지를 전달하세요.

\`\`\`
analyze_error({
  errorMessage: "에러 메시지",
  errorType: "${args?.errorType || 'unknown'}",
  stackTrace: "스택 트레이스 (있는 경우)",
  context: "무엇을 하다가 발생했는지"
})
\`\`\`

### 2단계: 수정 방안 확인
분석 결과를 바탕으로 \`suggest_fix\` 도구를 사용하세요.

\`\`\`
suggest_fix({
  issue: "문제 설명",
  codeSnippet: "관련 코드",
  language: "typescript",
  framework: "express"
})
\`\`\`

### 3단계: 수정 적용
제안된 수정 방안을 코드에 적용하세요.

### 4단계: 테스트
수정 후 동일한 시나리오에서 문제가 해결되었는지 확인하세요.

## 일반적인 디버깅 체크리스트
- [ ] 에러 메시지 정확히 읽기
- [ ] 재현 조건 파악
- [ ] 관련 로그 확인
- [ ] 최근 변경사항 검토
`,

    'code-review': (args) => `# 코드 리뷰 가이드

## 언어: ${args?.language || 'TypeScript'}

## 리뷰 체크리스트

### 1. 기능성
- [ ] 요구사항을 충족하는가?
- [ ] 엣지 케이스를 처리하는가?
- [ ] 에러 처리가 적절한가?

### 2. 가독성
- [ ] 네이밍이 명확한가?
- [ ] 복잡한 로직에 주석이 있는가?
- [ ] 함수/클래스 크기가 적절한가?

### 3. 유지보수성
- [ ] DRY 원칙을 따르는가?
- [ ] 단일 책임 원칙을 따르는가?
- [ ] 테스트 가능한 구조인가?

### 4. 성능
- [ ] 불필요한 연산이 없는가?
- [ ] N+1 쿼리 문제가 없는가?
- [ ] 메모리 누수 가능성이 없는가?

### 5. 보안
- [ ] 입력 검증을 하는가?
- [ ] SQL 인젝션 취약점이 없는가?
- [ ] XSS 취약점이 없는가?
- [ ] 민감 정보가 노출되지 않는가?

## 프로젝트 컨벤션 확인
\`get_project_context\` 도구로 프로젝트 규칙을 확인하세요.
`,

    'api-design': (args) => `# API 설계 가이드

## 스타일: ${args?.style || 'REST'}

${args?.style === 'graphql' ? getGraphQLDesignGuide() : getRESTDesignGuide()}

## 다음 단계
\`create_api_spec\` 도구로 API 명세를 생성하세요.

\`\`\`
create_api_spec({
  style: "${args?.style || 'rest'}",
  resources: ["users", "products", "orders"],
  projectName: "MyProject"
})
\`\`\`
`,
  };

  const promptFn = prompts[name];
  if (!promptFn) {
    throw new Error(`Unknown prompt: ${name}`);
  }

  const content = promptFn(args);

  return {
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: content,
        },
      },
    ],
  };
}

function getRESTDesignGuide(): string {
  return `## REST API 설계 원칙

### URL 설계
- 리소스는 명사로, 복수형 사용: \`/users\`, \`/products\`
- 계층 관계 표현: \`/users/{id}/orders\`
- 쿼리 파라미터로 필터링: \`/users?status=active\`

### HTTP 메서드
| 메서드 | 용도 | 예시 |
|--------|------|------|
| GET | 조회 | GET /users |
| POST | 생성 | POST /users |
| PUT | 전체 수정 | PUT /users/1 |
| PATCH | 부분 수정 | PATCH /users/1 |
| DELETE | 삭제 | DELETE /users/1 |

### 상태 코드
- 200: 성공
- 201: 생성됨
- 204: 삭제 성공 (본문 없음)
- 400: 잘못된 요청
- 401: 인증 필요
- 403: 권한 없음
- 404: 리소스 없음
- 422: 검증 실패

### 응답 형식
\`\`\`json
{
  "data": { ... },
  "meta": { "page": 1, "total": 100 }
}
\`\`\`

### 에러 형식 (RFC 7807)
\`\`\`json
{
  "type": "/errors/validation",
  "title": "Validation Error",
  "status": 400,
  "detail": "이메일 형식이 올바르지 않습니다",
  "instance": "/api/v1/users"
}
\`\`\``;
}

function getGraphQLDesignGuide(): string {
  return `## GraphQL API 설계 원칙

### 스키마 설계
- 명확한 타입 정의
- Relay 스타일 페이지네이션
- Input 타입으로 뮤테이션 입력 분리

### 쿼리 설계
\`\`\`graphql
type Query {
  # 단일 조회
  user(id: ID!): User

  # 목록 조회 (Connection 패턴)
  users(first: Int, after: String, filter: UserFilter): UserConnection
}
\`\`\`

### 뮤테이션 설계
\`\`\`graphql
type Mutation {
  createUser(input: CreateUserInput!): CreateUserPayload
  updateUser(id: ID!, input: UpdateUserInput!): UpdateUserPayload
}

# Input 타입
input CreateUserInput {
  email: String!
  name: String!
}

# Payload 타입 (에러 처리 포함)
union CreateUserPayload = User | ValidationError
\`\`\`

### 에러 처리
- Union 타입으로 성공/실패 케이스 표현
- errors 필드로 필드별 에러 전달

### N+1 문제 해결
- DataLoader 패턴 사용
- 배치 로딩 구현`;
}
