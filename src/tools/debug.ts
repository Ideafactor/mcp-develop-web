import { z } from 'zod';

export const debugTools = [
  {
    name: 'analyze_error',
    description: 'Analyze an error message and provide debugging guidance. Returns possible causes and investigation steps.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        errorMessage: {
          type: 'string',
          description: 'The error message to analyze',
        },
        errorType: {
          type: 'string',
          enum: ['runtime', 'compile', 'network', 'database', 'validation', 'auth', 'unknown'],
          description: 'Type of error',
        },
        stackTrace: {
          type: 'string',
          description: 'Stack trace if available',
        },
        context: {
          type: 'string',
          description: 'Additional context (what was the user trying to do)',
        },
      },
      required: ['errorMessage'],
    },
  },
  {
    name: 'suggest_fix',
    description: 'Suggest fixes for a specific error or issue. Returns code suggestions and explanations.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        issue: {
          type: 'string',
          description: 'Description of the issue',
        },
        codeSnippet: {
          type: 'string',
          description: 'Related code snippet',
        },
        language: {
          type: 'string',
          description: 'Programming language',
        },
        framework: {
          type: 'string',
          description: 'Framework being used',
        },
      },
      required: ['issue'],
    },
  },
];

const AnalyzeErrorSchema = z.object({
  errorMessage: z.string(),
  errorType: z.enum(['runtime', 'compile', 'network', 'database', 'validation', 'auth', 'unknown']).optional(),
  stackTrace: z.string().optional(),
  context: z.string().optional(),
});

const SuggestFixSchema = z.object({
  issue: z.string(),
  codeSnippet: z.string().optional(),
  language: z.string().optional(),
  framework: z.string().optional(),
});

interface ErrorPattern {
  pattern: RegExp;
  type: string;
  causes: string[];
  solutions: string[];
}

const errorPatterns: ErrorPattern[] = [
  // TypeScript/JavaScript errors
  {
    pattern: /Cannot find module ['"]([^'"]+)['"]/i,
    type: 'module',
    causes: [
      '모듈이 설치되지 않음',
      '잘못된 import 경로',
      'package.json의 dependencies에 누락',
    ],
    solutions: [
      '`npm install {module}` 실행',
      'import 경로 확인 (상대 경로 vs 절대 경로)',
      'tsconfig.json의 paths 설정 확인',
    ],
  },
  {
    pattern: /TypeError: .* is not a function/i,
    type: 'runtime',
    causes: [
      '함수가 아닌 값을 호출함',
      'undefined/null 값에서 메서드 호출',
      '잘못된 import (default vs named)',
    ],
    solutions: [
      '호출 대상이 실제 함수인지 확인',
      'import 방식 확인 (import x from vs import { x } from)',
      '객체의 존재 여부를 먼저 확인 (optional chaining 사용)',
    ],
  },
  {
    pattern: /TypeError: Cannot read propert(y|ies) .* of (undefined|null)/i,
    type: 'runtime',
    causes: [
      '객체가 초기화되기 전에 속성 접근',
      '비동기 데이터를 동기적으로 접근',
      '조건부 렌더링 누락',
    ],
    solutions: [
      'Optional chaining 사용: obj?.property',
      '기본값 설정: obj?.property ?? defaultValue',
      '데이터 로딩 상태 처리 추가',
    ],
  },
  // Database errors
  {
    pattern: /ECONNREFUSED|connection refused/i,
    type: 'database',
    causes: [
      '데이터베이스 서버가 실행되지 않음',
      '잘못된 호스트/포트 설정',
      '방화벽/네트워크 차단',
    ],
    solutions: [
      '데이터베이스 서버 상태 확인',
      '연결 문자열 확인 (host, port)',
      'docker-compose up 실행 (Docker 환경)',
    ],
  },
  {
    pattern: /duplicate key|unique constraint/i,
    type: 'database',
    causes: [
      '중복된 데이터 삽입 시도',
      '유니크 제약 조건 위반',
    ],
    solutions: [
      'upsert 사용 (CREATE OR UPDATE)',
      '삽입 전 존재 여부 확인',
      '에러 핸들링으로 충돌 처리',
    ],
  },
  // Network errors
  {
    pattern: /CORS|Cross-Origin/i,
    type: 'network',
    causes: [
      '서버에서 CORS 헤더 미설정',
      '허용되지 않은 origin에서 요청',
      'credentials 설정 불일치',
    ],
    solutions: [
      '서버에 CORS 미들웨어 추가',
      'origin 허용 목록에 클라이언트 도메인 추가',
      'credentials: true 설정 확인',
    ],
  },
  {
    pattern: /401|Unauthorized/i,
    type: 'auth',
    causes: [
      '인증 토큰 만료',
      '토큰 미첨부',
      '잘못된 인증 정보',
    ],
    solutions: [
      '토큰 갱신 로직 구현',
      'Authorization 헤더 확인',
      '로그인 재시도',
    ],
  },
  {
    pattern: /403|Forbidden/i,
    type: 'auth',
    causes: [
      '권한 부족',
      '리소스 접근 제한',
      '잘못된 API 키',
    ],
    solutions: [
      '사용자 권한 확인',
      '필요한 권한 요청',
      'API 키 유효성 확인',
    ],
  },
  // Validation errors
  {
    pattern: /validation|invalid|malformed/i,
    type: 'validation',
    causes: [
      '입력 데이터 형식 오류',
      '필수 필드 누락',
      '데이터 타입 불일치',
    ],
    solutions: [
      '요청 데이터 스키마 확인',
      '필수 필드 체크',
      'Zod/Joi 등으로 검증 추가',
    ],
  },
];

function analyzeError(
  errorMessage: string,
  errorType?: string,
  stackTrace?: string,
  context?: string
): string {
  const matchedPatterns = errorPatterns.filter((p) => p.pattern.test(errorMessage));

  let analysis = `# 에러 분석 결과

## 에러 메시지
\`\`\`
${errorMessage}
\`\`\`
`;

  if (stackTrace) {
    // Extract key information from stack trace
    const stackLines = stackTrace.split('\n').slice(0, 5);
    analysis += `
## 스택 트레이스 (상위 5줄)
\`\`\`
${stackLines.join('\n')}
\`\`\`
`;
  }

  if (context) {
    analysis += `
## 컨텍스트
${context}
`;
  }

  if (matchedPatterns.length > 0) {
    analysis += `
## 감지된 패턴
`;
    for (const pattern of matchedPatterns) {
      analysis += `
### ${pattern.type.toUpperCase()} 에러

**가능한 원인:**
${pattern.causes.map((c) => `- ${c}`).join('\n')}

**해결 방안:**
${pattern.solutions.map((s) => `- ${s}`).join('\n')}
`;
    }
  } else {
    analysis += `
## 일반적인 디버깅 단계

1. **에러 메시지 정확히 읽기**: 에러 타입과 발생 위치 확인
2. **재현 조건 파악**: 어떤 상황에서 발생하는지 확인
3. **최근 변경사항 검토**: 문제가 시작된 시점의 코드 변경
4. **로그 추가**: 문제 지점 전후로 console.log 추가
5. **단위 테스트 작성**: 문제 케이스를 테스트로 격리
`;
  }

  analysis += `
## 다음 단계

1. 위 해결 방안을 순서대로 시도해보세요
2. 추가 도움이 필요하면 \`suggest_fix\` 도구를 사용하세요
3. 코드 스니펫과 함께 구체적인 수정 방안을 요청할 수 있습니다
`;

  return analysis;
}

function suggestFix(
  issue: string,
  codeSnippet?: string,
  language?: string,
  framework?: string
): string {
  let suggestion = `# 수정 제안

## 문제
${issue}
`;

  if (codeSnippet) {
    suggestion += `
## 현재 코드
\`\`\`${language || ''}
${codeSnippet}
\`\`\`
`;
  }

  // Common fix patterns based on issue keywords
  const fixes: Array<{ keywords: string[]; title: string; solution: string }> = [
    {
      keywords: ['null', 'undefined', 'cannot read'],
      title: 'Null/Undefined 처리',
      solution: `
\`\`\`typescript
// Before
const value = obj.property.nested;

// After - Optional chaining
const value = obj?.property?.nested;

// After - Nullish coalescing
const value = obj?.property?.nested ?? defaultValue;

// After - Type guard
if (obj?.property) {
  const value = obj.property.nested;
}
\`\`\``,
    },
    {
      keywords: ['async', 'await', 'promise', 'then'],
      title: 'Async/Await 처리',
      solution: `
\`\`\`typescript
// Before - Unhandled promise
async function fetchData() {
  const data = fetchSomething();
  return data.items; // data is Promise
}

// After
async function fetchData() {
  const data = await fetchSomething();
  return data.items;
}

// With error handling
async function fetchData() {
  try {
    const data = await fetchSomething();
    return data.items;
  } catch (error) {
    console.error('Failed to fetch:', error);
    throw error; // or return default value
  }
}
\`\`\``,
    },
    {
      keywords: ['import', 'module', 'export'],
      title: 'Import/Export 수정',
      solution: `
\`\`\`typescript
// Default export
// file: module.ts
export default function myFunction() {}

// Import
import myFunction from './module';

// Named export
// file: module.ts
export function myFunction() {}
export const myValue = 1;

// Import
import { myFunction, myValue } from './module';

// Re-export
export { myFunction } from './module';
export * from './module';
\`\`\``,
    },
    {
      keywords: ['type', 'interface', 'typescript'],
      title: 'TypeScript 타입 수정',
      solution: `
\`\`\`typescript
// Type assertion
const value = someValue as ExpectedType;

// Type guard
function isUser(obj: unknown): obj is User {
  return typeof obj === 'object' && obj !== null && 'id' in obj;
}

// Generic type
function getValue<T>(arr: T[], index: number): T | undefined {
  return arr[index];
}

// Partial for optional fields
function updateUser(id: string, updates: Partial<User>) {
  // ...
}
\`\`\``,
    },
    {
      keywords: ['state', 'render', 'component', 'react'],
      title: 'React 상태/렌더링 수정',
      solution: `
\`\`\`tsx
// Conditional rendering
function Component({ data }: { data?: DataType }) {
  if (!data) return <Loading />;
  return <Content data={data} />;
}

// Loading state
const [isLoading, setIsLoading] = useState(true);
const [error, setError] = useState<Error | null>(null);

useEffect(() => {
  fetchData()
    .then(setData)
    .catch(setError)
    .finally(() => setIsLoading(false));
}, []);

if (isLoading) return <Loading />;
if (error) return <Error error={error} />;
\`\`\``,
    },
  ];

  const issueLower = issue.toLowerCase();
  const relevantFixes = fixes.filter((f) =>
    f.keywords.some((kw) => issueLower.includes(kw))
  );

  if (relevantFixes.length > 0) {
    suggestion += `
## 제안된 수정 방안
`;
    for (const fix of relevantFixes) {
      suggestion += `
### ${fix.title}
${fix.solution}
`;
    }
  }

  if (framework) {
    suggestion += `
## ${framework} 관련 팁
`;
    const frameworkTips: Record<string, string> = {
      react: `- useMemo/useCallback으로 불필요한 리렌더링 방지
- React.StrictMode에서 개발 중 이중 렌더링 확인
- React DevTools로 컴포넌트 상태 확인`,
      express: `- 에러 핸들링 미들웨어 추가
- async 핸들러는 express-async-errors 또는 try-catch 사용
- req.body 파싱 미들웨어 확인 (express.json())`,
      nextjs: `- getServerSideProps vs getStaticProps 선택 확인
- API routes의 올바른 HTTP 메서드 확인
- Image 컴포넌트의 domains 설정 확인`,
      prisma: `- prisma generate 실행 확인
- 마이그레이션 상태 확인 (prisma migrate status)
- 연결 풀 설정 확인`,
    };

    const tip = frameworkTips[framework.toLowerCase()];
    if (tip) {
      suggestion += tip;
    }
  }

  suggestion += `
## 일반적인 체크리스트

- [ ] 코드 변경 후 서버/앱 재시작
- [ ] 캐시 클리어 (브라우저, 빌드 캐시)
- [ ] 의존성 재설치 (node_modules 삭제 후 npm install)
- [ ] 환경 변수 설정 확인
- [ ] TypeScript 컴파일 에러 확인 (npm run build)
`;

  return suggestion;
}

export async function handleDebugTool(
  name: string,
  args: Record<string, unknown> | undefined
): Promise<{ content: Array<{ type: string; text: string }> }> {
  if (name === 'analyze_error') {
    const parsed = AnalyzeErrorSchema.parse(args);
    const analysis = analyzeError(
      parsed.errorMessage,
      parsed.errorType,
      parsed.stackTrace,
      parsed.context
    );

    return {
      content: [{ type: 'text', text: analysis }],
    };
  }

  if (name === 'suggest_fix') {
    const parsed = SuggestFixSchema.parse(args);
    const suggestion = suggestFix(
      parsed.issue,
      parsed.codeSnippet,
      parsed.language,
      parsed.framework
    );

    return {
      content: [{ type: 'text', text: suggestion }],
    };
  }

  throw new Error(`Unknown debug tool: ${name}`);
}
