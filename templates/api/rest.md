# {{PROJECT_NAME}} REST API Specification

## 개요

- **Base URL**: `https://api.example.com/api/v1`
- **인증**: Bearer Token (JWT)
- **Content-Type**: `application/json`
- **API 버전**: v1

## 인증

### 로그인

```
POST /auth/login
```

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 3600,
    "tokenType": "Bearer"
  }
}
```

### 토큰 갱신

```
POST /auth/refresh
```

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### 로그아웃

```
POST /auth/logout
Authorization: Bearer {token}
```

## 공통 규칙

### 요청 헤더

| 헤더 | 값 | 필수 | 설명 |
|------|-----|------|------|
| Authorization | Bearer {token} | 조건부 | 인증된 요청에 필요 |
| Content-Type | application/json | Yes | 요청 본문 형식 |
| Accept | application/json | No | 응답 형식 |
| X-Request-ID | UUID | No | 요청 추적용 |

### 응답 형식

#### 단일 리소스
```json
{
  "data": {
    "id": "123",
    "type": "user",
    "attributes": { ... }
  }
}
```

#### 목록
```json
{
  "data": [
    { "id": "1", ... },
    { "id": "2", ... }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  },
  "links": {
    "self": "/api/v1/users?page=1",
    "next": "/api/v1/users?page=2",
    "prev": null,
    "first": "/api/v1/users?page=1",
    "last": "/api/v1/users?page=5"
  }
}
```

### 에러 응답 (RFC 7807)

```json
{
  "type": "https://api.example.com/errors/validation",
  "title": "Validation Error",
  "status": 400,
  "detail": "The request body contains invalid data",
  "instance": "/api/v1/users",
  "errors": [
    {
      "field": "email",
      "code": "invalid_format",
      "message": "Invalid email format"
    }
  ],
  "traceId": "abc-123-def"
}
```

### HTTP 상태 코드

| 코드 | 의미 | 사용 시점 |
|------|------|----------|
| 200 | OK | 조회/수정 성공 |
| 201 | Created | 생성 성공 |
| 204 | No Content | 삭제 성공 |
| 400 | Bad Request | 잘못된 요청 형식 |
| 401 | Unauthorized | 인증 필요 |
| 403 | Forbidden | 권한 없음 |
| 404 | Not Found | 리소스 없음 |
| 409 | Conflict | 충돌 (중복 등) |
| 422 | Unprocessable Entity | 비즈니스 규칙 위반 |
| 429 | Too Many Requests | 속도 제한 초과 |
| 500 | Internal Server Error | 서버 오류 |

## 리소스 API

### Users

#### 사용자 목록 조회

```
GET /users
Authorization: Bearer {token}
```

**Query Parameters:**
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|----------|------|------|--------|------|
| page | integer | N | 1 | 페이지 번호 |
| limit | integer | N | 20 | 페이지당 항목 (최대 100) |
| sort | string | N | -createdAt | 정렬 (prefix -: 내림차순) |
| role | string | N | - | 역할 필터 |
| isActive | boolean | N | - | 활성 상태 필터 |
| q | string | N | - | 검색어 (이름, 이메일) |

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid-1",
      "email": "user@example.com",
      "name": "User Name",
      "role": "user",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150
  }
}
```

#### 사용자 상세 조회

```
GET /users/{id}
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "data": {
    "id": "uuid-1",
    "email": "user@example.com",
    "name": "User Name",
    "role": "user",
    "isActive": true,
    "profile": {
      "avatar": "https://...",
      "bio": "..."
    },
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 사용자 생성

```
POST /users
Authorization: Bearer {token}
```

**Request:**
```json
{
  "email": "newuser@example.com",
  "password": "securePassword123!",
  "name": "New User",
  "role": "user"
}
```

**Response (201):**
```json
{
  "data": {
    "id": "uuid-new",
    "email": "newuser@example.com",
    "name": "New User",
    "role": "user",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 사용자 수정

```
PATCH /users/{id}
Authorization: Bearer {token}
```

**Request:**
```json
{
  "name": "Updated Name",
  "profile": {
    "bio": "New bio"
  }
}
```

#### 사용자 삭제

```
DELETE /users/{id}
Authorization: Bearer {token}
```

**Response (204):** No Content

## Rate Limiting

응답 헤더에 제한 정보 포함:

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640000000
```

| 엔드포인트 | 제한 |
|------------|------|
| 인증 API | 10 req/min |
| 일반 API | 1000 req/hour |
| 검색 API | 100 req/min |

## Webhooks

### 이벤트 타입

| 이벤트 | 설명 |
|--------|------|
| user.created | 사용자 생성됨 |
| user.updated | 사용자 수정됨 |
| user.deleted | 사용자 삭제됨 |

### Webhook Payload

```json
{
  "id": "evt_123",
  "type": "user.created",
  "timestamp": "2024-01-01T00:00:00Z",
  "data": {
    "id": "user_123",
    ...
  }
}
```

## 버전 관리

- URL 버전: `/api/v1/`, `/api/v2/`
- 이전 버전 지원: 최소 6개월
- 폐기 예정 헤더: `Deprecation: true`
