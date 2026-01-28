import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { EnvParser } from '../utils/env-parser.js';

export const envResources = [
  {
    uri: 'workflow://orchestration',
    name: 'Orchestration Workflow',
    description: '개발 워크플로우 순서 문서',
    mimeType: 'text/markdown',
  },
  {
    uri: 'env://config',
    name: 'Environment Configuration',
    description: '전체 환경 설정 (env.md)',
    mimeType: 'text/markdown',
  },
  {
    uri: 'env://config/server',
    name: 'Server Environment',
    description: '서버 환경 설정',
    mimeType: 'application/json',
  },
  {
    uri: 'env://config/container',
    name: 'Container Settings',
    description: '컨테이너 설정 (Docker, Kubernetes)',
    mimeType: 'application/json',
  },
  {
    uri: 'env://config/stack',
    name: 'Technology Stack',
    description: '기술 스택 설정',
    mimeType: 'application/json',
  },
  {
    uri: 'env://config/conventions',
    name: 'Coding Conventions',
    description: '코딩 컨벤션',
    mimeType: 'application/json',
  },
];

export async function handleEnvResource(
  uri: string
): Promise<{ contents: Array<{ uri: string; mimeType: string; text: string }> }> {
  const envPath = join(process.cwd(), 'env.md');
  const orchestrationPath = join(process.cwd(), 'orchestration.md');

  if (uri === 'workflow://orchestration') {
    let content = '# Orchestration Workflow\n\n(orchestration.md 파일이 없습니다)';

    if (existsSync(orchestrationPath)) {
      content = readFileSync(orchestrationPath, 'utf-8');
    }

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

  if (uri === 'env://config') {
    let content = '# Environment Configuration\n\n(env.md 파일이 없습니다)';

    if (existsSync(envPath)) {
      content = readFileSync(envPath, 'utf-8');
    }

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

  // Handle section-specific URIs
  const sectionMap: Record<string, string> = {
    'env://config/server': 'Server Environment',
    'env://config/container': 'Container Settings',
    'env://config/stack': 'Technology Stack',
    'env://config/conventions': 'Coding Conventions',
  };

  const sectionName = sectionMap[uri];
  if (sectionName) {
    const envParser = new EnvParser(envPath);
    const section = envParser.getSection(sectionName);

    if (!section) {
      return {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify({ error: `Section '${sectionName}' not found` }),
          },
        ],
      };
    }

    const sectionData: Record<string, Record<string, string>> = {};
    for (const [sub, values] of section.subsections) {
      sectionData[sub] = Object.fromEntries(values);
    }

    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(sectionData, null, 2),
        },
      ],
    };
  }

  throw new Error(`Unknown resource: ${uri}`);
}
