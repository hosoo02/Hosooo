# Portfolio — Next.js + Firebase

PHP аппыг Next.js + Firebase болгон хөрвүүлсэн портфолио сайт.

## Технологи

- **Next.js 14** (App Router)
- **Firebase Firestore** — мэдээллийн сан (SQLite-г орлосон)
- **Firebase Storage** — зураг хадгалах (avatar, project images)
- **Tailwind CSS** — загвар
- **TypeScript**
- **Vercel** — deploy

## Эхлүүлэх

### 1. Firebase тохируулах

1. [Firebase Console](https://console.firebase.google.com) руу орж шинэ проект үүсгэнэ
2. **Firestore Database** идэвхжүүлнэ (Start in test mode)
3. **Storage** идэвхжүүлнэ (Start in test mode)
4. Project Settings → Web app нэмж config авна

### 2. Environment variables тохируулах

```bash
cp .env.local.example .env.local
```

`.env.local` файлд Firebase config-оо оруулна:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

### 3. Суулгаж ажиллуулах

```bash
npm install
npm run dev
```

`http://localhost:3000` дээр нээнэ.

### 4. Vercel дээр Deploy хийх

```bash
npm install -g vercel
vercel
```

Vercel dashboard-д environment variables нэмнэ:
- Settings → Environment Variables → `.env.local`-н утгуудыг нэмнэ

## Хуудсууд

| Хуудас | URL |
|--------|-----|
| Нүүр | `/` |
| Төслүүд | `/projects` |
| Туршлага | `/experience` |
| Холбоо барих | `/contact` |
| Админ самбар | `/admin` |

## Firebase Storage дүрэм

Firebase Console → Storage → Rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if true; // Production-д auth нэмнэ үү
    }
  }
}
```

## Firestore дүрэм

Firebase Console → Firestore → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read: if true;
      allow write: if true; // Production-д auth нэмнэ үү
    }
  }
}
```
