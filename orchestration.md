# MCP 개발 워크플로우 오케스트레이션

## 기본 작업 순서

1. 프론트 개발 전 PRD 문서 작성
2. 위 문서대로 개발 지시 후, 디자인 디테일 작업
3. 백엔드 개발 전 DB 스키마 및 API 기능 문서 작성
4. 위 문서를 바탕으로 서버 환경에 맞춰 작업 요청
5. 디버깅하고 수정 진행

---

## 상세 워크플로우

### 1단계: 프로젝트 기획

**목표**: PRD(Product Requirements Document) 작성

**사용 도구**:
- `create_prd`: PRD 템플릿 생성
- `validate_prd`: PRD 완성도 검증

**리소스**:
- `template://prd`: PRD 템플릿

**체크리스트**:
- [ ] 프로젝트 개요 작성
- [ ] 목표 및 KPI 정의
- [ ] 사용자 페르소나 정의
- [ ] 기능 요구사항 목록화 (P0/P1/P2)
- [ ] 비기능 요구사항 정의
- [ ] PRD 검증 통과

### 2단계: 설계

**목표**: DB 스키마 및 API 명세 작성

**사용 도구**:
- `create_db_schema`: DB 스키마 템플릿 생성
- `create_api_spec`: API 명세 템플릿 생성
- `read_env_config`: 환경 설정 확인

**리소스**:
- `template://schema/{dbType}`: DB 스키마 템플릿
- `template://api/{style}`: API 명세 템플릿
- `env://config/stack`: 기술 스택 설정

**체크리스트**:
- [ ] 엔티티 정의
- [ ] 관계 설계 (1:1, 1:N, N:M)
- [ ] 인덱스 전략 수립
- [ ] API 엔드포인트 정의
- [ ] 요청/응답 스키마 정의
- [ ] 인증/권한 설계

### 3단계: 구현

**목표**: 코드 작성

**사용 도구**:
- `get_codegen_guide`: 코드 생성 가이드 확인
- `get_project_context`: 프로젝트 환경 컨텍스트 확인
- `read_env_config`: 환경 설정 참조

**리소스**:
- `env://config`: 전체 환경 설정
- `env://config/conventions`: 코딩 컨벤션

**코드 작성 순서**:
1. 프로젝트 초기화
2. 데이터 모델/엔티티 구현
3. 리포지토리 레이어 구현
4. 서비스 레이어 구현
5. API 컨트롤러 구현
6. 미들웨어 구현
7. 프론트엔드 구현

### 4단계: 디버깅

**목표**: 오류 해결 및 안정화

**사용 도구**:
- `analyze_error`: 에러 분석
- `suggest_fix`: 수정 방안 제안

**디버깅 프로세스**:
1. 에러 메시지 수집
2. `analyze_error`로 원인 분석
3. `suggest_fix`로 수정 방안 확인
4. 수정 적용
5. 테스트로 검증

### 5단계: 배포

**목표**: 컨테이너화 및 배포

**리소스**:
- `env://config/container`: 컨테이너 설정
- `env://config/server`: 서버 환경 설정

**체크리스트**:
- [ ] Dockerfile 작성
- [ ] docker-compose.yml 작성
- [ ] 환경 변수 설정
- [ ] 빌드 테스트
- [ ] 배포

---

## 도구 요약

### PRD 도구
| Tool | 설명 |
|------|------|
| `create_prd` | PRD 템플릿 생성 및 가이드 제공 |
| `validate_prd` | PRD 완성도 검증 |

### 스키마/API 도구
| Tool | 설명 |
|------|------|
| `create_db_schema` | DB 스키마 템플릿 생성 |
| `create_api_spec` | API 명세 템플릿 생성 |

### 코드 생성 가이드 도구
| Tool | 설명 |
|------|------|
| `get_codegen_guide` | env.md 기반 코드 생성 가이드 제공 |
| `get_project_context` | 프로젝트 환경 컨텍스트 제공 |

### 디버깅 도구
| Tool | 설명 |
|------|------|
| `analyze_error` | 에러 분석 가이드 제공 |
| `suggest_fix` | 수정 방안 제안 |

### 환경 관리 도구
| Tool | 설명 |
|------|------|
| `read_env_config` | env.md 설정 읽기 |
| `update_env_config` | env.md 설정 업데이트 |

---

## 리소스 요약

| URI | 설명 |
|-----|------|
| `workflow://orchestration` | 작업 순서 문서 |
| `env://config` | 전체 환경 설정 |
| `env://config/{section}` | 특정 섹션 설정 |
| `template://prd` | PRD 템플릿 |
| `template://schema/{dbType}` | DB 스키마 템플릿 |
| `template://api/{style}` | API 명세 템플릿 |

---

## 프롬프트

| 프롬프트 | 용도 |
|----------|------|
| `start-project` | 새 프로젝트 시작 가이드 |
| `debug-session` | 디버깅 세션 시작 |
| `code-review` | 코드 리뷰 가이드 |
| `api-design` | API 설계 가이드 |

---

## 모범 사례

### 문서화
- PRD는 충분히 상세하게 작성
- API 명세는 예제 포함
- 코드 주석은 "왜"를 설명

### 코드 품질
- TypeScript strict mode 사용
- ESLint + Prettier 적용
- 테스트 커버리지 80% 이상

### 보안
- 입력 검증 필수
- 민감 정보 환경 변수 사용
- HTTPS 필수

### 성능
- N+1 쿼리 방지
- 적절한 인덱스 사용
- 캐싱 전략 수립
