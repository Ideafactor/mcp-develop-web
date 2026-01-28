# {{PROJECT_NAME}} PostgreSQL Schema

## 데이터베이스 설정

```sql
-- 확장 기능 활성화
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 스키마 생성
CREATE SCHEMA IF NOT EXISTS app;
SET search_path TO app, public;
```

## 공통 함수

```sql
-- updated_at 자동 업데이트 트리거 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

## 테이블 정의

### users (사용자)

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    is_active BOOLEAN DEFAULT true,
    email_verified_at TIMESTAMP WITH TIME ZONE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 인덱스
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active) WHERE is_active = true;

-- 트리거
CREATE TRIGGER trigger_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

### sessions (세션)

```sql
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 인덱스
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);
CREATE INDEX idx_sessions_token_hash ON sessions(token_hash);
```

## 관계 다이어그램

```
┌─────────────┐       ┌─────────────┐
│   users     │───────│  sessions   │
│             │  1:N  │             │
└─────────────┘       └─────────────┘
      │
      │ (추가 관계 정의)
      │
      ▼
```

## 뷰 정의

```sql
-- 활성 사용자 뷰
CREATE VIEW active_users AS
SELECT id, email, name, role, last_login_at
FROM users
WHERE is_active = true;
```

## 인덱스 전략

| 테이블 | 인덱스명 | 컬럼 | 타입 | 용도 |
|--------|----------|------|------|------|
| users | idx_users_email | email | B-tree | 로그인 조회 |
| users | idx_users_role | role | B-tree | 권한 필터링 |
| sessions | idx_sessions_token_hash | token_hash | B-tree | 토큰 검증 |

## 파티셔닝 전략

```sql
-- 예: 로그 테이블 월별 파티셔닝
CREATE TABLE audit_logs (
    id UUID DEFAULT gen_random_uuid(),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id UUID,
    user_id UUID,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
) PARTITION BY RANGE (created_at);

-- 월별 파티션 생성
CREATE TABLE audit_logs_2024_01 PARTITION OF audit_logs
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
```

## 마이그레이션

### 001_initial_schema.sql

```sql
-- Up
BEGIN;
-- (위의 테이블 생성 SQL)
COMMIT;

-- Down
BEGIN;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS users;
DROP FUNCTION IF EXISTS update_updated_at_column();
COMMIT;
```

## 시드 데이터

```sql
-- 관리자 계정 (개발 환경용)
INSERT INTO users (email, password_hash, name, role, is_active, email_verified_at)
VALUES (
    'admin@example.com',
    '$2b$12$...', -- bcrypt hash of 'admin123'
    'Admin',
    'admin',
    true,
    CURRENT_TIMESTAMP
);
```
