# FitMatch Club

모바일 웹 기반 운동 동호회/MBTI 매칭 앱입니다.

## Firebase 설정

1. Firebase Console에서 웹 앱을 등록합니다.
2. Authentication > Sign-in method에서 Email/Password 제공자를 활성화합니다.
3. Cloud Firestore 데이터베이스를 생성합니다.
4. `firebase-config.js`의 `YOUR_*` 값을 Firebase 웹 앱 설정값으로 교체합니다.
5. `firestore.rules` 내용을 Firestore Rules에 배포합니다.

## Firestore 스키마

`users/{userId}`

```js
{
  userId: string,
  name: string,
  mbti: string,
  sports: string[],
  preferredSports: string[],
  updatedAt: Timestamp
}
```

`clubs/{clubId}`

```js
{
  clubId: string,
  clubName: string,
  name: string,
  category: "러닝" | "클라이밍" | "등산",
  ownerId: string,
  description: string,
  createdAt: Timestamp
}
```

첫 회원가입 시 기본 동호회 문서가 `clubs` 컬렉션에 없으면 자동으로 생성됩니다.
