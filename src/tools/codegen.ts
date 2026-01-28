import { z } from 'zod';
import { EnvParser } from '../utils/env-parser.js';
import { join } from 'path';

export const codegenTools = [
  {
    name: 'get_codegen_guide',
    description: 'Get code generation guide based on env.md configuration. Provides framework-specific patterns, conventions, and best practices.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        component: {
          type: 'string',
          enum: ['frontend', 'backend', 'database', 'api', 'all'],
          description: 'Which component to get guidance for',
        },
        framework: {
          type: 'string',
          description: 'Specific framework (e.g., react, express, fastify)',
        },
      },
      required: ['component'],
    },
  },
  {
    name: 'get_project_context',
    description: 'Get full project context including environment configuration, tech stack, and coding conventions.',
    inputSchema: {
      type: 'object' as const,
      properties: {},
      required: [],
    },
  },
  {
    name: 'read_env_config',
    description: 'Read environment configuration from env.md file.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        section: {
          type: 'string',
          description: 'Specific section to read (e.g., "Server Environment", "Technology Stack")',
        },
        subsection: {
          type: 'string',
          description: 'Specific subsection to read (e.g., "Development", "Frontend")',
        },
      },
      required: [],
    },
  },
  {
    name: 'update_env_config',
    description: 'Update a specific value in env.md configuration.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        section: {
          type: 'string',
          description: 'Section name',
        },
        subsection: {
          type: 'string',
          description: 'Subsection name',
        },
        key: {
          type: 'string',
          description: 'Configuration key',
        },
        value: {
          type: 'string',
          description: 'New value',
        },
      },
      required: ['section', 'subsection', 'key', 'value'],
    },
  },
];

const GetCodegenGuideSchema = z.object({
  component: z.enum(['frontend', 'backend', 'database', 'api', 'all']),
  framework: z.string().optional(),
});

const ReadEnvConfigSchema = z.object({
  section: z.string().optional(),
  subsection: z.string().optional(),
});

const UpdateEnvConfigSchema = z.object({
  section: z.string(),
  subsection: z.string(),
  key: z.string(),
  value: z.string(),
});

function getCodegenGuide(component: string, framework?: string): string {
  const envParser = new EnvParser(join(process.cwd(), 'env.md'));

  let config;
  try {
    config = envParser.toJSON();
  } catch {
    config = {};
  }

  const techStack = config['Technology Stack'] || {};
  const conventions = config['Coding Conventions'] || {};

  const guides: Record<string, string> = {
    frontend: getFrontendGuide(techStack['Frontend'] || {}, conventions, framework),
    backend: getBackendGuide(techStack['Backend'] || {}, conventions, framework),
    database: getDatabaseGuide(techStack['Database'] || {}, conventions),
    api: getApiGuide(conventions['API Conventions'] || {}, framework),
    all: '',
  };

  if (component === 'all') {
    return Object.entries(guides)
      .filter(([key]) => key !== 'all')
      .map(([key, value]) => `## ${key.toUpperCase()}\n\n${value}`)
      .join('\n\n---\n\n');
  }

  return guides[component] || 'Unknown component';
}

function getFrontendGuide(
  techConfig: Record<string, string>,
  conventions: Record<string, Record<string, string>>,
  framework?: string
): string {
  const fw = framework || techConfig['Framework'] || 'React';
  const styling = techConfig['Styling'] || 'Tailwind CSS';
  const buildTool = techConfig['Build Tool'] || 'Vite';

  return `# Frontend 코드 생성 가이드

## 기술 스택
- **Framework**: ${fw}
- **Styling**: ${styling}
- **Build Tool**: ${buildTool}

## 프로젝트 구조
\`\`\`
src/
├── components/          # 재사용 컴포넌트
│   ├── ui/             # 기본 UI 컴포넌트
│   └── features/       # 기능별 컴포넌트
├── hooks/              # 커스텀 훅
├── lib/                # 유틸리티 함수
├── pages/              # 페이지 컴포넌트
├── services/           # API 호출 레이어
├── stores/             # 상태 관리
└── types/              # TypeScript 타입
\`\`\`

## 컴포넌트 패턴

### 컴포넌트 작성 규칙
\`\`\`typescript
// 함수형 컴포넌트 + TypeScript
interface Props {
  title: string;
  onAction?: () => void;
}

export function MyComponent({ title, onAction }: Props) {
  return (
    <div>
      <h1>{title}</h1>
      {onAction && <button onClick={onAction}>Action</button>}
    </div>
  );
}
\`\`\`

### 네이밍 컨벤션
- 컴포넌트: PascalCase (예: UserProfile.tsx)
- 훅: camelCase, use 접두사 (예: useAuth.ts)
- 유틸리티: camelCase (예: formatDate.ts)
- 상수: SCREAMING_SNAKE_CASE

### 상태 관리 패턴
- 로컬 상태: useState, useReducer
- 서버 상태: React Query / SWR
- 전역 상태: Zustand / Jotai

## 스타일링 가이드
${styling.includes('Tailwind')
    ? `- Tailwind CSS 클래스 사용
- @apply로 반복 패턴 추출
- cn() 유틸리티로 조건부 클래스`
    : `- CSS Modules 또는 styled-components 사용
- BEM 네이밍 또는 컴포넌트 스코프 스타일`}
`;
}

function getBackendGuide(
  techConfig: Record<string, string>,
  conventions: Record<string, Record<string, string>>,
  framework?: string
): string {
  const runtime = techConfig['Runtime'] || 'Node.js 20 LTS';
  const fw = framework || techConfig['Framework'] || 'Express';
  const orm = techConfig['ORM'] || 'Prisma';

  return `# Backend 코드 생성 가이드

## 기술 스택
- **Runtime**: ${runtime}
- **Framework**: ${fw}
- **ORM**: ${orm}

## 프로젝트 구조
\`\`\`
src/
├── controllers/        # 요청 핸들러
├── services/           # 비즈니스 로직
├── repositories/       # 데이터 접근 레이어
├── models/             # 데이터 모델/엔티티
├── middlewares/        # 미들웨어
├── routes/             # 라우트 정의
├── utils/              # 유틸리티
├── validators/         # 입력 검증
└── types/              # TypeScript 타입
\`\`\`

## 레이어드 아키텍처

### Controller (얇게 유지)
\`\`\`typescript
export async function getUser(req: Request, res: Response) {
  const { id } = req.params;
  const user = await userService.findById(id);
  res.json({ data: user });
}
\`\`\`

### Service (비즈니스 로직)
\`\`\`typescript
export class UserService {
  async findById(id: string): Promise<User> {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }
}
\`\`\`

### Repository (데이터 접근)
\`\`\`typescript
export class UserRepository {
  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  }
}
\`\`\`

## 에러 처리
\`\`\`typescript
// 커스텀 에러 클래스
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string
  ) {
    super(message);
  }
}

// 전역 에러 핸들러
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      type: \`/errors/\${err.code || 'unknown'}\`,
      title: err.message,
      status: err.statusCode,
    });
  }
  // ...
});
\`\`\`

## 검증 패턴 (Zod)
\`\`\`typescript
const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(100),
  password: z.string().min(8),
});

type CreateUserDto = z.infer<typeof CreateUserSchema>;
\`\`\`
`;
}

function getDatabaseGuide(
  techConfig: Record<string, string>,
  conventions: Record<string, Record<string, string>>
): string {
  const primary = techConfig['Primary'] || 'PostgreSQL';
  const cache = techConfig['Cache'] || 'Redis';

  return `# Database 코드 생성 가이드

## 기술 스택
- **Primary DB**: ${primary}
- **Cache**: ${cache}

## Prisma 스키마 패턴

### 모델 정의
\`\`\`prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  posts     Post[]
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("users")
}
\`\`\`

### 관계 패턴
\`\`\`prisma
// 1:N
model Post {
  id       String @id @default(uuid())
  author   User   @relation(fields: [authorId], references: [id])
  authorId String @map("author_id")
}

// N:M (명시적 조인 테이블)
model PostTag {
  postId String @map("post_id")
  tagId  String @map("tag_id")
  post   Post   @relation(fields: [postId], references: [id])
  tag    Tag    @relation(fields: [tagId], references: [id])

  @@id([postId, tagId])
  @@map("post_tags")
}
\`\`\`

## 쿼리 최적화

### Include vs Select
\`\`\`typescript
// 필요한 필드만 선택
const user = await prisma.user.findUnique({
  where: { id },
  select: {
    id: true,
    email: true,
    posts: {
      select: { id: true, title: true },
      take: 10,
    },
  },
});
\`\`\`

### 트랜잭션
\`\`\`typescript
await prisma.$transaction(async (tx) => {
  const user = await tx.user.create({ data: userData });
  await tx.profile.create({ data: { userId: user.id, ...profileData } });
  return user;
});
\`\`\`

## Redis 캐싱 패턴
\`\`\`typescript
async function getCachedUser(id: string): Promise<User> {
  const cached = await redis.get(\`user:\${id}\`);
  if (cached) return JSON.parse(cached);

  const user = await prisma.user.findUnique({ where: { id } });
  if (user) {
    await redis.setex(\`user:\${id}\`, 3600, JSON.stringify(user));
  }
  return user;
}
\`\`\`
`;
}

function getApiGuide(
  apiConventions: Record<string, string>,
  framework?: string
): string {
  const style = apiConventions['Style'] || 'RESTful';
  const versioning = apiConventions['Versioning'] || 'URL prefix (/api/v1)';

  return `# API 코드 생성 가이드

## 규칙
- **스타일**: ${style}
- **버저닝**: ${versioning}

## Express 라우터 패턴
\`\`\`typescript
import { Router } from 'express';
import { validate } from '../middlewares/validate';
import { authenticate } from '../middlewares/auth';
import * as userController from '../controllers/user';
import { CreateUserSchema, UpdateUserSchema } from '../validators/user';

const router = Router();

router.get('/', userController.list);
router.get('/:id', userController.getById);
router.post('/', validate(CreateUserSchema), userController.create);
router.patch('/:id', authenticate, validate(UpdateUserSchema), userController.update);
router.delete('/:id', authenticate, userController.remove);

export default router;
\`\`\`

## 응답 헬퍼
\`\`\`typescript
export function success<T>(data: T, meta?: object) {
  return { data, ...(meta && { meta }) };
}

export function paginated<T>(items: T[], page: number, limit: number, total: number) {
  return {
    data: items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
\`\`\`

## 미들웨어 패턴

### 인증
\`\`\`typescript
export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) throw new UnauthorizedError('Token required');

  const payload = await verifyToken(token);
  req.user = payload;
  next();
}
\`\`\`

### 검증
\`\`\`typescript
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      throw new ValidationError(result.error.errors);
    }
    req.body = result.data;
    next();
  };
}
\`\`\`
`;
}

function getProjectContext(): string {
  const envParser = new EnvParser(join(process.cwd(), 'env.md'));

  let config;
  try {
    config = envParser.toJSON();
  } catch {
    return `# 프로젝트 컨텍스트

env.md 파일을 찾을 수 없습니다. 먼저 환경 설정을 구성해주세요.`;
  }

  return `# 프로젝트 컨텍스트

## 환경 설정 요약

${Object.entries(config)
    .map(
      ([section, subsections]) =>
        `### ${section}\n${Object.entries(subsections as Record<string, Record<string, string>>)
          .map(
            ([sub, values]) =>
              `#### ${sub}\n${Object.entries(values)
                .map(([k, v]) => `- ${k}: ${v}`)
                .join('\n')}`
          )
          .join('\n\n')}`
    )
    .join('\n\n')}

## 워크플로우 권장사항

1. **PRD 작성**: \`create_prd\` 도구 사용
2. **DB 스키마 설계**: \`create_db_schema\` 도구 사용
3. **API 명세 작성**: \`create_api_spec\` 도구 사용
4. **코드 작성**: 위 가이드라인 참조
5. **디버깅**: \`analyze_error\`, \`suggest_fix\` 도구 사용
`;
}

export async function handleCodegenTool(
  name: string,
  args: Record<string, unknown> | undefined
): Promise<{ content: Array<{ type: string; text: string }> }> {
  if (name === 'get_codegen_guide') {
    const parsed = GetCodegenGuideSchema.parse(args);
    const guide = getCodegenGuide(parsed.component, parsed.framework);

    return {
      content: [{ type: 'text', text: guide }],
    };
  }

  if (name === 'get_project_context') {
    const context = getProjectContext();
    return {
      content: [{ type: 'text', text: context }],
    };
  }

  if (name === 'read_env_config') {
    const parsed = ReadEnvConfigSchema.parse(args);
    const envParser = new EnvParser(join(process.cwd(), 'env.md'));

    let result: string;

    if (!parsed.section) {
      result = JSON.stringify(envParser.toJSON(), null, 2);
    } else if (!parsed.subsection) {
      const section = envParser.getSection(parsed.section);
      if (!section) {
        throw new Error(`Section not found: ${parsed.section}`);
      }
      const sectionData: Record<string, Record<string, string>> = {};
      for (const [sub, values] of section.subsections) {
        sectionData[sub] = Object.fromEntries(values);
      }
      result = JSON.stringify(sectionData, null, 2);
    } else {
      const subsection = envParser.getSubsection(parsed.section, parsed.subsection);
      if (!subsection) {
        throw new Error(`Subsection not found: ${parsed.section}/${parsed.subsection}`);
      }
      result = JSON.stringify(Object.fromEntries(subsection), null, 2);
    }

    return {
      content: [
        {
          type: 'text',
          text: `# 환경 설정\n\n\`\`\`json\n${result}\n\`\`\``,
        },
      ],
    };
  }

  if (name === 'update_env_config') {
    const parsed = UpdateEnvConfigSchema.parse(args);
    const envParser = new EnvParser(join(process.cwd(), 'env.md'));

    envParser.updateValue(parsed.section, parsed.subsection, parsed.key, parsed.value);

    return {
      content: [
        {
          type: 'text',
          text: `설정이 업데이트되었습니다: ${parsed.section}/${parsed.subsection}/${parsed.key} = ${parsed.value}`,
        },
      ],
    };
  }

  throw new Error(`Unknown codegen tool: ${name}`);
}
