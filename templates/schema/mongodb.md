# {{PROJECT_NAME}} MongoDB Schema

## 데이터베이스 설정

```javascript
// 데이터베이스 생성 및 사용
use {{PROJECT_NAME}};

// 관리자 사용자 생성
db.createUser({
  user: "app_user",
  pwd: "secure_password",
  roles: [{ role: "readWrite", db: "{{PROJECT_NAME}}" }]
});
```

## 컬렉션 정의

### users (사용자)

```javascript
// 컬렉션 생성 및 스키마 검증
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["email", "passwordHash", "name", "role", "isActive", "createdAt"],
      properties: {
        _id: {
          bsonType: "objectId"
        },
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
          description: "이메일 주소 (필수, 유효한 형식)"
        },
        passwordHash: {
          bsonType: "string",
          minLength: 60,
          description: "비밀번호 해시 (필수)"
        },
        name: {
          bsonType: "string",
          minLength: 1,
          maxLength: 100,
          description: "사용자 이름 (필수)"
        },
        role: {
          enum: ["user", "admin", "moderator"],
          description: "사용자 역할"
        },
        isActive: {
          bsonType: "bool",
          description: "활성 상태"
        },
        profile: {
          bsonType: "object",
          properties: {
            avatar: { bsonType: "string" },
            bio: { bsonType: "string", maxLength: 500 },
            website: { bsonType: "string" }
          }
        },
        emailVerifiedAt: {
          bsonType: ["date", "null"]
        },
        lastLoginAt: {
          bsonType: ["date", "null"]
        },
        createdAt: {
          bsonType: "date"
        },
        updatedAt: {
          bsonType: "date"
        }
      }
    }
  },
  validationLevel: "moderate",
  validationAction: "error"
});

// 인덱스 생성
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ isActive: 1 });
db.users.createIndex({ createdAt: -1 });
db.users.createIndex(
  { email: "text", name: "text" },
  { weights: { email: 10, name: 5 } }
);
```

### sessions (세션)

```javascript
db.createCollection("sessions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "tokenHash", "expiresAt", "createdAt"],
      properties: {
        userId: {
          bsonType: "objectId",
          description: "사용자 ID 참조"
        },
        tokenHash: {
          bsonType: "string"
        },
        ipAddress: {
          bsonType: ["string", "null"]
        },
        userAgent: {
          bsonType: ["string", "null"]
        },
        expiresAt: {
          bsonType: "date"
        },
        createdAt: {
          bsonType: "date"
        }
      }
    }
  }
});

// 인덱스
db.sessions.createIndex({ userId: 1 });
db.sessions.createIndex({ tokenHash: 1 });
db.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL 인덱스
```

## 임베디드 vs 레퍼런스 가이드

### 임베디드 문서 (1:1, 1:Few)
```javascript
// 사용자 프로필은 임베디드
{
  _id: ObjectId(),
  email: "user@example.com",
  profile: {  // 임베디드
    avatar: "https://...",
    bio: "..."
  }
}
```

### 레퍼런스 (1:Many, Many:Many)
```javascript
// 게시글은 레퍼런스
{
  _id: ObjectId(),
  userId: ObjectId("..."),  // 레퍼런스
  title: "...",
  content: "..."
}
```

## Aggregation Pipeline 예제

```javascript
// 역할별 사용자 수 집계
db.users.aggregate([
  { $match: { isActive: true } },
  { $group: { _id: "$role", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]);

// 사용자와 세션 조인
db.users.aggregate([
  { $match: { isActive: true } },
  {
    $lookup: {
      from: "sessions",
      localField: "_id",
      foreignField: "userId",
      as: "sessions"
    }
  },
  {
    $project: {
      email: 1,
      name: 1,
      sessionCount: { $size: "$sessions" }
    }
  }
]);
```

## 마이그레이션 스크립트

### 001_initial_collections.js

```javascript
// Up
db.createCollection("users");
db.createCollection("sessions");

// 인덱스 생성
db.users.createIndex({ email: 1 }, { unique: true });
db.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Down
db.users.drop();
db.sessions.drop();
```

## 시드 데이터

```javascript
// 개발 환경 초기 데이터
db.users.insertOne({
  email: "admin@example.com",
  passwordHash: "$2b$12$...",
  name: "Admin",
  role: "admin",
  isActive: true,
  emailVerifiedAt: new Date(),
  createdAt: new Date(),
  updatedAt: new Date()
});
```

## 성능 최적화

### 읽기 최적화
- Covered Query: 인덱스만으로 결과 반환
- Projection: 필요한 필드만 선택
- Cursor 사용: 대용량 데이터 스트리밍

### 쓰기 최적화
- Bulk Write: 대량 쓰기 배치 처리
- Write Concern 조정: 성능 vs 내구성 트레이드오프
