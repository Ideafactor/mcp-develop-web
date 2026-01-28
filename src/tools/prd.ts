import { z } from 'zod';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

export const prdTools = [
  {
    name: 'create_prd',
    description: 'Create a PRD (Product Requirements Document) template with guidance. Returns a structured template and guidelines for writing a comprehensive PRD.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        projectName: {
          type: 'string',
          description: 'Name of the project',
        },
        projectType: {
          type: 'string',
          enum: ['web-app', 'api', 'mobile', 'cli', 'library'],
          description: 'Type of project',
        },
        brief: {
          type: 'string',
          description: 'Brief description of what the project should do',
        },
      },
      required: ['projectName', 'projectType'],
    },
  },
  {
    name: 'validate_prd',
    description: 'Validate a PRD for completeness and quality. Checks if all required sections are present and provides feedback.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        prdContent: {
          type: 'string',
          description: 'The PRD content to validate',
        },
      },
      required: ['prdContent'],
    },
  },
];

const CreatePrdSchema = z.object({
  projectName: z.string(),
  projectType: z.enum(['web-app', 'api', 'mobile', 'cli', 'library']),
  brief: z.string().optional(),
});

const ValidatePrdSchema = z.object({
  prdContent: z.string(),
});

function getPrdTemplate(projectName: string, projectType: string, brief?: string): string {
  const templatePath = join(process.cwd(), 'templates', 'prd', 'template.md');

  let template: string;
  if (existsSync(templatePath)) {
    template = readFileSync(templatePath, 'utf-8');
  } else {
    template = getDefaultPrdTemplate();
  }

  return template
    .replace(/\{\{PROJECT_NAME\}\}/g, projectName)
    .replace(/\{\{PROJECT_TYPE\}\}/g, projectType)
    .replace(/\{\{BRIEF\}\}/g, brief || '(프로젝트 개요를 작성하세요)');
}

function getDefaultPrdTemplate(): string {
  return `# {{PROJECT_NAME}} PRD

## 1. 개요

### 1.1 프로젝트 정보
- **프로젝트명**: {{PROJECT_NAME}}
- **프로젝트 유형**: {{PROJECT_TYPE}}
- **작성일**: ${new Date().toISOString().split('T')[0]}
- **버전**: 1.0

### 1.2 프로젝트 요약
{{BRIEF}}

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

### 3.2 사용자 페르소나
#### 페르소나 1
- **이름**:
- **역할**:
- **니즈**:
- **Pain Points**:

## 4. 기능 요구사항

### 4.1 핵심 기능 (Must Have)
| ID | 기능명 | 설명 | 우선순위 |
|----|--------|------|----------|
| F001 | | | P0 |

### 4.2 부가 기능 (Should Have)
| ID | 기능명 | 설명 | 우선순위 |
|----|--------|------|----------|
| F101 | | | P1 |

### 4.3 향후 기능 (Could Have)
| ID | 기능명 | 설명 | 우선순위 |
|----|--------|------|----------|
| F201 | | | P2 |

## 5. 비기능 요구사항

### 5.1 성능
- 응답 시간:
- 처리량:
- 동시 사용자:

### 5.2 보안
- 인증 방식:
- 권한 관리:
- 데이터 암호화:

### 5.3 확장성
- 수평 확장:
- 수직 확장:

## 6. 기술 스택

### 6.1 프론트엔드
-

### 6.2 백엔드
-

### 6.3 데이터베이스
-

### 6.4 인프라
-

## 7. 제약사항

### 7.1 기술적 제약
-

### 7.2 비즈니스 제약
-

### 7.3 시간 제약
-

## 8. 릴리스 계획

### 8.1 마일스톤
| 마일스톤 | 목표일 | 주요 기능 |
|----------|--------|----------|
| MVP | | |
| v1.0 | | |

## 9. 부록

### 9.1 용어 정의
| 용어 | 정의 |
|------|------|
| | |

### 9.2 참고 자료
-
`;
}

function validatePrdContent(content: string): { isValid: boolean; score: number; feedback: string[] } {
  const requiredSections = [
    { name: '개요', pattern: /##\s*1\.\s*개요|##\s*개요/i },
    { name: '목표', pattern: /##\s*2\.\s*목표|##\s*목표/i },
    { name: '사용자', pattern: /##\s*3\.\s*사용자|##\s*사용자/i },
    { name: '기능 요구사항', pattern: /##\s*4\.\s*기능|##\s*기능\s*요구사항/i },
    { name: '비기능 요구사항', pattern: /##\s*5\.\s*비기능|##\s*비기능\s*요구사항/i },
    { name: '기술 스택', pattern: /##\s*6\.\s*기술|##\s*기술\s*스택/i },
  ];

  const feedback: string[] = [];
  let sectionsFound = 0;

  for (const section of requiredSections) {
    if (section.pattern.test(content)) {
      sectionsFound++;
    } else {
      feedback.push(`누락된 섹션: ${section.name}`);
    }
  }

  // Check for placeholder content
  if (content.includes('(프로젝트 개요를 작성하세요)')) {
    feedback.push('프로젝트 개요가 작성되지 않았습니다');
  }

  // Check for empty tables
  const emptyTableRows = (content.match(/\|\s*\|\s*\|\s*\|/g) || []).length;
  if (emptyTableRows > 3) {
    feedback.push(`${emptyTableRows}개의 빈 테이블 행이 있습니다`);
  }

  // Check for unchecked checkboxes (too many indicates incomplete)
  const uncheckedBoxes = (content.match(/- \[ \]/g) || []).length;
  if (uncheckedBoxes > 5) {
    feedback.push(`${uncheckedBoxes}개의 미완성 체크박스가 있습니다`);
  }

  const score = Math.round((sectionsFound / requiredSections.length) * 100);
  const isValid = score >= 80 && feedback.length <= 2;

  if (isValid) {
    feedback.unshift('PRD가 충분히 완성되었습니다');
  }

  return { isValid, score, feedback };
}

export async function handlePrdTool(
  name: string,
  args: Record<string, unknown> | undefined
): Promise<{ content: Array<{ type: string; text: string }> }> {
  if (name === 'create_prd') {
    const parsed = CreatePrdSchema.parse(args);
    const template = getPrdTemplate(parsed.projectName, parsed.projectType, parsed.brief);

    return {
      content: [
        {
          type: 'text',
          text: `# PRD 템플릿 생성 완료

## 작성 가이드

1. **개요 섹션**: 프로젝트의 배경과 목적을 명확히 서술하세요
2. **사용자 섹션**: 구체적인 페르소나를 정의하세요
3. **기능 요구사항**: P0(필수) → P1(중요) → P2(희망) 순으로 우선순위를 지정하세요
4. **비기능 요구사항**: 수치화할 수 있는 목표를 설정하세요

## 생성된 템플릿

${template}`,
        },
      ],
    };
  }

  if (name === 'validate_prd') {
    const parsed = ValidatePrdSchema.parse(args);
    const result = validatePrdContent(parsed.prdContent);

    return {
      content: [
        {
          type: 'text',
          text: `# PRD 검증 결과

## 점수: ${result.score}/100

## 상태: ${result.isValid ? '✅ 통과' : '⚠️ 보완 필요'}

## 피드백
${result.feedback.map((f) => `- ${f}`).join('\n')}

## 다음 단계
${result.isValid
  ? '- PRD가 준비되었습니다. DB 스키마 설계를 진행하세요.'
  : '- 위 피드백을 반영하여 PRD를 보완해주세요.'}`,
        },
      ],
    };
  }

  throw new Error(`Unknown PRD tool: ${name}`);
}
