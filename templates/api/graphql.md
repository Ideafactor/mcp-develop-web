# {{PROJECT_NAME}} GraphQL API Specification

## 개요

- **Endpoint**: `https://api.example.com/graphql`
- **인증**: Bearer Token (HTTP Header)
- **Playground**: `https://api.example.com/graphql` (개발 환경)

## 인증

모든 요청에 Authorization 헤더 필요 (공개 쿼리 제외):

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

## 스키마

### 스칼라 타입

```graphql
scalar DateTime
scalar JSON
scalar UUID
scalar Email
scalar URL
```

### 공통 타입

```graphql
"""
Relay-style Node 인터페이스
"""
interface Node {
  id: ID!
}

"""
Relay-style Connection 페이지네이션
"""
type PageInfo {
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
  startCursor: String
  endCursor: String
}

"""
정렬 방향
"""
enum SortDirection {
  ASC
  DESC
}

"""
일반 에러 타입
"""
type Error {
  field: String
  code: String!
  message: String!
}

"""
검증 에러
"""
type ValidationError {
  errors: [Error!]!
}

"""
권한 에러
"""
type AuthorizationError {
  message: String!
}

"""
Not Found 에러
"""
type NotFoundError {
  message: String!
  resourceType: String!
  resourceId: ID!
}
```

## 사용자 (Users)

### 타입 정의

```graphql
"""
사용자 역할
"""
enum UserRole {
  USER
  ADMIN
  MODERATOR
}

"""
사용자 프로필
"""
type UserProfile {
  avatar: URL
  bio: String
  website: URL
}

"""
사용자
"""
type User implements Node {
  id: ID!
  email: Email!
  name: String!
  role: UserRole!
  isActive: Boolean!
  profile: UserProfile
  emailVerifiedAt: DateTime
  lastLoginAt: DateTime
  createdAt: DateTime!
  updatedAt: DateTime!
}

"""
사용자 Edge (Relay Connection)
"""
type UserEdge {
  node: User!
  cursor: String!
}

"""
사용자 Connection
"""
type UserConnection {
  edges: [UserEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}

"""
사용자 정렬 필드
"""
enum UserSortField {
  CREATED_AT
  NAME
  EMAIL
}

"""
사용자 정렬 입력
"""
input UserSortInput {
  field: UserSortField!
  direction: SortDirection!
}

"""
사용자 필터 입력
"""
input UserFilterInput {
  role: UserRole
  isActive: Boolean
  search: String
}
```

### 쿼리

```graphql
type Query {
  """
  현재 로그인한 사용자
  """
  me: User

  """
  ID로 사용자 조회
  """
  user(id: ID!): User

  """
  사용자 목록 (Relay Connection)
  """
  users(
    first: Int
    after: String
    last: Int
    before: String
    filter: UserFilterInput
    sort: UserSortInput
  ): UserConnection!
}
```

### 뮤테이션

```graphql
"""
사용자 생성 입력
"""
input CreateUserInput {
  email: Email!
  password: String!
  name: String!
  role: UserRole = USER
}

"""
사용자 수정 입력
"""
input UpdateUserInput {
  name: String
  profile: UpdateProfileInput
}

"""
프로필 수정 입력
"""
input UpdateProfileInput {
  avatar: URL
  bio: String
  website: URL
}

"""
사용자 생성 결과
"""
union CreateUserPayload = User | ValidationError

"""
사용자 수정 결과
"""
union UpdateUserPayload = User | ValidationError | NotFoundError | AuthorizationError

"""
삭제 결과
"""
type DeletePayload {
  success: Boolean!
  deletedId: ID
}

type Mutation {
  """
  사용자 생성
  """
  createUser(input: CreateUserInput!): CreateUserPayload!

  """
  사용자 수정
  """
  updateUser(id: ID!, input: UpdateUserInput!): UpdateUserPayload!

  """
  사용자 삭제
  """
  deleteUser(id: ID!): DeletePayload!

  """
  비밀번호 변경
  """
  changePassword(
    currentPassword: String!
    newPassword: String!
  ): User
}
```

### 서브스크립션

```graphql
type Subscription {
  """
  사용자 생성 이벤트
  """
  userCreated: User!

  """
  사용자 수정 이벤트
  """
  userUpdated(id: ID): User!
}
```

## 인증

### 타입

```graphql
"""
인증 토큰
"""
type AuthTokens {
  accessToken: String!
  refreshToken: String!
  expiresIn: Int!
}

"""
로그인 입력
"""
input LoginInput {
  email: Email!
  password: String!
}

"""
로그인 결과
"""
union LoginPayload = AuthTokens | ValidationError

type Mutation {
  """
  로그인
  """
  login(input: LoginInput!): LoginPayload!

  """
  토큰 갱신
  """
  refreshToken(refreshToken: String!): AuthTokens

  """
  로그아웃
  """
  logout: Boolean!
}
```

## 에러 처리

### Union 타입 패턴

```graphql
# 클라이언트에서 처리
mutation CreateUser($input: CreateUserInput!) {
  createUser(input: $input) {
    ... on User {
      id
      email
      name
    }
    ... on ValidationError {
      errors {
        field
        code
        message
      }
    }
  }
}
```

### GraphQL Errors

```json
{
  "errors": [
    {
      "message": "Not authenticated",
      "extensions": {
        "code": "UNAUTHENTICATED"
      }
    }
  ]
}
```

## 페이지네이션 사용법

```graphql
# 첫 페이지
query {
  users(first: 20) {
    edges {
      node {
        id
        name
      }
      cursor
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}

# 다음 페이지
query {
  users(first: 20, after: "cursor-from-previous") {
    edges {
      node {
        id
        name
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

## N+1 문제 해결

DataLoader 패턴 사용:

```typescript
// Resolver
const userLoader = new DataLoader(async (ids: string[]) => {
  const users = await prisma.user.findMany({
    where: { id: { in: ids } }
  });
  return ids.map(id => users.find(u => u.id === id));
});

// 사용
const user = await userLoader.load(userId);
```

## Rate Limiting

- 쿼리 복잡도 기반 제한
- 최대 복잡도: 1000 포인트/요청
- 응답 헤더에 사용량 정보 포함

## 버전 관리

- 스키마 폐기 예정 필드에 `@deprecated` 지시자 사용
- 새 필드 추가는 호환성 유지
- Breaking change는 새 엔드포인트로 분리
